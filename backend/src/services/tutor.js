import { courses } from "../data/index.js";
import { progressOf } from "./gamification.js";

/* ------------------------------------------------------------------ *
 *  AI repetitor: dars materiallari bo'yicha qidiruv (RAG) + ixtiyoriy
 *  Claude. ANTHROPIC_API_KEY bo'lmasa ham mahalliy rejimda ishlaydi.
 * ------------------------------------------------------------------ */

const STOP = new Set([
  "va", "bu", "u", "bir", "uchun", "bilan", "nima", "nimaga", "qanday", "nega", "qaysi", "men", "sen", "biz", "siz",
  "da", "ni", "ning", "ga", "dan", "ham", "yoki", "lekin", "agar", "kerak", "haqida", "menga", "tushuntir",
  "tushuntirib", "ber", "bering", "ayt", "aytib", "qilib", "degan", "nimaligini", "the", "is", "an", "of", "to", "in",
  "deb", "bor", "yoq", "ekan", "nimadir", "qanaqa", "qayerda", "qachon", "kim", "nimani", "bo'ladi", "boladi",
  "bolsa", "bo'lsa", "mumkin", "misol", "tushunmadim", "tushunarsiz", "iltimos", "yordam", "bering", "qiling",
]);

const INTENT_STEMS = new Set(["test", "savo", "quiz", "mash", "sina", "vikt", "reja", "jadv", "plan", "tuz", "tekshir"]);

const norm = (s) => s.toLowerCase().replace(/[ʻʼ’‘`´]/g, "'");
const stem = (t) => t.replace(/'/g, "").slice(0, 4);

export function tokenize(text) {
  return norm(text)
    .replace(/[^\p{L}\p{N}'\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.replace(/'/g, "").length >= 2 && !STOP.has(t))
    .map(stem);
}

const blockText = (b) => (b.type === "list" ? b.items.join(". ") : b.text);

const INDEX = courses.flatMap((course) =>
  course.lessons.map((lesson) => {
    const titleTokens = new Set(tokenize(`${lesson.title} ${course.title} ${course.tags.join(" ")}`));
    const tf = new Map();
    for (const t of tokenize(lesson.content.map(blockText).join(" "))) tf.set(t, (tf.get(t) || 0) + 1);
    return { course, lesson, titleTokens, tf };
  }),
);

export function search(query, limit = 3) {
  const q = [...new Set(tokenize(query))].filter((t) => !INTENT_STEMS.has(t));
  if (!q.length) return [];
  return INDEX.map((entry) => {
    let score = 0;
    for (const t of q) {
      if (entry.titleTokens.has(t)) score += 3;
      score += Math.min(entry.tf.get(t) || 0, 3);
    }
    return { entry, score, q };
  })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function bestSnippet(entry, q) {
  const blocks = entry.lesson.content.filter((b) => b.type !== "code");
  let best = blocks[0];
  let bestScore = -1;
  for (const b of blocks) {
    const toks = new Set(tokenize(blockText(b)));
    const s = q.filter((t) => toks.has(t)).length + (b.type === "p" ? 0.5 : 0);
    if (s > bestScore) {
      best = b;
      bestScore = s;
    }
  }
  return best;
}

const fmt = (b) => (b.type === "list" ? b.items.map((i) => `• ${i}`).join("\n") : b.text);

const source = (entry) => ({
  courseId: entry.course.id,
  lessonId: entry.lesson.id,
  title: entry.lesson.title,
  courseTitle: entry.course.title,
  emoji: entry.course.emoji,
});

function answerFromHits(hits) {
  const top = hits[0];
  const { entry, q } = top;
  const snippet = bestSnippet(entry, q);
  const code = entry.lesson.content.find((b) => b.type === "code");
  const tip = entry.lesson.content.find((b) => b.type === "tip" || b.type === "warn");

  let reply = `📘 **${entry.lesson.title}** (${entry.course.title})\n\n${fmt(snippet)}`;
  if (code && snippet.type !== "code") reply += `\n\nMisol:\n\`\`\`\n${code.text}\n\`\`\``;
  if (tip && tip !== snippet) reply += `\n\n💡 ${tip.text}`;
  reply += `\n\nTo'liq darsni ochib o'qishingiz mumkin. Yoki "test ber" deb yozing — bilimingizni sinab ko'ramiz!`;
  return {
    reply,
    sources: hits.slice(0, 2).map((h) => source(h.entry)),
    suggestions: ["Menga test ber", "O'quv reja tuz"],
  };
}

function buildPlan(user) {
  const mine = courses.filter((c) => user.enrolled.includes(c.id));
  const todo = [];
  for (const c of mine) {
    const p = progressOf(user, c.id);
    for (const l of c.lessons) if (!p[l.id]?.done) todo.push({ c, l });
  }

  if (!todo.length) {
    const rec = courses.filter((c) => !user.enrolled.includes(c.id)).slice(0, 3);
    const lines = rec.map((c) => `• ${c.emoji} **${c.title}** — ${c.lessons.length} dars`).join("\n");
    return {
      reply: `Hozircha rejalashtirilgan darslar yo'q. Mana, boshlash uchun yaxshi kurslar:\n\n${lines || "Barcha kurslarni tugatgansiz — ajoyib! 🎉"}`,
      sources: [],
      suggestions: ["Menga test ber"],
    };
  }

  const goal = user.goalMinutes || 20;
  const days = [];
  let cur = null;
  for (const item of todo) {
    if (!cur || (cur.minutes + item.l.minutes > goal + 5 && cur.items.length > 0)) {
      if (days.length === 7) break;
      cur = { minutes: 0, items: [] };
      days.push(cur);
    }
    cur.items.push(item);
    cur.minutes += item.l.minutes;
  }

  const lines = days
    .map(
      (d, i) =>
        `**${i + 1}-kun** (${d.minutes} daq)\n` + d.items.map((x) => `• ${x.c.emoji} ${x.l.title}`).join("\n"),
    )
    .join("\n\n");

  const first = days[0].items[0];
  return {
    reply: `📅 **Sizning shaxsiy rejangiz** (kuniga ~${goal} daqiqa)\n\n${lines}\n\nBarqarorlik — eng muhimi: kuniga oz bo'lsa ham o'qing, streak'ingizni saqlang! 🔥`,
    sources: [source({ course: first.c, lesson: first.l })],
    suggestions: ["Menga test ber"],
  };
}

function pickQuiz(user, query) {
  const hits = search(query, 2);
  let pool = [];
  if (hits.length) {
    pool = hits.flatMap((h) => h.entry.lesson.quiz.map((q) => ({ q, entry: h.entry })));
  } else {
    const mine = courses.filter((c) => user.enrolled.includes(c.id));
    const src = mine.length ? mine : courses;
    pool = src.flatMap((c) => c.lessons.flatMap((l) => l.quiz.map((q) => ({ q, entry: { course: c, lesson: l } }))));
  }
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return {
    reply: `🎯 **Mini-test!** Javobni tanlang:`,
    quiz: {
      question: pick.q.q,
      options: pick.q.options,
      answer: pick.q.answer,
      explain: pick.q.explain,
    },
    sources: [source(pick.entry)],
    suggestions: ["Yana test ber", "O'quv reja tuz"],
  };
}

const TOPICS = ["Python funksiyalari", "Fishing nima?", "Neyron tarmoq", "Murakkab foiz", "Flexbox", "Linking words"];

function fallback() {
  const t = [...TOPICS].sort(() => Math.random() - 0.5).slice(0, 3);
  return {
    reply:
      "Bu savol bo'yicha dars materiallarimizdan aniq javob topa olmadim. 🤔 Quyidagi mavzulardan birini so'rab ko'ring yoki savolni boshqacha ifodalang:\n\n" +
      t.map((x) => `• ${x}`).join("\n"),
    sources: [],
    suggestions: [...t, "O'quv reja tuz"].slice(0, 4),
  };
}

/** Foydalanuvchi niyatini aniqlaydi. */
function detectIntent(text) {
  const t = norm(text).trim();
  if (/^(salom|assalom|hi\b|hello|hey|qalay|xayrli|salomlar)/.test(t)) return "greet";
  if (/rahmat|raxmat|tashakkur|thanks|thank you/.test(t)) return "thanks";
  if (/(kimsan|kim san|sen kim|o'zing haqingda|nima qila olasan)/.test(t)) return "who";
  if (/\b(reja|jadval|plan)\b/.test(t)) return "plan";
  if (/\b(test|savol ber|quiz|mashq|viktorina|sinab ko'r)/.test(t) || /^yana\b/.test(t)) return "quiz";
  return "ask";
}

async function askClaude(user, history, hits) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;

  const context = hits
    .slice(0, 2)
    .map(
      (h) =>
        `### ${h.entry.course.title} — ${h.entry.lesson.title}\n` +
        h.entry.lesson.content.map((b) => (b.type === "code" ? "```\n" + b.text + "\n```" : blockText(b))).join("\n"),
    )
    .join("\n\n");

  const system =
    "Sen Ziyo ta'lim platformasining AI repetitorisan. Faqat o'zbek tilida (lotin yozuvi), do'stona, qisqa va aniq javob ber. " +
    "Avval quyidagi dars materiallariga tayan; agar ular yetarli bo'lmasa, umumiy bilimingdan foydalan, ammo buni aytib o't. " +
    "Javobni 6 gapdan oshirma, kerak bo'lsa qisqa misol yoz. Talaba darajasi: " +
    user.xp +
    " XP.\n\n" +
    (context ? `DARS MATERIALLARI:\n${context}` : "Mos dars materiali topilmadi.");

  const messages = history.slice(-8).map((m) => ({ role: m.role, content: m.content }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length) return null;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
      max_tokens: 700,
      system,
      messages,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Anthropic API ${res.status}`);
  const data = await res.json();
  const text = (data.content || []).map((b) => b.text || "").join("").trim();
  return text || null;
}

export async function tutorReply(user, history) {
  const last = history[history.length - 1].content;
  const intent = detectIntent(last);

  if (intent === "greet") {
    return {
      reply: "Assalomu alaykum! 👋 Men Ziyo AI repetitoriman. Darslardagi istalgan mavzuni tushuntirib beraman, test tuzaman va shaxsiy o'quv reja yarataman. Nimadan boshlaymiz?",
      sources: [],
      suggestions: ["Funksiya nima?", "Fishing nima?", "O'quv reja tuz", "Menga test ber"],
    };
  }
  if (intent === "thanks") {
    return { reply: "Marhamat! 😊 Yana savolingiz bo'lsa, bemalol so'rang. Omad!", sources: [], suggestions: ["Menga test ber", "O'quv reja tuz"] };
  }
  if (intent === "who") {
    return {
      reply: "Men — Ziyo platformasining AI repetitoriman. 🤖 Kurs materiallarini qidiraman (RAG), mavzularni sodda tilda tushuntiraman, mini-testlar beraman va o'quv reja tuzaman.",
      sources: [],
      suggestions: ["Neyron tarmoq nima?", "O'quv reja tuz", "Menga test ber"],
    };
  }
  if (intent === "plan") return { ...buildPlan(user), provider: "local" };
  if (intent === "quiz") {
    // Savolda mavzu bo'lmasa ("test ber"), suhbatdagi oxirgi mavzuni olamiz.
    const topic =
      [...history].reverse().find((m) => m.role === "user" && search(m.content, 1).length)?.content ?? last;
    return { ...pickQuiz(user, topic), provider: "local" };
  }

  const hits = search(last, 3);

  try {
    const text = await askClaude(user, history, hits);
    if (text) {
      return {
        reply: text,
        sources: hits.slice(0, 2).map((h) => source(h.entry)),
        suggestions: ["Menga test ber", "O'quv reja tuz"],
        provider: "claude",
      };
    }
  } catch (err) {
    console.warn("[tutor] Claude xatosi, mahalliy rejimga o'tildi:", err.message);
  }

  if (!hits.length) return { ...fallback(), provider: "local" };
  return { ...answerFromHits(hits), provider: "local" };
}
