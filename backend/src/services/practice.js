import { randomBytes } from "node:crypto";
import { courses, getCourse, getLesson } from "../data/index.js";
import { addActivity, dateKey, isCourseComplete, progressOf } from "./gamification.js";

/* ------------------------------------------------------------------ *
 *  Xatolar ustida ishlash — Leitner tizimi (oraliq takrorlash).
 *  Xato qilingan savol 1-qutiga tushadi. To'g'ri javob → keyingi quti,
 *  xato → yana 1-quti. 4-qutidan o'tgan savol "o'zlashtirilgan" hisoblanadi.
 * ------------------------------------------------------------------ */

export const BOX_DAYS = [0, 1, 3, 7, 14];
export const REVIEW_XP = 5;

const addDays = (key, n) => {
  const d = new Date(`${key}T00:00:00`);
  d.setDate(d.getDate() + n);
  return dateKey(d);
};

export function questionByKey(key) {
  const [cid, lid, qi] = String(key).split(":");
  const course = getCourse(cid);
  const lesson = getLesson(course, lid);
  const q = lesson?.quiz[Number(qi)];
  return q ? { course, lesson, q, qi: Number(qi) } : null;
}

const publicQuestion = (key) => {
  const item = questionByKey(key);
  if (!item) return null;
  return {
    key,
    q: item.q.q,
    options: item.q.options,
    courseId: item.course.id,
    courseTitle: item.course.title,
    lessonId: item.lesson.id,
    lessonTitle: item.lesson.title,
    color: item.course.color,
  };
};

/** Testdagi xato javoblarni takrorlash navbatiga qo'shadi. */
export function recordMistakes(user, course, lesson, results) {
  user.review ||= {};
  results.forEach((r, qi) => {
    if (r.correct) return;
    const key = `${course.id}:${lesson.id}:${qi}`;
    const prev = user.review[key];
    user.review[key] = { box: 1, due: dateKey(), wrong: (prev?.wrong || 0) + 1 };
  });
}

export function reviewSummary(user) {
  const today = dateKey();
  const all = Object.entries(user.review || {});
  const due = all.filter(([, v]) => v.due <= today);
  return {
    due: due.length,
    total: all.length,
    mastered: user.reviewMastered || 0,
    cards: due.map(([key, v]) => ({ ...publicQuestion(key), box: v.box })).filter((c) => c.q),
    boxes: [1, 2, 3, 4].map((b) => all.filter(([, v]) => v.box === b).length),
  };
}

export function answerReview(user, key, answer) {
  const card = user.review?.[key];
  const item = questionByKey(key);
  if (!card || !item) return null;

  const correct = answer === item.q.answer;
  let mastered = false;
  if (correct) {
    card.box += 1;
    if (card.box > 4) {
      delete user.review[key];
      user.reviewMastered = (user.reviewMastered || 0) + 1;
      mastered = true;
    } else {
      card.due = addDays(dateKey(), BOX_DAYS[card.box]);
    }
    addActivity(user, { xp: REVIEW_XP });
  } else {
    card.box = 1;
    card.due = addDays(dateKey(), 1);
    card.wrong += 1;
  }
  return {
    correct,
    answer: item.q.answer,
    explain: item.q.explain,
    xp: correct ? REVIEW_XP : 0,
    mastered,
    box: mastered ? 5 : card.box,
    nextDue: mastered ? null : card.due,
  };
}

/* ------------------------------------------------------------------ *
 *  Kunlik topshiriq: sana bo'yicha hamma uchun bir xil 3 ta savol.
 * ------------------------------------------------------------------ */

export const DAILY_XP = { perCorrect: 10, perfectBonus: 20 };

const ALL_KEYS = courses.flatMap((c) => c.lessons.flatMap((l) => l.quiz.map((_, qi) => `${c.id}:${l.id}:${qi}`)));

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function dailyKeys(day = dateKey()) {
  const picked = [];
  for (let i = 0; picked.length < 3; i++) {
    const key = ALL_KEYS[hash(`${day}#${i}`) % ALL_KEYS.length];
    if (!picked.includes(key)) picked.push(key);
  }
  return picked;
}

export function dailyStreak(user) {
  const done = user.daily || {};
  const d = new Date();
  if (!done[dateKey(d)]) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (done[dateKey(d)]) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function dailyState(user) {
  const day = dateKey();
  const keys = dailyKeys(day);
  const result = user.daily?.[day] ?? null;
  return {
    date: day,
    questions: keys.map(publicQuestion),
    done: Boolean(result),
    result,
    streak: dailyStreak(user),
    reward: DAILY_XP,
  };
}

export function submitDaily(user, answers) {
  const day = dateKey();
  user.daily ||= {};
  if (user.daily[day]) return { error: "Bugungi topshiriq allaqachon bajarilgan. Ertaga yangisi chiqadi!" };

  const keys = dailyKeys(day);
  const results = keys.map((key, i) => {
    const { q } = questionByKey(key);
    return { correct: answers[i] === q.answer, answer: q.answer, explain: q.explain };
  });
  const correct = results.filter((r) => r.correct).length;
  const xp = correct * DAILY_XP.perCorrect + (correct === keys.length ? DAILY_XP.perfectBonus : 0);

  user.daily[day] = { correct, total: keys.length, xp, answers, at: new Date().toISOString() };
  addActivity(user, { xp });
  return { results, correct, total: keys.length, xp, streak: dailyStreak(user) };
}

/* ------------------------------------------------------------------ *
 *  Sertifikatlar
 * ------------------------------------------------------------------ */

export function courseScore(user, course) {
  const p = progressOf(user, course.id);
  const total = course.lessons.reduce((s, l) => s + l.quiz.length, 0);
  const got = course.lessons.reduce((s, l) => s + (p[l.id]?.bestCorrect || 0), 0);
  return Math.round((got / total) * 100);
}

/** Tugatilgan har bir kurs uchun sertifikat borligini ta'minlaydi. Yangi berilganlarni qaytaradi. */
export function ensureCertificates(user) {
  user.certificates ||= {};
  const issued = [];
  for (const course of courses) {
    if (!isCourseComplete(user, course) || user.certificates[course.id]) continue;
    user.certificates[course.id] = {
      code: `ZY-${randomBytes(4).toString("hex").toUpperCase()}`,
      issuedAt: new Date().toISOString(),
      score: courseScore(user, course),
    };
    issued.push(course.id);
  }
  return issued;
}

export function certificateView(user, courseId) {
  const cert = user.certificates?.[courseId];
  const course = getCourse(courseId);
  if (!cert || !course) return null;
  return {
    code: cert.code,
    issuedAt: cert.issuedAt,
    score: cert.score,
    name: user.name,
    courseId: course.id,
    courseTitle: course.title,
    category: course.category,
    level: course.level,
    lessons: course.lessons.length,
    hours: course.hours,
    instructor: course.instructor,
    color: course.color,
  };
}
