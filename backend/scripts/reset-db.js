// Demo ma'lumotlarni boshlang'ich holatga qaytaradi.
// Diqqat: BARCHA akkauntlar va yuklangan media o'chiriladi.
// Avval backend serverni to'xtating (Ctrl + C), keyin: npm run reset-db
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";

const dir = path.dirname(fileURLToPath(import.meta.url));
const DB_NAME = process.env.MONGODB_DB || "ziyo";
const embeddedPath = path.join(dir, "..", "data", "mongo");
const jsonFile = path.join(dir, "..", "data", "db.json");

async function dropAt(uri, label) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: uri.startsWith("mongodb+srv") ? 10_000 : 800 });
  try {
    await client.connect();
    await client.db(DB_NAME).dropDatabase();
    console.log(`✔ ${label}: "${DB_NAME}" bazasi tozalandi`);
    return true;
  } catch {
    return false;
  } finally {
    await client.close().catch(() => {});
  }
}

if (process.env.MONGODB_URI) {
  if (!(await dropAt(process.env.MONGODB_URI, "MongoDB (MONGODB_URI)"))) {
    console.error("✖ MONGODB_URI ga ulanib bo'lmadi");
    process.exit(1);
  }
} else {
  await dropAt("mongodb://127.0.0.1:27017", "Mahalliy MongoDB");
}

try {
  fs.rmSync(embeddedPath, { recursive: true, force: true });
  console.log("✔ Ichki MongoDB ma'lumotlari (data/mongo) o'chirildi");
} catch (err) {
  console.error("✖ data/mongo papkasini o'chirib bo'lmadi — backend hali ishlayotgan bo'lishi mumkin. Avval uni to'xtating (Ctrl + C).");
  console.error(`  (${err.code || err.message})`);
  process.exit(1);
}
fs.rmSync(jsonFile, { force: true });
console.log("Tayyor. Keyingi ishga tushishda demo ma'lumotlar qayta yaratiladi.");
