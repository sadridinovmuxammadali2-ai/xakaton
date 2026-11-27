import { Router } from "express";
import { courses, categories, getCourse, getLesson, courseSummary } from "../data/index.js";
import { save } from "../db.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import {
  XP,
  PASS_RATIO,
  addActivity,
  doneCount,
  isCourseComplete,
  syncBadges,
  levelInfo,
  progressOf,
  publicUser,
} from "../services/gamification.js";
import { ensureCertificates, recordMistakes } from "../services/practice.js";

const router = Router();

function withProgress(course, user) {
  const summary = courseSummary(course);
  if (!user) return summary;
  const done = doneCount(user, course);
  return {
    ...summary,
    enrolled: user.enrolled.includes(course.id),
    done,
    percent: Math.round((done / course.lessons.length) * 100),
  };
}

router.get("/", optionalAuth, (req, res) => {
  const { category, level, q } = req.query;
  let list = courses;
  if (category && category !== "Hammasi") list = list.filter((c) => c.category === category);
  if (level && level !== "Hammasi") list = list.filter((c) => c.level === level);
  if (q) {
    const s = String(q).toLowerCase();
    list = list.filter((c) => [c.title, c.subtitle, c.category, ...c.tags].join(" ").toLowerCase().includes(s));
  }
  res.json({
    categories,
    courses: list.map((c) => withProgress(c, req.user)),
  });
});

router.get("/:id", optionalAuth, (req, res) => {
  const course = getCourse(req.params.id);
  if (!course) return res.status(404).json({ error: "Kurs topilmadi" });
  const user = req.user;
  if (user && isCourseComplete(user, course) && ensureCertificates(user).length) save();
  const p = user ? progressOf(user, course.id) : {};
  const lessons = course.lessons.map((l) => ({
    id: l.id,
    title: l.title,
    minutes: l.minutes,
    questions: l.quiz.length,
    done: Boolean(p[l.id]?.done),
    bestCorrect: p[l.id]?.bestCorrect ?? 0,
  }));
  const next = lessons.find((l) => !l.done) || lessons[0];
  res.json({
    course: {
      ...withProgress(course, user),
      description: course.description,
      outcomes: course.outcomes,
      lessons,
      nextLessonId: next.id,
      certificateCode: user?.certificates?.[course.id]?.code ?? null,
    },
  });
});

router.post("/:id/enroll", requireAuth, (req, res) => {
  const course = getCourse(req.params.id);
  if (!course) return res.status(404).json({ error: "Kurs topilmadi" });
  if (!req.user.enrolled.includes(course.id)) {
    req.user.enrolled.push(course.id);
    save();
  }
  res.json({ ok: true, course: withProgress(course, req.user) });
});

router.get("/:id/lessons/:lessonId", requireAuth, (req, res) => {
  const course = getCourse(req.params.id);
  const lesson = getLesson(course, req.params.lessonId);
  if (!lesson) return res.status(404).json({ error: "Dars topilmadi" });

  const user = req.user;
  if (!user.enrolled.includes(course.id)) {
    user.enrolled.push(course.id);
    save();
  }
  const p = progressOf(user, course.id);
  const idx = course.lessons.findIndex((l) => l.id === lesson.id);
  const nav = (l) => (l ? { id: l.id, title: l.title } : null);

  res.json({
    course: { id: course.id, title: course.title, emoji: course.emoji, color: course.color },
    lesson: {
      id: lesson.id,
      title: lesson.title,
      minutes: lesson.minutes,
      content: lesson.content,
      // To'g'ri javoblar bu yerda yuborilmaydi — faqat topshirgandan keyin.
      quiz: lesson.quiz.map((q) => ({ q: q.q, options: q.options })),
    },
    index: idx,
    total: course.lessons.length,
    prev: nav(course.lessons[idx - 1]),
    next: nav(course.lessons[idx + 1]),
    progress: { done: Boolean(p[lesson.id]?.done), bestCorrect: p[lesson.id]?.bestCorrect ?? 0 },
    outline: course.lessons.map((l) => ({ id: l.id, title: l.title, done: Boolean(p[l.id]?.done) })),
  });
});

router.post("/:id/lessons/:lessonId/submit", requireAuth, (req, res) => {
  const course = getCourse(req.params.id);
  const lesson = getLesson(course, req.params.lessonId);
  if (!lesson) return res.status(404).json({ error: "Dars topilmadi" });

  const answers = req.body?.answers;
  const valid =
    Array.isArray(answers) &&
    answers.length === lesson.quiz.length &&
    answers.every((a) => Number.isInteger(a) && a >= 0 && a < 10);
  if (!valid) return res.status(400).json({ error: "Barcha savollarga javob bering" });

  const user = req.user;
  const levelBefore = levelInfo(user.xp).level;

  const results = lesson.quiz.map((qz, i) => ({
    correct: answers[i] === qz.answer,
    answer: qz.answer,
    explain: qz.explain,
  }));
  const correct = results.filter((r) => r.correct).length;
  const passed = correct / lesson.quiz.length >= PASS_RATIO;

  user.progress[course.id] ||= {};
  const entry = user.progress[course.id][lesson.id] || { done: false, bestCorrect: 0 };

  let xp = 0;
  if (correct > entry.bestCorrect) {
    xp += (correct - entry.bestCorrect) * XP.correctAnswer;
    entry.bestCorrect = correct;
  }
  const firstCompletion = passed && !entry.done;
  if (firstCompletion) {
    entry.done = true;
    entry.completedAt = new Date().toISOString();
    xp += XP.lessonPass;
  }
  entry.total = lesson.quiz.length;
  entry.attempts = (entry.attempts || 0) + 1;
  user.progress[course.id][lesson.id] = entry;
  if (!user.enrolled.includes(course.id)) user.enrolled.push(course.id);

  recordMistakes(user, course, lesson, results);

  const courseCompleted = firstCompletion && isCourseComplete(user, course);
  if (courseCompleted) xp += XP.courseComplete;
  if (isCourseComplete(user, course)) ensureCertificates(user);

  addActivity(user, {
    xp,
    lessons: firstCompletion ? 1 : 0,
    minutes: firstCompletion ? lesson.minutes : 0,
  });
  const newBadges = syncBadges(user);
  save();

  const idx = course.lessons.findIndex((l) => l.id === lesson.id);

  res.json({
    results,
    correct,
    total: lesson.quiz.length,
    passed,
    xpEarned: xp,
    firstCompletion,
    courseCompleted,
    levelUp: levelInfo(user.xp).level > levelBefore,
    newBadges,
    certificateCode: user.certificates?.[course.id]?.code ?? null,
    nextLessonId: course.lessons[idx + 1]?.id ?? null,
    user: publicUser(user),
  });
});

export default router;
