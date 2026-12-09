// MongoDB storage (e.g. MongoDB Atlas free tier). Uploaded photos and brochures go into GridFS,
// so nothing is lost when Render restarts or redeploys the service.
import { MongoClient, GridFSBucket, ObjectId } from "mongodb";
import { Readable } from "node:stream";

export function createMongoStorage(uri, dbName) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
  let db, bucket;

  const strip = (doc) => {
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return rest;
  };

  function collection(name) {
    const col = () => db.collection(name);
    return {
      async list() { return (await col().find({}).toArray()).map(strip); },
      async get(id) { return strip(await col().findOne({ id })); },
      async findOne(pred) { return (await this.list()).find(pred) || null; },
      async create(doc) { await col().insertOne({ ...doc }); return doc; },
      async update(id, patch) {
        const res = await col().findOneAndUpdate({ id }, { $set: patch }, { returnDocument: "after" });
        return strip(res);
      },
      async remove(id) { return (await col().deleteOne({ id })).deletedCount > 0; },
      async count() { return col().countDocuments(); },
    };
  }

  return {
    kind: "mongo",
    persistent: true,
    async init() {
      await client.connect();
      db = client.db(dbName);
      bucket = new GridFSBucket(db, { bucketName: "files" });
      await db.collection("properties").createIndex({ id: 1 }, { unique: true });
      await db.collection("properties").createIndex({ slug: 1 }, { unique: true });
      await db.collection("enquiries").createIndex({ id: 1 }, { unique: true });
      await db.collection("enquiries").createIndex({ createdAt: -1 });
    },
    properties: collection("properties"),
    enquiries: collection("enquiries"),
    settings: {
      async get() { return strip(await db.collection("settings").findOne({ _id: "site" })) || {}; },
      async save(patch) {
        await db.collection("settings").updateOne({ _id: "site" }, { $set: patch }, { upsert: true });
        return this.get();
      },
    },
    files: {
      async save({ buffer, mime, name }) {
        return new Promise((resolve, reject) => {
          const up = bucket.openUploadStream(name, { metadata: { mime } });
          Readable.from(buffer).pipe(up).on("error", reject).on("finish", () => resolve(up.id.toString()));
        });
      },
      async open(id) {
        if (!/^[a-f0-9]{24}$/.test(id)) return null;
        const oid = new ObjectId(id);
        const [file] = await bucket.find({ _id: oid }).toArray();
        if (!file) return null;
        return { mime: file.metadata?.mime || "application/octet-stream", name: file.filename, size: file.length, stream: bucket.openDownloadStream(oid) };
      },
      async remove(id) {
        if (!/^[a-f0-9]{24}$/.test(id)) return;
        try { await bucket.delete(new ObjectId(id)); } catch { /* already gone */ }
      },
    },
  };
}
