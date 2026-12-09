import express from "express";
import crypto from "node:crypto";
import rateLimit from "express-rate-limit";
import { store } from "./storage/index.js";
import { config } from "./config.js";
import { checkCredentials, setSession, clearSession, readSession, requireAdmin } from "./auth.js";
import { propertySchema, enquirySchema, settingsSchema, ENQUIRY_STATUSES, parse, slugify } from "./validate.js";
import { propertyUpload, saveImage, saveBrochure, removeImageFiles, UploadError } from "./uploads.js";

export const api = express.Router();
const now = () => new Date().toISOString();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ---------------- helpers ---------------- */
export async function siteSettings() {
  const s = await store.settings.get();
  return {
    whatsapp: s.whatsapp || config.defaults.whatsapp,
    phone: s.phone || config.defaults.phone,
    email: s.email || config.defaults.email,
    address: s.address || "",
    instagram: s.instagram || "",
    facebook: s.facebook || "",
    youtube: s.youtube || "",
  };
}

export function publicProperty(p) {
  const { brochure, ...rest } = p;
  return { ...rest, hasBrochure: Boolean(brochure), brochureName: brochure?.name || "" };
}

async function uniqueSlug(title, place, ignoreId) {
  const base = slugify(`${title} ${place}`);
  const all = await store.properties.list();
  let slug = base, n = 2;
  while (all.some((p) => p.slug === slug && p.id !== ignoreId)) slug = `${base}-${n++}`;
  return slug;
}

const sortProps = (list) =>
  list.sort((a, b) => (b.featured - a.featured) || (a.status === "sold") - (b.status === "sold") || b.createdAt.localeCompare(a.createdAt));

/* ---------------- public ---------------- */
api.get("/site", wrap(async (_req, res) => {
  res.set("Cache-Control", "public, max-age=60");
  res.json(await siteSettings());
}));

api.get("/properties", wrap(async (req, res) => {
  const { type = "", district = "", q = "", min = "", max = "", sort = "" } = req.query;
  let list = (await store.properties.list()).filter((p) => p.published);
  if (type) list = list.filter((p) => p.type === type);
  if (district) list = list.filter((p) => p.district === district);
  if (min !== "") list = list.filter((p) => p.price >= Number(min));
  if (max !== "") list = list.filter((p) => p.price <= Number(max));
  if (q) {
    const s = String(q).toLowerCase().slice(0, 60);
    list = list.filter((p) => [p.title, p.place, p.district, p.type, ...(p.tags || [])].some((v) => v.toLowerCase().includes(s)));
  }
  sortProps(list);
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  res.set("Cache-Control", "public, max-age=30");
  res.json(list.map(publicProperty));
}));

api.get("/properties/:slug", wrap(async (req, res) => {
  const p = await store.properties.findOne((x) => x.slug === req.params.slug && x.published);
  if (!p) return res.status(404).json({ error: "Property not found" });
  res.json(publicProperty(p));
}));

const enquiryLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false, message: { error: "Too many requests. Please call or WhatsApp us instead." } });

api.post("/enquiries", enquiryLimiter, express.json({ limit: "20kb" }), wrap(async (req, res) => {
  const { data, error } = parse(enquirySchema, req.body || {});
  if (error) return res.status(400).json({ error });
  if (data.website) return res.status(201).json({ ok: true }); // bot filled the hidden field: pretend success, store nothing
  let property = null;
  if (data.propertyId) property = await store.properties.get(data.propertyId);
  const { website, ...clean } = data;
  const enquiry = {
    ...clean,
    id: crypto.randomUUID(),
    propertyTitle: property?.title || "",
    propertySlug: property?.slug || "",
    status: "new",
    note: "",
    createdAt: now(),
  };
  await store.enquiries.create(enquiry);
  const out = { ok: true, id: enquiry.id };
  if (data.kind === "brochure" && property?.brochure) out.brochureUrl = property.brochure.url;
  res.status(201).json(out);
}));

/* ---------------- admin auth ---------------- */
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false, message: { error: "Too many login attempts. Try again in 15 minutes." } });

api.post("/admin/login", loginLimiter, express.json({ limit: "5kb" }), (req, res) => {
  if (!config.admin.enabled) return res.status(503).json({ error: "Admin login is not configured on the server (set ADMIN_USERNAME and ADMIN_PASSWORD)." });
  const { username, password } = req.body || {};
  if (!checkCredentials(username, password)) return res.status(401).json({ error: "Wrong username or password." });
  setSession(res, username);
  res.json({ ok: true, username });
});

api.post("/admin/logout", (_req, res) => { clearSession(res); res.json({ ok: true }); });

api.get("/admin/me", (req, res) => {
  const s = readSession(req);
  if (!s) return res.status(401).json({ error: "Not logged in" });
  res.json({ username: s.sub, storage: store.kind, persistent: store.persistent });
});

/* ---------------- admin: dashboard ---------------- */
api.get("/admin/stats", requireAdmin, wrap(async (_req, res) => {
  const [props, enqs] = await Promise.all([store.properties.list(), store.enquiries.list()]);
  const weekAgo = Date.now() - 7 * 864e5;
  res.json({
    properties: props.length,
    published: props.filter((p) => p.published).length,
    sold: props.filter((p) => p.status === "sold").length,
    enquiries: enqs.length,
    newEnquiries: enqs.filter((e) => e.status === "new").length,
    visits: enqs.filter((e) => e.kind === "visit").length,
    thisWeek: enqs.filter((e) => Date.parse(e.createdAt) > weekAgo).length,
    recent: enqs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
    daily: Array.from({ length: 14 }, (_, i) => {
      const d = new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10);
      return { d, n: enqs.filter((e) => (e.createdAt || "").slice(0, 10) === d).length };
    }),
    pipeline: ["new", "contacted", "visited", "closed"].map((k) => ({ k, n: enqs.filter((e) => e.status === k).length })),
    byType: Object.entries(props.reduce((m, p) => ((m[p.type] = (m[p.type] || 0) + 1), m), {})).map(([k, n]) => ({ k, n })),
    byDistrict: Object.entries(props.reduce((m, p) => ((m[p.district] = (m[p.district] || 0) + 1), m), {})).map(([k, n]) => ({ k, n })),
    upcoming: enqs.filter((e) => e.kind === "visit" && e.date && e.date >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5),
    top: Object.values(enqs.reduce((m, e) => { if (e.propertyTitle) { m[e.propertyTitle] ??= { t: e.propertyTitle, n: 0 }; m[e.propertyTitle].n++; } return m; }, {})).sort((a, b) => b.n - a.n).slice(0, 5),
  });
}));

/* ---------------- admin: properties ---------------- */
api.get("/admin/properties", requireAdmin, wrap(async (_req, res) => {
  res.json(sortProps(await store.properties.list()));
}));

api.get("/admin/properties/:id", requireAdmin, wrap(async (req, res) => {
  const p = await store.properties.get(req.params.id);
  if (!p) return res.status(404).json({ error: "Not found" });
  res.json(p);
}));

function runUpload(req, res) {
  return new Promise((resolve, reject) => propertyUpload(req, res, (err) => (err ? reject(err) : resolve())));
}

api.post("/admin/properties", requireAdmin, wrap(async (req, res) => {
  await runUpload(req, res);
  const { data, error } = parse(propertySchema, req.body);
  if (error) return res.status(400).json({ error });
  const images = [];
  for (const f of req.files?.images || []) images.push(await saveImage(f));
  const brochure = req.files?.brochure?.[0] ? await saveBrochure(req.files.brochure[0]) : null;
  const doc = {
    ...data,
    id: crypto.randomUUID(),
    slug: await uniqueSlug(data.title, data.place),
    images,
    brochure,
    createdAt: now(),
    updatedAt: now(),
  };
  await store.properties.create(doc);
  res.status(201).json(doc);
}));

api.put("/admin/properties/:id", requireAdmin, wrap(async (req, res) => {
  const existing = await store.properties.get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Not found" });
  await runUpload(req, res);
  const { data, error } = parse(propertySchema, req.body);
  if (error) return res.status(400).json({ error });

  // order: JSON list describing the final photo order. Existing photos are referenced by their src,
  // newly uploaded ones as "new:<index in this upload>". Existing photos left out are deleted.
  let order = [...existing.images.map((i) => i.src), ...(req.files?.images || []).map((_, i) => `new:${i}`)];
  if (req.body.order) {
    try { order = JSON.parse(req.body.order); } catch { return res.status(400).json({ error: "Bad photo order" }); }
    if (!Array.isArray(order)) return res.status(400).json({ error: "Bad photo order" });
  }
  const newCount = req.files?.images?.length || 0;
  if (order.length > config.limits.maxImages) return res.status(400).json({ error: `Up to ${config.limits.maxImages} photos per property.` });
  const added = [];
  for (const f of req.files?.images || []) added.push(await saveImage(f));
  const finalImages = order
    .map((tok) => (typeof tok === "string" && tok.startsWith("new:") ? added[+tok.slice(4)] : existing.images.find((i) => i.src === tok)))
    .filter(Boolean);
  // any uploaded photo the order forgot still gets kept at the end
  added.forEach((a, i) => { if (!order.includes(`new:${i}`) && i < newCount) finalImages.push(a); });
  const dropped = existing.images.filter((i) => !finalImages.includes(i));

  let brochure = existing.brochure;
  if (req.files?.brochure?.[0]) {
    if (brochure?.fileId) await store.files.remove(brochure.fileId);
    brochure = await saveBrochure(req.files.brochure[0]);
  } else if (req.body.removeBrochure === "true" && brochure) {
    if (brochure.fileId) await store.files.remove(brochure.fileId);
    brochure = null;
  }
  for (const img of dropped) await removeImageFiles(img);

  const slug = data.title !== existing.title || data.place !== existing.place ? await uniqueSlug(data.title, data.place, existing.id) : existing.slug;
  const updated = await store.properties.update(existing.id, { ...data, slug, images: finalImages, brochure, updatedAt: now() });
  res.json(updated);
}));

api.delete("/admin/properties/:id", requireAdmin, wrap(async (req, res) => {
  const p = await store.properties.get(req.params.id);
  if (!p) return res.status(404).json({ error: "Not found" });
  for (const img of p.images || []) await removeImageFiles(img);
  if (p.brochure?.fileId) await store.files.remove(p.brochure.fileId);
  await store.properties.remove(p.id);
  res.json({ ok: true });
}));

/* ---------------- admin: enquiries ---------------- */
api.get("/admin/enquiries", requireAdmin, wrap(async (_req, res) => {
  res.json((await store.enquiries.list()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}));

api.patch("/admin/enquiries/:id", requireAdmin, express.json({ limit: "10kb" }), wrap(async (req, res) => {
  const patch = {};
  if (req.body.status !== undefined) {
    if (!ENQUIRY_STATUSES.includes(req.body.status)) return res.status(400).json({ error: "Unknown status" });
    patch.status = req.body.status;
  }
  if (req.body.note !== undefined) patch.note = String(req.body.note).slice(0, 2000);
  const e = await store.enquiries.update(req.params.id, { ...patch, updatedAt: now() });
  if (!e) return res.status(404).json({ error: "Not found" });
  res.json(e);
}));

api.delete("/admin/enquiries/:id", requireAdmin, wrap(async (req, res) => {
  res.json({ ok: await store.enquiries.remove(req.params.id) });
}));

api.get("/admin/enquiries.csv", requireAdmin, wrap(async (_req, res) => {
  const rows = (await store.enquiries.list()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const cols = ["createdAt", "kind", "status", "name", "phone", "email", "propertyTitle", "date", "slot", "pickup", "interest", "area", "message", "note"];
  // prefix cells that spreadsheet apps would treat as formulas
  const cell = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s) && !/^\+?\d[\d\s]*$/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
  res.set("Content-Type", "text/csv; charset=utf-8");
  res.set("Content-Disposition", `attachment; filename="koknat-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send("﻿" + csv);
}));

/* ---------------- admin: settings ---------------- */
api.get("/admin/settings", requireAdmin, wrap(async (_req, res) => res.json(await siteSettings())));

api.put("/admin/settings", requireAdmin, express.json({ limit: "10kb" }), wrap(async (req, res) => {
  const { data, error } = parse(settingsSchema, req.body || {});
  if (error) return res.status(400).json({ error });
  await store.settings.save(data);
  res.json(await siteSettings());
}));

/* ---------------- errors ---------------- */
api.use((req, res) => res.status(404).json({ error: "Not found" }));
// eslint-disable-next-line no-unused-vars
api.use((err, _req, res, _next) => {
  if (err instanceof UploadError) return res.status(400).json({ error: err.message });
  if (err?.name === "MulterError") {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "A file is too large (photos up to 10 MB, brochure up to 25 MB)." : err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE" ? "Too many files in one upload." : err.message;
    return res.status(400).json({ error: msg });
  }
  if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  console.error("[koknat] API error:", err);
  res.status(500).json({ error: "Something went wrong on our side. Please try again." });
});
