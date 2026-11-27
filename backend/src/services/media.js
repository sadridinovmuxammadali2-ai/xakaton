import { getCourse, getLesson } from "../data/index.js";
import { SEED_MEDIA } from "../data/media/index.js";
import { mongoDb } from "../db.js";

/* ------------------------------------------------------------------ *
 *  Media: fayllar MongoDB GridFS'da (`media.files` / `media.chunks`),
 *  ma'lumotlari esa `media` kolleksiyasida saqlanadi.
 * ------------------------------------------------------------------ */

/** Foydalanuvchi yuklashi mumkin bo'lgan turlar. SVG faqat rasmiy materiallar uchun (xavfsizlik). */
export const MIME = {
  image: ["image/png", "image/jpeg", "image/webp", "image/gif"],
  video: ["video/mp4", "video/webm", "video/ogg", "video/quicktime"],
  audio: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm", "audio/mp4", "audio/aac", "audio/x-m4a"],
  document: ["application/pdf"],
};

export const MEDIA_TYPES = Object.keys(MIME);
export const MAX_UPLOAD = 100 * 1024 * 1024; // 100 MB

export function typeOf(mime) {
  for (const [type, list] of Object.entries(MIME)) if (list.includes(mime)) return type;
  return null;
}

export const mediaCol = () => mongoDb()?.db.collection("media");

export function publicMedia(doc, user = null) {
  const course = doc.courseId ? getCourse(doc.courseId) : null;
  const lesson = course && doc.lessonId ? getLesson(course, doc.lessonId) : null;
  return {
    id: String(doc._id),
    title: doc.title,
    description: doc.description || "",
    type: doc.type,
    mime: doc.mime,
    size: doc.size,
    filename: doc.filename,
    courseId: course?.id ?? null,
    courseTitle: course?.title ?? null,
    color: course?.color ?? null,
    lessonId: lesson?.id ?? null,
    lessonTitle: lesson?.title ?? null,
    uploader: doc.uploader,
    official: Boolean(doc.official),
    mine: Boolean(user && doc.uploader?.id === user.id),
    views: doc.views || 0,
    width: doc.width ?? null,
    height: doc.height ?? null,
    duration: doc.duration ?? null,
    createdAt: doc.createdAt,
    url: `/api/media/${doc._id}/file`,
  };
}

function uploadBuffer(bucket, filename, mime, buffer) {
  return new Promise((resolve, reject) => {
    const up = bucket.openUploadStream(filename, { contentType: mime, metadata: { official: true } });
    up.once("finish", () => resolve(up.id));
    up.once("error", reject);
    up.end(buffer);
  });
}

async function seedMedia(m) {
  const now = Date.now();
  const docs = [];
  for (const [i, item] of SEED_MEDIA.entries()) {
    const buffer = Buffer.isBuffer(item.content) ? item.content : Buffer.from(item.content, "utf8");
    const fileId = await uploadBuffer(m.bucket, item.filename, item.mime, buffer);
    docs.push({
      title: item.title,
      description: item.description,
      type: item.type,
      mime: item.mime,
      size: buffer.length,
      filename: item.filename,
      fileId,
      courseId: item.courseId ?? null,
      lessonId: item.lessonId ?? null,
      width: item.width ?? null,
      height: item.height ?? null,
      uploader: { id: null, name: "Ziyo jamoasi" },
      official: true,
      views: item.views ?? 0,
      createdAt: new Date(now - i * 3_600_000),
    });
  }
  await m.db.collection("media").insertMany(docs);
  console.log(`[media] ${docs.length} ta boshlang'ich material GridFS'ga yuklandi`);
}

export async function initMedia() {
  const m = mongoDb();
  if (!m) return;
  const col = m.db.collection("media");
  await Promise.all([
    col.createIndex({ createdAt: -1 }),
    col.createIndex({ type: 1, createdAt: -1 }),
    col.createIndex({ courseId: 1, lessonId: 1 }),
    col.createIndex({ "uploader.id": 1 }),
  ]);
  if ((await col.countDocuments({ official: true })) === 0) await seedMedia(m);
}
