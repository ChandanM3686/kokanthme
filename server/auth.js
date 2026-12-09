import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { config } from "./config.js";

const COOKIE = "km_admin";
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

export function checkCredentials(username, password) {
  if (!config.admin.enabled) return false;
  // evaluate both comparisons so timing does not reveal which one failed
  const u = safeEqual(username ?? "", config.admin.username);
  const p = safeEqual(password ?? "", config.admin.password);
  return u && p;
}

export function setSession(res, username) {
  const token = jwt.sign({ sub: username, role: "admin" }, config.jwtSecret, { expiresIn: "12h" });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: config.isProd,
    maxAge: 12 * 60 * 60 * 1000,
    path: "/",
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: "/" });
}

export function readSession(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const session = readSession(req);
  if (!session) return res.status(401).json({ error: "Please log in again." });
  // Extra CSRF guard on top of SameSite=strict: state-changing requests must come from our own origin.
  if (req.method !== "GET") {
    const origin = req.get("origin");
    if (origin && new URL(origin).host !== req.get("host")) {
      return res.status(403).json({ error: "Cross-site request blocked." });
    }
  }
  req.admin = session;
  next();
}
