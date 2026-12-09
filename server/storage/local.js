// File-based storage: a JSON database plus an uploads folder inside DATA_DIR.
// Good for local development, or on Render with a persistent disk mounted at DATA_DIR.
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export function createLocalStorage(dataDir) {
  const dbFile = path.join(dataDir, "db.json");
  const uploadDir = path.join(dataDir, "uploads");
  let db = { properties: [], enquiries: [], settings: {}, files: {} };
  let queue = Promise.resolve();

  const persist = () => {
    queue = queue.then(async () => {
      const tmp = dbFile + ".tmp";
      await fsp.writeFile(tmp, JSON.stringify(db, null, 2));
      await fsp.rename(tmp, dbFile);
    });
    return queue;
  };
  const clone = (v) => (v == null ? v : structuredClone(v));

  function collection(name) {
    return {
      async list() { return clone(db[name]); },
      async get(id) { return clone(db[name].find((d) => d.id === id)) || null; },
      async findOne(pred) { return clone(db[name].find(pred)) || null; },
      async create(doc) { db[name].push(doc); await persist(); return clone(doc); },
      async update(id, patch) {
        const i = db[name].findIndex((d) => d.id === id);
        if (i < 0) return null;
        db[name][i] = { ...db[name][i], ...patch };
        await persist();
        return clone(db[name][i]);
      },
      async remove(id) {
        const before = db[name].length;
        db[name] = db[name].filter((d) => d.id !== id);
        await persist();
        return db[name].length !== before;
      },
      async count() { return db[name].length; },
    };
  }

  return {
    kind: "local",
    persistent: Boolean(process.env.DATA_DIR),
    async init() {
      await fsp.mkdir(uploadDir, { recursive: true });
      if (fs.existsSync(dbFile)) {
        db = { ...db, ...JSON.parse(await fsp.readFile(dbFile, "utf8")) };
      } else {
        await persist();
      }
    },
    properties: collection("properties"),
    enquiries: collection("enquiries"),
    settings: {
      async get() { return clone(db.settings); },
      async save(patch) { db.settings = { ...db.settings, ...patch }; await persist(); return clone(db.settings); },
    },
    files: {
      async save({ buffer, mime, name }) {
        const id = crypto.randomUUID().replace(/-/g, "");
        await fsp.writeFile(path.join(uploadDir, id), buffer);
        db.files[id] = { mime, name, size: buffer.length, createdAt: new Date().toISOString() };
        await persist();
        return id;
      },
      async open(id) {
        const meta = db.files[id];
        if (!meta || !/^[a-f0-9]{32}$/.test(id)) return null;
        return { ...meta, stream: fs.createReadStream(path.join(uploadDir, id)) };
      },
      async remove(id) {
        if (!db.files[id]) return;
        delete db.files[id];
        await fsp.rm(path.join(uploadDir, id), { force: true });
        await persist();
      },
    },
  };
}
