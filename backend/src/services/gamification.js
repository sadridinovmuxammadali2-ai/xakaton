import { courses } from "../data/index.js";

export const XP = {
  correctAnswer: 10,
  lessonPass: 20,
  courseComplete: 100,
  focusPerMinute: 1,
  focusMaxPerSession: 60,
};

export const PASS_RATIO = 0.5;

const LEVEL_TITLES = [
  "Yangi boshlovchi",
  "Izlanuvchi",
  "Bilimdon",
  "Mohir",
  "Ekspert",
  "Ustoz",
  "Usta",
  "Afsonaviy",
];

export const xpForLevel = (level) => 60 * (level - 1) ** 2;

export function levelInfo(xp) {
  const level = Math.floor(Math.sqrt(xp / 60)) + 1;
  const start = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    xp,
    currentLevelXp: xp - start,
    nextLevelXp: next - start,
    progress: (xp - start) / (next - start),
  };
}

export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const hasActivity = (a) => a && (a.xp > 0 || a.minutes > 0 || a.lessons > 0);

export function computeStreak(activity = {}) {
  const d = new Date();
  if (!hasActivity(activity[dateKey(d)])) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (hasActivity(activity[dateKey(d)])) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function addActivity(user, { xp = 0, minutes = 0, lessons = 0 }) {
  const key = dateKey();
  const day = user.activity[key] || { xp: 0, minutes: 0, lessons: 0 };
  day.xp += xp;
  day.minutes += minutes;
  day.lessons += lessons;
  user.activity[key] = day;
  user.xp += xp;
}

/** Oxirgi n kunlik faollik (eskidan yangiga). */
export function lastDays(user, n) {
  const out = [];
  const labels = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    const a = user.activity[key] || { xp: 0, minutes: 0, lessons: 0 };
    out.push({ date: key, label: labels[d.getDay()], ...a });
  }
  return out;
}

export function weeklyXp(user) {
  return lastDays(user, 7).reduce((s, d) => s + d.xp, 0);
}

export function progressOf(user, courseId) {
  return user.progress[courseId] || {};
}

export function doneCount(user, course) {
  const p = progressOf(user, course.id);
  return course.lessons.filter((l) => p[l.id]?.done).length;
}

export function isCourseComplete(user, course) {
  return doneCount(user, course) === course.lessons.length;
}

export function userStats(user) {
  let lessonsDone = 0;
  let correct = 0;
  let perfect = 0;
  let coursesCompleted = 0;
  for (const course of courses) {
    const p = progressOf(user, course.id);
    for (const l of course.lessons) {
      const e = p[l.id];
      if (!e) continue;
      if (e.done) lessonsDone++;
      correct += e.bestCorrect || 0;
      if (e.done && e.bestCorrect === l.quiz.length) perfect++;
    }
    if (isCourseComplete(user, course)) coursesCompleted++;
  }
  return {
    lessonsDone,
    correct,
    perfect,
    coursesCompleted,
    streak: computeStreak(user.activity),
    focusMinutes: user.focusMinutes || 0,
    xp: user.xp,
  };
}

/** Nishon darajasi → XP mukofoti. */
export const BADGE_REWARD = { common: 25, rare: 50, epic: 100 };

const LESSONS = { label: "Darsga o'tish", href: "/courses" };

export const BADGES = [
  { id: "first_step", icon: "rocket", tier: "common", title: "Birinchi qadam", desc: "Birinchi darsni yakunlang", target: 1, value: (s) => s.lessonsDone, action: LESSONS },
  { id: "perfect", icon: "gem", tier: "common", title: "Mukammal", desc: "Testni 100% natija bilan topshiring", target: 1, value: (s) => s.perfect, action: LESSONS },
  { id: "streak3", icon: "flame", tier: "common", title: "Olov", desc: "3 kun ketma-ket o'qing", target: 3, value: (s) => s.streak, action: { label: "Bugungi darsni o'qish", href: "/dashboard" } },
  { id: "quiz_master", icon: "brain", tier: "rare", title: "Bilimdon", desc: "15 ta savolga to'g'ri javob bering", target: 15, value: (s) => s.correct, action: LESSONS },
  { id: "focus", icon: "target", tier: "rare", title: "Diqqat ustasi", desc: "Fokus rejimida jami 60 daqiqa o'qing", target: 60, value: (s) => s.focusMinutes, action: { label: "Fokusni boshlash", href: "/focus" } },
  { id: "streak7", icon: "zap", tier: "rare", title: "Temir iroda", desc: "7 kun ketma-ket o'qing", target: 7, value: (s) => s.streak, action: { label: "Bugungi darsni o'qish", href: "/dashboard" } },
  { id: "finisher", icon: "trophy", tier: "epic", title: "Marafonchi", desc: "Birorta kursni to'liq tugating", target: 1, value: (s) => s.coursesCompleted, action: LESSONS },
  { id: "star", icon: "star", tier: "epic", title: "Yulduz", desc: "500 XP to'plang", target: 500, value: (s) => s.xp, action: LESSONS },
];

/** Har bir nishonning holati: progress, olingan sana, mukofot. Olingan nishon hech qachon qaytib olinmaydi. */
export function badgesOf(user) {
  const stats = userStats(user);
  const earned = user.badges || {};
  return BADGES.map(({ value, ...b }) => {
    const earnedAt = earned[b.id] ?? null;
    return {
      ...b,
      reward: BADGE_REWARD[b.tier],
      current: earnedAt ? b.target : Math.min(value(stats), b.target),
      earned: Boolean(earnedAt),
      earnedAt,
    };
  });
}

/**
 * Shartlari bajarilgan, lekin hali berilmagan nishonlarni beradi va XP mukofotini qo'shadi.
 * Yangi berilgan nishonlar ro'yxatini qaytaradi.
 */
export function syncBadges(user, { reward = true } = {}) {
  user.badges ||= {};
  const fresh = [];
  let changed = true;
  // Mukofot XP'si boshqa nishonni ham ochishi mumkin (masalan, "Yulduz"), shuning uchun takrorlaymiz.
  while (changed) {
    changed = false;
    const stats = userStats(user);
    for (const b of BADGES) {
      if (user.badges[b.id] || b.value(stats) < b.target) continue;
      user.badges[b.id] = new Date().toISOString();
      if (reward) addActivity(user, { xp: BADGE_REWARD[b.tier] });
      fresh.push(b.id);
      changed = true;
    }
  }
  return fresh.length ? badgesOf(user).filter((b) => fresh.includes(b.id)) : [];
}

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    goalMinutes: user.goalMinutes,
    joinedAt: user.createdAt,
    streak: computeStreak(user.activity),
    ...levelInfo(user.xp),
  };
}
