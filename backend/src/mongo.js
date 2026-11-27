import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";

/* ------------------------------------------------------------------ *
 *  MongoDB ulanishi. Tartib:
 *   1) MONGODB_URI (masalan, MongoDB Atlas) — .env faylida berilsa;
 *   2) kompyuterdagi MongoDB (mongodb://127.0.0.1:27017);
 *   3) ichki MongoDB server (mongodb-memory-server) — hech narsa
 *      o'rnatmasdan haqiqiy MongoDB. Ma'lumotlar data/mongo papkasida.
 * ------------------------------------------------------------------ */

const dir = path.dirname(fileURLToPath(import.meta.url));
export const DB_NAME = process.env.MONGODB_DB || "ziyo";
export const EMBEDDED_PATH = process.env.MONGODB_EMBEDDED_PATH || path.join(dir, "..", "data", "mongo");

let embedded = null;

async function tryConnect(uri, timeoutMS) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: timeoutMS, appName: "ziyo-backend" });
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    return client;
  } catch (err) {
    await client.close().catch(() => {});
    throw err;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startEmbedded() {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  fs.mkdirSync(EMBEDDED_PATH, { recursive: true });
  let lastError;
  // Oldingi jarayon endigina to'xtagan bo'lsa, fayl qulfi bo'shashini kutamiz.
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      embedded = await MongoMemoryServer.create({
        instance: { dbPath: EMBEDDED_PATH, storageEngine: "wiredTiger", dbName: DB_NAME },
      });
      return embedded.getUri();
    } catch (err) {
      lastError = err;
      await sleep(1500 * attempt);
    }
  }
  throw lastError;
}

export async function connectMongo() {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) {
    const client = await tryConnect(uri, 10_000);
    return { client, db: client.db(DB_NAME), kind: uri.startsWith("mongodb+srv://") ? "MongoDB Atlas" : "tashqi server" };
  }

  try {
    const client = await tryConnect("mongodb://127.0.0.1:27017", 800);
    return { client, db: client.db(DB_NAME), kind: "mahalliy server (27017)" };
  } catch {
    // Kompyuterda MongoDB yo'q — ichki serverga o'tamiz.
  }

  if (process.env.MONGODB_EMBEDDED === "false") throw new Error("MongoDB topilmadi va ichki server o'chirilgan");
  const embeddedUri = await startEmbedded();
  const client = await tryConnect(embeddedUri, 10_000);
  return { client, db: client.db(DB_NAME), kind: "ichki server (data/mongo)", uri: embeddedUri };
}

export async function closeMongo(client) {
  await client?.close().catch(() => {});
  await embedded?.stop({ doCleanup: false }).catch(() => {});
}
