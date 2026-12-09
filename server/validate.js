import { z } from "zod";

export const TYPES = ["Plot", "Orchard", "Bungalow", "Homestay", "Farmhouse"];
export const DISTRICTS = ["Raigad", "Ratnagiri", "Sindhudurg"];
export const STATUSES = ["available", "booked", "sold"];
export const PAPERS = ["7/12", "8A", "Ferfar", "NA", "CRZ", "Mojni", "Title"];
export const ENQUIRY_STATUSES = ["new", "contacted", "visit-scheduled", "visited", "closed"];

const text = (max) => z.string().trim().max(max);
const list = (maxItems, maxLen) =>
  z.preprocess(
    (v) => (typeof v === "string" ? v.split(/[\n,]/) : v),
    z.array(z.string().trim().max(maxLen)).transform((a) => a.filter(Boolean)).pipe(z.array(z.string()).max(maxItems))
  );
const bool = z.preprocess((v) => v === true || v === "true" || v === "on" || v === "1", z.boolean());

export const propertySchema = z.object({
  title: text(120).min(3, "Title is required"),
  type: z.enum(TYPES),
  district: z.enum(DISTRICTS),
  place: text(60).min(2, "Village / town is required"),
  price: z.coerce.number().positive("Price must be more than 0").max(100000),
  size: text(80).min(1, "Area is required"),
  near: text(120).optional().default(""),
  story: text(220).optional().default(""),
  description: text(5000).optional().default(""),
  tags: list(12, 40).optional().default([]),
  amenities: list(30, 60).optional().default([]),
  papers: list(PAPERS.length, 10).transform((a) => a.filter((p) => PAPERS.includes(p))).optional().default([]),
  water: text(80).optional().default(""),
  road: text(80).optional().default(""),
  power: text(80).optional().default(""),
  mapUrl: z.union([z.literal(""), z.string().trim().url().max(500).refine((u) => /^https:\/\//.test(u), "Map link must start with https://")]).optional().default(""),
  status: z.enum(STATUSES).optional().default("available"),
  featured: bool.optional().default(false),
  published: bool.optional().default(true),
});

const phone = z.string().trim().transform((s) => s.replace(/[^\d+]/g, "")).refine((s) => /^\+?\d{10,13}$/.test(s), "Enter a valid mobile number");

export const enquirySchema = z.object({
  kind: z.enum(["callback", "visit", "brochure"]),
  name: text(80).min(2, "Please enter your name"),
  phone,
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().default(""),
  propertyId: text(64).optional().default(""),
  date: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional().default(""),
  slot: text(40).optional().default(""),
  pickup: text(60).optional().default(""),
  interest: text(80).optional().default(""),
  area: text(80).optional().default(""),
  message: text(1000).optional().default(""),
  whatsappOptIn: bool.optional().default(false),
  website: z.string().max(500).optional().default(""), // honeypot: real people leave it empty
});

export const settingsSchema = z.object({
  whatsapp: z.string().trim().transform((s) => s.replace(/\D/g, "")).refine((s) => s === "" || /^\d{10,15}$/.test(s), "WhatsApp number must include country code, e.g. 919876543210"),
  phone: text(30).optional().default(""),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().default(""),
  address: text(300).optional().default(""),
  instagram: z.union([z.literal(""), z.string().trim().url().max(300)]).optional().default(""),
  facebook: z.union([z.literal(""), z.string().trim().url().max(300)]).optional().default(""),
  youtube: z.union([z.literal(""), z.string().trim().url().max(300)]).optional().default(""),
});

export function parse(schema, data) {
  const r = schema.safeParse(data);
  if (r.success) return { data: r.data };
  const issue = r.error.issues[0];
  return { error: `${issue.path.join(".") || "input"}: ${issue.message}` };
}

export function slugify(s) {
  return s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 70) || "property";
}
