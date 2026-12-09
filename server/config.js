import "dotenv/config";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isProd = process.env.NODE_ENV === "production";

function adminCredentials() {
  const username = process.env.ADMIN_USERNAME || (isProd ? "" : "admin");
  const password = process.env.ADMIN_PASSWORD || (isProd ? "" : "admin123");
  return { username, password, enabled: Boolean(username && password) };
}

export const config = {
  root,
  isProd,
  port: Number(process.env.PORT) || 3000,
  publicDir: path.join(root, "public"),
  dataDir: path.resolve(process.env.DATA_DIR || path.join(root, "data")),
  mongoUri: process.env.MONGODB_URI || "",
  mongoDb: process.env.MONGODB_DB || "koknatme",
  // A random secret per boot is safe (it just logs admins out on restart); set JWT_SECRET to keep sessions across restarts.
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex"),
  admin: adminCredentials(),
  siteUrl: (process.env.SITE_URL || "").replace(/\/$/, ""),
  defaults: {
    whatsapp: (process.env.WHATSAPP_NUMBER || "").replace(/\D/g, ""),
    phone: process.env.CONTACT_PHONE || "",
    email: process.env.CONTACT_EMAIL || "",
  },
  limits: {
    imageBytes: 10 * 1024 * 1024,
    pdfBytes: 25 * 1024 * 1024,
    maxImages: 12,
  },
};

if (!config.admin.enabled) {
  console.warn("[koknat] ADMIN_USERNAME / ADMIN_PASSWORD are not set: admin login is disabled.");
} else if (!isProd && !process.env.ADMIN_PASSWORD) {
  console.warn("[koknat] Using development admin login admin / admin123. Set ADMIN_PASSWORD before deploying.");
}
