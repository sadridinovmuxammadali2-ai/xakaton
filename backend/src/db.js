import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { GridFSBucket } from "mongodb";
import { closeMongo, connectMongo } from "./mongo.js";
import { seedUsers } from "./seed.js";

/* ------------------------------------------------------------------ *
 *  Ma'lumotlar qatlami.
 *  Asosiy ombor — MongoDB (`users`, `media` kolleksiyalari, GridFS).
 *  Foydalanuvchilar xotirada ham saqlanadi (tez o'qish uchun), har bir
 *  o'zgarish esa faqat o'zgargan hujjatlar bo'yicha MongoDB'ga yoziladi.
 *  MongoDB umuman ishlamasa — zaxira sifatida JSON faylga o'tiladi.
 * ------------------------------------------------------------------ */

const dir = path.dirname(fileURLToPath(import.meta.url));
const JSON_FILE = process.env.DB_FILE || path.join(dir, "..", "data", "db.json");

let state = null;
let mongo = null; // { client, db, kind, bucket }
const persisted = new Map(); // userId -> oxirgi yozilgan holat xeshi
let timer = null;
let flushing = Promise.resolve();

const hashOf = (doc) => createHash("sha1").update(JSON.stringify(doc)).digest("base64");
const toDoc = (u) => ({ _id: u.id, ...u });
const fromDoc = ({ _id, ...u }) => ({ ...u, id: u.id ?? _id });

function readJsonUsers() {
  try {
    if (!fs.existsSync(JSON_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(JSON_FILE, "utf8"));
    return Array.isArray(parsed.users) && parsed.users.length ? parsed.users : null;
  } catch {
    return null;
  }
}

async function initMongo() {
  mongo = await connectMongo();
  const users = mongo.db.collection("users");
  await users.createIndex({ email: 1 }, { unique: true });

  let list = (await users.find({}).toArray()).map(fromDoc);
  if (!list.length) {
    const fromJson = readJsonUsers();
    list = fromJson ?? seedUsers();
    await users.insertMany(list.map(toDoc));
    console.log(fromJson ? `[db] db.json dagi ${list.length} ta akkaunt MongoDB'ga ko'chirildi` : "[db] Demo ma'lumotlar MongoDB'ga yozildi");
  }
  list.forEach((u) => persisted.set(u.id, hashOf(u)));
  mongo.bucket = new GridFSBucket(mongo.db, { bucketName: "media" });
  state = { users: list };
}

function initJson() {
  const users = readJsonUsers();
  state = { users: users ?? seedUsers() };
  if (!users) flushJson();
}

export async function initDb() {
  try {
    await initMongo();
    console.log(`[db] MongoDB ulandi: ${mongo.kind} · baza "${mongo.db.databaseName}" · ${state.users.length} foydalanuvchi`);
    if (mongo.uri) console.log(`[db] MongoDB Compass orqali ko'rish: ${mongo.uri}`);
  } catch (err) {
    console.warn(`[db] MongoDB'ga ulanib bo'lmadi (${err.message}). Zaxira: JSON fayl.`);
    mongo = null;
    initJson();
  }
  return state;
}

export const db = () => state;

/** Media va boshqa to'g'ridan-to'g'ri so'rovlar uchun MongoDB (bo'lmasa null). */
export const mongoDb = () => mongo;

export const dbInfo = () => (mongo ? { engine: "mongodb", kind: mongo.kind, database: mongo.db.databaseName } : { engine: "json" });

function flushJson() {
  fs.mkdirSync(path.dirname(JSON_FILE), { recursive: true });
  fs.writeFileSync(JSON_FILE, JSON.stringify(state));
}

async function flushMongo() {
  const ops = [];
  const next = new Map();
  for (const u of state.users) {
    const h = hashOf(u);
    if (persisted.get(u.id) === h) continue;
    next.set(u.id, h);
    ops.push({ replaceOne: { filter: { _id: u.id }, replacement: toDoc(u), upsert: true } });
  }
  if (!ops.length) return;
  await mongo.db.collection("users").bulkWrite(ops, { ordered: false });
  for (const [id, h] of next) persisted.set(id, h);
}

export function flush() {
  if (!state) return flushing;
  flushing = flushing
    .then(() => (mongo ? flushMongo() : flushJson()))
    .catch((err) => console.error("[db] saqlashda xato:", err.message));
  return flushing;
}

/** O'zgarishlarni biroz kechiktirib bitta yozuvga jamlaydi. */
export function save() {
  clearTimeout(timer);
  timer = setTimeout(flush, 120);
}

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, async () => {
    clearTimeout(timer);
    await flush();
    await closeMongo(mongo?.client);
    process.exit(0);
  });
}
