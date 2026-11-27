import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { courses } from "./data/index.js";
import { dateKey, syncBadges } from "./services/gamification.js";

// Deterministik tasodifiy son generatori — har safar bir xil ma'lumot chiqadi.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AVATARS = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#ef4444", "#0ea5e9"];

const PEERS = [
  ["Aziza Karimova", 9],
  ["Jasur Toshmatov", 8],
  ["Madina Yusupova", 12],
  ["Bobur Rahimov", 6],
  ["Dilnoza Ergasheva", 10],
  ["Sardor Aliyev", 5],
  ["Malika Nazarova", 11],
  ["Otabek Qodirov", 4],
  ["Zilola Sodiqova", 7],
  ["Shaxzod Mirzayev", 3],
  ["Nigora Abdullayeva", 8],
  ["Behruz Tursunov", 2],
];

function blankUser({ name, email, password, avatar }) {
  return {
    id: randomUUID(),
    name,
    email,
    passwordHash: bcrypt.hashSync(password, 8),
    avatar,
    createdAt: new Date().toISOString(),
    xp: 0,
    goalMinutes: 20,
    focusMinutes: 0,
    enrolled: [],
    progress: {},
    activity: {},
  };
}

function markDone(user, courseId, lessonId, correct, total) {
  user.progress[courseId] ||= {};
  user.progress[courseId][lessonId] = {
    done: true,
    bestCorrect: correct,
    total,
    completedAt: new Date().toISOString(),
  };
  if (!user.enrolled.includes(courseId)) user.enrolled.push(courseId);
}

export function seedUsers() {
  const users = [];

  // Demo foydalanuvchi: hakamlar bir bosishda kirishi uchun.
  const demo = blankUser({
    name: "Demo Talaba",
    email: "demo@ziyo.uz",
    password: "demo1234",
    avatar: AVATARS[0],
  });
  const py = courses.find((c) => c.id === "python-asoslari");
  py.lessons.slice(0, 3).forEach((l, i) => markDone(demo, py.id, l.id, i === 1 ? l.quiz.length - 1 : l.quiz.length, l.quiz.length));
  const ai = courses.find((c) => c.id === "ai-asoslari");
  markDone(demo, ai.id, "l1", 2, 2);
  demo.enrolled.push("web-dasturlash");
  const demoXp = [35, 60, 20, 80, 45, 55, 40]; // oxirgi 7 kun
  demoXp.forEach((xp, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (demoXp.length - 1 - idx));
    // Bugun: maqsadning bir qismi bajarilgan — demo paytida halqa to'lishini ko'rsatish uchun.
    const isToday = idx === demoXp.length - 1;
    demo.activity[dateKey(d)] = { xp, minutes: isToday ? 8 : 12 + ((idx * 7) % 25), lessons: isToday ? 0 : idx % 2 };
  });
  demo.xp = demoXp.reduce((a, b) => a + b, 0) + 40;
  demo.focusMinutes = 25;
  // Demo uchun takrorlash navbatida bir nechta savol (avvalgi xatolar).
  demo.review = {
    "python-asoslari:l2:1": { box: 1, due: dateKey(), wrong: 1 },
    "python-asoslari:l3:0": { box: 2, due: dateKey(), wrong: 1 },
    "ai-asoslari:l1:1": { box: 1, due: dateKey(), wrong: 2 },
  };
  demo.notes = {
    "python-asoslari:l3": {
      text: "range(n) — 0 dan n-1 gacha.\nwhile — shart to'g'ri bo'lguncha takrorlanadi, cheksiz siklga ehtiyot bo'lish kerak.",
      updatedAt: new Date().toISOString(),
    },
  };
  // Demo uchun allaqachon bajarilgan nishonlarni yozib qo'yamiz (XP mukofotisiz, chunki XP yuqorida hisoblangan).
  syncBadges(demo, { reward: false });
  users.push(demo);

  // Reyting jadvali to'lib turishi uchun boshqa talabalar.
  const rand = mulberry32(2026);
  PEERS.forEach(([name, base], i) => {
    const u = blankUser({
      name,
      email: `student${i + 1}@ziyo.uz`,
      password: "student1234",
      avatar: AVATARS[(i + 1) % AVATARS.length],
    });
    let total = 0;
    for (let day = 0; day < 20; day++) {
      if (rand() < 0.25 + base * 0.045) {
        const d = new Date();
        d.setDate(d.getDate() - day);
        const xp = Math.round(15 + rand() * 40 + base * 3);
        u.activity[dateKey(d)] = { xp, minutes: Math.round(10 + rand() * 40), lessons: 1 };
        total += xp;
      }
    }
    u.xp = total + base * 25;
    users.push(u);
  });

  return users;
}
