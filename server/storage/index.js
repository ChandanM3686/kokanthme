import { config } from "../config.js";
import { createLocalStorage } from "./local.js";
import { createMongoStorage } from "./mongo.js";

export const store = config.mongoUri
  ? createMongoStorage(config.mongoUri, config.mongoDb)
  : createLocalStorage(config.dataDir);

export async function initStore() {
  await store.init();
  if (config.isProd && !store.persistent) {
    console.warn(
      "[koknat] WARNING: no MONGODB_URI and no DATA_DIR disk. Uploads and enquiries will be lost when Render restarts the service."
    );
  }
  console.log(`[koknat] storage: ${store.kind}${store.kind === "local" ? ` (${config.dataDir})` : ""}`);
}
