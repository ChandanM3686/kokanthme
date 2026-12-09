import multer from "multer";
import sharp from "sharp";
import { config } from "./config.js";
import { store } from "./storage/index.js";

// Check the real file content, not just the browser-reported type.
function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (buf.toString("ascii", 4, 12).match(/ftyp(heic|heix|avif|mif1)/)) return "image/heif";
  if (buf.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  return null;
}

export const propertyUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.limits.pdfBytes, files: config.limits.maxImages + 1, fields: 60 },
}).fields([
  { name: "images", maxCount: config.limits.maxImages },
  { name: "brochure", maxCount: 1 },
]);

export class UploadError extends Error {}

export async function saveImage(file) {
  const kind = sniff(file.buffer);
  if (!kind || !kind.startsWith("image/")) throw new UploadError(`"${file.originalname}" is not a JPG, PNG, WEBP or HEIC photo.`);
  if (file.size > config.limits.imageBytes) throw new UploadError(`"${file.originalname}" is larger than 10 MB.`);
  const base = sharp(file.buffer, { failOn: "error" }).rotate();
  const meta = await base.metadata();
  const [large, thumb] = await Promise.all([
    base.clone().resize({ width: 1800, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(),
    base.clone().resize({ width: 720, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer(),
  ]);
  const name = file.originalname.replace(/\.[^.]+$/, "") + ".webp";
  const [largeId, thumbId] = await Promise.all([
    store.files.save({ buffer: large, mime: "image/webp", name }),
    store.files.save({ buffer: thumb, mime: "image/webp", name: "thumb-" + name }),
  ]);
  const ratio = meta.width && meta.height ? +(meta.width / meta.height).toFixed(3) : 1.5;
  return { fileId: largeId, thumbId, src: `/files/${largeId}`, thumb: `/files/${thumbId}`, ratio };
}

export async function saveBrochure(file) {
  if (sniff(file.buffer) !== "application/pdf") throw new UploadError("The brochure must be a PDF file.");
  const name = file.originalname.replace(/[^\w.\- ]/g, "").slice(0, 100) || "brochure.pdf";
  const fileId = await store.files.save({ buffer: file.buffer, mime: "application/pdf", name });
  return { fileId, name, size: file.size, url: `/files/${fileId}` };
}

export async function removeImageFiles(img) {
  if (img?.fileId) await store.files.remove(img.fileId);
  if (img?.thumbId) await store.files.remove(img.thumbId);
}
