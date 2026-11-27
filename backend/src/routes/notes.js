import { Router } from "express";
import { getCourse, getLesson } from "../data/index.js";
import { save } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

const MAX = 5000;

/** Barcha eslatmalar (profil sahifasi uchun). */
router.get("/", (req, res) => {
  const notes = Object.entries(req.user.notes || {})
    .map(([key, n]) => {
      const [cid, lid] = key.split(":");
      const course = getCourse(cid);
      const lesson = getLesson(course, lid);
      if (!lesson || !n.text.trim()) return null;
      return { courseId: cid, lessonId: lid, courseTitle: course.title, lessonTitle: lesson.title, color: course.color, text: n.text, updatedAt: n.updatedAt };
    })
    .filter(Boolean)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  res.json({ notes });
});

router.get("/:courseId/:lessonId", (req, res) => {
  const note = req.user.notes?.[`${req.params.courseId}:${req.params.lessonId}`];
  res.json({ text: note?.text ?? "", updatedAt: note?.updatedAt ?? null });
});

router.put("/:courseId/:lessonId", (req, res) => {
  const { courseId, lessonId } = req.params;
  if (!getLesson(getCourse(courseId), lessonId)) return res.status(404).json({ error: "Dars topilmadi" });
  const text = String(req.body?.text ?? "");
  if (text.length > MAX) return res.status(400).json({ error: `Eslatma ${MAX} belgidan oshmasin` });

  req.user.notes ||= {};
  const key = `${courseId}:${lessonId}`;
  if (text.trim()) req.user.notes[key] = { text, updatedAt: new Date().toISOString() };
  else delete req.user.notes[key];
  save();
  res.json({ ok: true, updatedAt: req.user.notes[key]?.updatedAt ?? null });
});

export default router;
