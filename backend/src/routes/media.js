import { Router } from "express";
import busboy from "busboy";
import { ObjectId } from "mongodb";
import { getCourse, getLesson } from "../data/index.js";
import { mongoDb } from "../db.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { MAX_UPLOAD, MEDIA_TYPES, mediaCol, publicMedia, typeOf } from "../services/media.js";

const router = Router();
const uploadLimiter = rateLimit({ windowMs: 60_000, max: 10, message: "Juda ko'p yuklash. Bir daqiqadan so'ng urinib ko'ring." });
const viewLimiter = rateLimit({ windowMs: 60_000, max: 120 });

// Media MongoDB'siz ishlamaydi.
router.use((_req, res, next) => {
  if (!mongoDb()) return res.status(503).json({ error: "Media bo'limi uchun MongoDB kerak. Backend MongoDB'ga ulanmagan." });
  next();
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function parseId(id) {
  try {
    return new ObjectId(String(id));
  } catch {
    return null;
  }
}

const num = (v, max) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 && n <= max ? Math.round(n * 10) / 10 : null;
};

/** Ro'yxat: tur, kurs, dars, qidiruv va saralash bo'yicha. */
router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const filter = {};
    if (MEDIA_TYPES.includes(req.query.type)) filter.type = req.query.type;
    if (req.query.courseId) filter.courseId = String(req.query.courseId);
    if (req.query.lessonId) filter.lessonId = String(req.query.lessonId);
    if (req.query.mine === "1" && req.user) filter["uploader.id"] = req.user.id;
    const q = String(req.query.q ?? "").trim().slice(0, 60);
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ title: rx }, { description: rx }];
    }
    const sort = req.query.sort === "popular" ? { views: -1, createdAt: -1 } : { createdAt: -1 };
    const limit = Math.min(Number(req.query.limit) || 60, 100);

    const col = mediaCol();
    const [items, counts] = await Promise.all([
      col.find(filter).sort(sort).limit(limit).toArray(),
      col.aggregate([{ $group: { _id: "$type", n: { $sum: 1 } } }]).toArray(),
    ]);
    const byType = Object.fromEntries(MEDIA_TYPES.map((t) => [t, 0]));
    for (const c of counts) byType[c._id] = c.n;

    res.json({ items: items.map((d) => publicMedia(d, req.user)), counts: byType, total: Object.values(byType).reduce((a, b) => a + b, 0) });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const _id = parseId(req.params.id);
    const doc = _id && (await mediaCol().findOne({ _id }));
    if (!doc) return res.status(404).json({ error: "Material topilmadi" });
    res.json({ media: publicMedia(doc, req.user) });
  } catch (err) {
    next(err);
  }
});

/** Faylni oqim bilan berish. Range so'rovlari qo'llanadi (video/audioni o'rtasidan ko'rish). */
router.get("/:id/file", async (req, res, next) => {
  try {
    const _id = parseId(req.params.id);
    const doc = _id && (await mediaCol().findOne({ _id }));
    if (!doc) return res.status(404).json({ error: "Fayl topilmadi" });

    const { bucket } = mongoDb();
    const [file] = await bucket.find({ _id: doc.fileId }).limit(1).toArray();
    if (!file) return res.status(404).json({ error: "Fayl topilmadi" });
    const size = file.length;

    const disposition = req.query.download === "1" ? "attachment" : "inline";
    res.setHeader("Content-Type", doc.mime);
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("Content-Disposition", `${disposition}; filename*=UTF-8''${encodeURIComponent(doc.filename)}`);
    res.setHeader("X-Frame-Options", "SAMEORIGIN"); // PDF'ni sahifa ichida ko'rsatish uchun
    if (doc.mime === "image/svg+xml") res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'");

    let start = 0;
    let end = size - 1;
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
    if (range && size > 0) {
      if (range[1] === "") {
        start = Math.max(0, size - Number(range[2]));
      } else {
        start = Number(range[1]);
        if (range[2] !== "") end = Math.min(Number(range[2]), size - 1);
      }
      if (start > end || start >= size) {
        res.setHeader("Content-Range", `bytes */${size}`);
        return res.status(416).end();
      }
      res.status(206);
      res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
    }
    res.setHeader("Content-Length", size === 0 ? 0 : end - start + 1);
    if (req.method === "HEAD" || size === 0) return res.end();

    const stream = bucket.openDownloadStream(doc.fileId, { start, end: end + 1 });
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  } catch (err) {
    next(err);
  }
});

/** Ko'rishlar soni (ko'ruvchi oyna ochilganda). */
router.post("/:id/view", viewLimiter, async (req, res, next) => {
  try {
    const _id = parseId(req.params.id);
    if (!_id) return res.status(404).json({ error: "Topilmadi" });
    const r = await mediaCol().findOneAndUpdate({ _id }, { $inc: { views: 1 } }, { returnDocument: "after" });
    if (!r) return res.status(404).json({ error: "Topilmadi" });
    res.json({ views: r.views });
  } catch (err) {
    next(err);
  }
});

/** Yuklash: multipart/form-data, fayl to'g'ridan-to'g'ri GridFS'ga oqim bilan yoziladi. */
router.post("/", requireAuth, uploadLimiter, (req, res, next) => {
  if (!String(req.headers["content-type"] || "").startsWith("multipart/form-data")) {
    return res.status(400).json({ error: "Fayl multipart/form-data shaklida yuborilishi kerak" });
  }
  const { bucket } = mongoDb();
  let bb;
  try {
    bb = busboy({ headers: req.headers, limits: { fileSize: MAX_UPLOAD, files: 1, fields: 12, fieldSize: 4000 } });
  } catch {
    return res.status(400).json({ error: "Noto'g'ri so'rov" });
  }

  const fields = {};
  let fileTask = null;
  let rejected = null;

  bb.on("field", (name, value) => {
    fields[name] = value;
  });

  bb.on("file", (_name, stream, info) => {
    const type = typeOf(info.mimeType);
    if (!type) {
      rejected = "Bu turdagi fayl qo'llanmaydi. Ruxsat: rasm (PNG, JPG, WEBP, GIF), video (MP4, WEBM), audio (MP3, WAV, OGG) va PDF.";
      stream.resume();
      return;
    }
    let size = 0;
    let truncated = false;
    stream.on("data", (chunk) => {
      size += chunk.length;
    });
    stream.on("limit", () => {
      truncated = true;
    });
    const filename = (info.filename || "fayl").slice(0, 200);
    const up = bucket.openUploadStream(filename, { contentType: info.mimeType, metadata: { uploaderId: req.user.id } });
    fileTask = new Promise((resolve, reject) => {
      up.once("finish", () => resolve({ id: up.id, size, truncated, type, mime: info.mimeType, filename }));
      up.once("error", reject);
    });
    stream.pipe(up);
  });

  bb.once("error", next);

  bb.once("close", async () => {
    try {
      if (rejected) return res.status(415).json({ error: rejected });
      if (!fileTask) return res.status(400).json({ error: "Fayl tanlanmagan" });
      const f = await fileTask;
      const fail = async (status, error) => {
        await bucket.delete(f.id).catch(() => {});
        res.status(status).json({ error });
      };
      if (f.truncated) return fail(413, "Fayl hajmi 100 MB dan oshmasligi kerak");
      if (!f.size) return fail(400, "Fayl bo'sh");

      const title = String(fields.title || f.filename.replace(/\.[^.]+$/, "")).trim().slice(0, 120);
      if (title.length < 2) return fail(400, "Sarlavha kamida 2 belgi bo'lsin");
      const description = String(fields.description || "").trim().slice(0, 1000);
      const course = fields.courseId ? getCourse(fields.courseId) : null;
      const lesson = course && fields.lessonId ? getLesson(course, fields.lessonId) : null;

      const doc = {
        title,
        description,
        type: f.type,
        mime: f.mime,
        size: f.size,
        filename: f.filename,
        fileId: f.id,
        courseId: course?.id ?? null,
        lessonId: lesson?.id ?? null,
        width: num(fields.width, 20000),
        height: num(fields.height, 20000),
        duration: num(fields.duration, 86400),
        uploader: { id: req.user.id, name: req.user.name },
        official: false,
        views: 0,
        createdAt: new Date(),
      };
      const { insertedId } = await mediaCol().insertOne(doc);
      res.status(201).json({ media: publicMedia({ ...doc, _id: insertedId }, req.user) });
    } catch (err) {
      next(err);
    }
  });

  req.pipe(bb);
});

/** O'chirish: faqat yuklagan foydalanuvchi. */
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const _id = parseId(req.params.id);
    const doc = _id && (await mediaCol().findOne({ _id }));
    if (!doc) return res.status(404).json({ error: "Material topilmadi" });
    if (doc.uploader?.id !== req.user.id) return res.status(403).json({ error: "Faqat o'zingiz yuklagan materialni o'chira olasiz" });
    await mongoDb().bucket.delete(doc.fileId).catch(() => {});
    await mediaCol().deleteOne({ _id });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
