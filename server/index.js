import express from "express";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { store, initStore } from "./storage/index.js";
import { api, publicProperty, siteSettings } from "./routes.js";
import { seedIfEmpty } from "./seed.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Render sits behind a proxy

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "blob:", "https://images.unsplash.com"],
        connectSrc: ["'self'"],
        frameSrc: ["https://www.google.com", "https://maps.google.com"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: config.isProd ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());
app.use(cookieParser());

app.get("/healthz", (_req, res) => res.json({ ok: true, storage: store.kind }));

/* uploaded photos & brochures */
app.get("/files/:id", async (req, res, next) => {
  try {
    const f = await store.files.open(req.params.id);
    if (!f) return res.status(404).send("Not found");
    res.set("Content-Type", f.mime);
    if (f.size) res.set("Content-Length", String(f.size));
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    res.set("X-Content-Type-Options", "nosniff");
    if (f.mime === "application/pdf") res.set("Content-Disposition", `inline; filename="${f.name.replace(/"/g, "")}"`);
    f.stream.on("error", next).pipe(res);
  } catch (e) { next(e); }
});

app.use("/api", api);

/* third-party libraries served from node_modules (no CDN needed) */
const nm = path.join(config.root, "node_modules");
const vendorOpts = { maxAge: "30d", immutable: true };
app.use("/vendor/three", express.static(path.join(nm, "three/build"), vendorOpts));
app.use("/vendor/gsap", express.static(path.join(nm, "gsap/dist"), vendorOpts));

/* property detail page: inject title / description / share image for WhatsApp & Google previews */
const propertyTemplate = () => fs.readFileSync(path.join(config.publicDir, "property.html"), "utf8");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const origin = (req) => config.siteUrl || `${req.protocol}://${req.get("host")}`;
const money = (l) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} L`);

app.get("/property/:slug", async (req, res, next) => {
  try {
    const p = await store.properties.findOne((x) => x.slug === req.params.slug && x.published);
    if (!p) return res.status(404).sendFile(path.join(config.publicDir, "404.html"));
    const image = p.images?.[0]?.src || "/img/og.png";
    const abs = image.startsWith("http") ? image : origin(req) + image;
    const desc = `${p.type} in ${p.place}, ${p.district} · ${p.size} · ${money(p.price)}. ${p.story}`;
    const html = propertyTemplate()
      .replaceAll("{{TITLE}}", esc(`${p.title}, ${p.place} | Koknat Me`))
      .replaceAll("{{DESC}}", esc(desc))
      .replaceAll("{{IMAGE}}", esc(abs))
      .replaceAll("{{URL}}", esc(`${origin(req)}/property/${p.slug}`))
      .replace("{{DATA}}", esc(JSON.stringify({ property: publicProperty(p), site: await siteSettings() })));
    // Arriving from a card click: draw the full-screen photo in the very first frame so the
    // expand animation on the previous page continues without a flash.
    let vt = "";
    if (req.cookies?.km_vt === p.slug && p.images?.[0]) {
      res.clearCookie("km_vt", { path: "/" });
      vt = `<div class="vt-overlay" id="vtOverlay" aria-hidden="true"><img src="${esc(p.images[0].src)}" alt=""><div class="vt-cap"><small>Koknat Me</small><h2>${esc(p.title)}</h2><p>${esc(p.place)}, ${esc(p.district)}</p></div></div>`;
    }
    res.set("Cache-Control", "no-cache");
    res.type("html").send(html.replace("{{VT}}", vt));
  } catch (e) { next(e); }
});

app.get("/admin", (_req, res) => res.sendFile(path.join(config.publicDir, "admin/index.html")));

app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send(`User-agent: *\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${origin(req)}/sitemap.xml\n`);
});

app.get("/sitemap.xml", async (req, res, next) => {
  try {
    const list = (await store.properties.list()).filter((p) => p.published);
    const urls = [`<url><loc>${origin(req)}/</loc></url>`, ...list.map((p) => `<url><loc>${origin(req)}/property/${esc(p.slug)}</loc><lastmod>${p.updatedAt.slice(0, 10)}</lastmod></url>`)];
    res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`);
  } catch (e) { next(e); }
});

app.use(express.static(config.publicDir, { maxAge: config.isProd ? "1h" : 0, extensions: ["html"], index: "index.html" }));

app.use((_req, res) => res.status(404).sendFile(path.join(config.publicDir, "404.html")));
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error("[koknat] error:", err);
  res.status(500).send("Something went wrong.");
});

await initStore();
await seedIfEmpty(store);
app.listen(config.port, () => console.log(`[koknat] running on http://localhost:${config.port}`));
