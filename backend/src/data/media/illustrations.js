/* ------------------------------------------------------------------ *
 *  Darslar uchun o'quv rasmlari (SVG, 1200×675). Har biri bitta g'oyani
 *  tushuntiruvchi diagramma yoki infografika.
 * ------------------------------------------------------------------ */

const W = 1200;
const H = 675;
const FONT = "Manrope, 'Segoe UI', Arial, sans-serif";
const MONO = "'Cascadia Code', Consolas, 'Courier New', monospace";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const text = (x, y, s, { size = 22, weight = 600, fill = "#0f172a", anchor = "start", font = FONT, opacity = 1 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${opacity}">${esc(s)}</text>`;

const frame = (title, subtitle, body, accent = "#4f46e5") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#f8fafc"/>
<rect x="0" y="0" width="${W}" height="8" fill="${accent}"/>
${text(60, 82, title, { size: 38, weight: 800 })}
${text(60, 120, subtitle, { size: 20, weight: 500, fill: "#64748b" })}
${body}
${text(W - 60, H - 30, "Ziyo · o'quv materiali", { size: 15, weight: 600, fill: "#94a3b8", anchor: "end" })}
</svg>`;

const arrow = (x1, y1, x2, y2, color = "#475569", width = 4) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const s = 16;
  const p1 = [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)];
  const p2 = [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)];
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - 6 * Math.cos(a)}" y2="${y2 - 6 * Math.sin(a)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><polygon points="${x2},${y2} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}" fill="${color}"/>`;
};

/* 1. Python: o'zgaruvchilar */
export function pythonVariables() {
  const items = [
    { name: "ism", value: '"Aziza"', type: "str", color: "#0ea5e9" },
    { name: "yosh", value: "19", type: "int", color: "#8b5cf6" },
    { name: "bo_yi", value: "1.68", type: "float", color: "#f59e0b" },
    { name: "talaba_mi", value: "True", type: "bool", color: "#10b981" },
  ];
  const body = items
    .map((it, i) => {
      const x = 60 + i * 275;
      return `<g>
${text(x + 120, 220, it.name, { size: 24, weight: 700, font: MONO, anchor: "middle", fill: "#334155" })}
<rect x="${x}" y="240" width="240" height="190" rx="22" fill="#ffffff" stroke="${it.color}" stroke-width="4"/>
<path d="M${x} 300 L${x + 120} 270 L${x + 240} 300" fill="none" stroke="${it.color}" stroke-width="3" opacity="0.35"/>
${text(x + 120, 375, it.value, { size: 40, weight: 800, font: MONO, anchor: "middle", fill: "#0f172a" })}
<rect x="${x + 70}" y="455" width="100" height="40" rx="20" fill="${it.color}"/>
${text(x + 120, 482, it.type, { size: 20, weight: 800, anchor: "middle", fill: "#ffffff", font: MONO })}
</g>`;
    })
    .join("\n");
  const code = `<rect x="60" y="535" width="1080" height="70" rx="16" fill="#0b1020"/>
${text(90, 580, 'ism = "Aziza"   yosh = 19   bo_yi = 1.68   talaba_mi = True', { size: 24, weight: 600, font: MONO, fill: "#e2e8f0" })}`;
  return frame("O'zgaruvchilar — nomlangan qutilar", "Har bir quti nomga ega va ichida bitta qiymat saqlaydi. Turini Python o'zi aniqlaydi.", body + code, "#4f46e5");
}

/* 2. Flexbox: ikki o'q */
export function flexboxAxes() {
  const items = [0, 1, 2]
    .map((i) => `<rect x="${150 + i * 190}" y="290" width="160" height="${[110, 150, 90][i]}" rx="16" fill="${["#0ea5e9", "#6366f1", "#8b5cf6"][i]}"/>
${text(230 + i * 190, 290 + [110, 150, 90][i] / 2 + 9, `item ${i + 1}`, { size: 22, weight: 700, anchor: "middle", fill: "#ffffff" })}`)
    .join("\n");
  const body = `<rect x="110" y="230" width="640" height="270" rx="24" fill="#ffffff" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="10 8"/>
${text(130, 220, ".navbar (flex konteyner)", { size: 18, weight: 700, fill: "#64748b", font: MONO })}
${items}
${arrow(110, 545, 760, 545, "#0ea5e9", 5)}
${text(435, 585, "asosiy o'q  →  justify-content", { size: 22, weight: 700, anchor: "middle", fill: "#0369a1" })}
${arrow(80, 500, 80, 230, "#8b5cf6", 5)}
<g transform="translate(48 365) rotate(-90)">${text(0, 0, "ko'ndalang o'q · align-items", { size: 20, weight: 700, anchor: "middle", fill: "#6d28d9" })}</g>
<rect x="800" y="230" width="340" height="270" rx="20" fill="#0b1020"/>
${text(825, 280, ".navbar {", { size: 22, font: MONO, fill: "#e2e8f0" })}
${text(855, 320, "display: flex;", { size: 22, font: MONO, fill: "#f0abfc" })}
${text(855, 360, "justify-content:", { size: 22, font: MONO, fill: "#7dd3fc" })}
${text(875, 395, "space-between;", { size: 22, font: MONO, fill: "#86efac" })}
${text(855, 435, "align-items: center;", { size: 22, font: MONO, fill: "#c4b5fd" })}
${text(825, 475, "}", { size: 22, font: MONO, fill: "#e2e8f0" })}`;
  return frame("Flexbox: ikki o'q", "justify-content asosiy o'q bo'ylab, align-items esa unga perpendikulyar o'q bo'ylab joylashtiradi.", body, "#0ea5e9");
}

/* 3. Neyron tarmoq */
export function neuralNetwork() {
  const layers = [
    { x: 260, n: 3, label: "Kirish qatlami", color: "#0ea5e9" },
    { x: 600, n: 4, label: "Yashirin qatlam", color: "#8b5cf6" },
    { x: 940, n: 2, label: "Chiqish qatlami", color: "#10b981" },
  ];
  const pos = layers.map((l) => Array.from({ length: l.n }, (_, i) => [l.x, 380 + (i - (l.n - 1) / 2) * 105]));
  let lines = "";
  for (let k = 0; k < layers.length - 1; k++)
    for (const [x1, y1] of pos[k]) for (const [x2, y2] of pos[k + 1]) lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#cbd5e1" stroke-width="2.5"/>`;
  const highlight = `<line x1="${pos[0][0][0]}" y1="${pos[0][0][1]}" x2="${pos[1][1][0]}" y2="${pos[1][1][1]}" stroke="#f59e0b" stroke-width="5"/>`;
  const nodes = layers
    .map((l, k) =>
      pos[k]
        .map(([x, y], i) => {
          const label = k === 0 ? `x${i + 1}` : k === 2 ? ["ha", "yo'q"][i] : "";
          return `<circle cx="${x}" cy="${y}" r="36" fill="#ffffff" stroke="${l.color}" stroke-width="5"/>${label ? text(x, y + 8, label, { size: 20, weight: 800, anchor: "middle", fill: l.color }) : `<circle cx="${x}" cy="${y}" r="10" fill="${l.color}" opacity="0.5"/>`}`;
        })
        .join("") + text(l.x, 610, l.label, { size: 22, weight: 700, anchor: "middle", fill: "#334155" }),
    )
    .join("\n");
  const callout = `<rect x="300" y="160" width="320" height="56" rx="14" fill="#fffbeb" stroke="#f59e0b" stroke-width="2"/>
${text(460, 196, "w — vazn (o'qitishda o'zgaradi)", { size: 17, weight: 700, anchor: "middle", fill: "#b45309" })}`;
  return frame("Neyron tarmoq qanday tuzilgan", "Har bir chiziq — vazn. Tarmoq o'rganganda aynan shu vaznlar sozlanadi.", lines + highlight + nodes + callout, "#8b5cf6");
}

/* 4. ML turlari */
export function mlTypes() {
  const cards = [
    { t: "Nazoratli", d1: "Etiketli misollar", d2: "→ bashorat", ex: "Spam filtri", color: "#6366f1", icon: "label" },
    { t: "Nazoratsiz", d1: "Etiketsiz ma'lumot", d2: "→ guruhlar", ex: "Mijozlar segmenti", color: "#0ea5e9", icon: "cluster" },
    { t: "Mustahkamlovchi", d1: "Harakat → mukofot", d2: "→ strategiya", ex: "O'yin o'ynovchi agent", color: "#10b981", icon: "reward" },
  ];
  const icon = (kind, cx, cy, c) => {
    if (kind === "label")
      return `<rect x="${cx - 60}" y="${cy - 34}" width="80" height="50" rx="10" fill="${c}" opacity="0.15"/><rect x="${cx - 10}" y="${cy - 12}" width="80" height="50" rx="10" fill="${c}"/>${text(cx + 30, cy + 21, "spam", { size: 16, weight: 800, anchor: "middle", fill: "#fff" })}`;
    if (kind === "cluster")
      return [[-45, -15], [-28, 10], [-55, 18], [35, -25], [50, 0], [28, 8], [5, 30]]
        .map(([dx, dy], i) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="11" fill="${i < 3 ? c : "#f59e0b"}"/>`)
        .join("") + `<ellipse cx="${cx - 42}" cy="${cy + 4}" rx="34" ry="34" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="5 4"/><ellipse cx="${cx + 32}" cy="${cy + 3}" rx="36" ry="38" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 4"/>`;
    return `<circle cx="${cx - 40}" cy="${cy}" r="24" fill="${c}"/>${arrow(cx - 10, cy, cx + 30, cy, "#94a3b8", 4)}<polygon points="${cx + 60},${cy - 30} ${cx + 69},${cy - 8} ${cx + 93},${cy - 8} ${cx + 74},${cy + 6} ${cx + 81},${cy + 30} ${cx + 60},${cy + 16} ${cx + 39},${cy + 30} ${cx + 46},${cy + 6} ${cx + 27},${cy - 8} ${cx + 51},${cy - 8}" fill="#f59e0b"/>`;
  };
  const body = cards
    .map((c, i) => {
      const x = 60 + i * 370;
      return `<rect x="${x}" y="170" width="340" height="430" rx="24" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
<rect x="${x}" y="170" width="340" height="10" rx="5" fill="${c.color}"/>
${icon(c.icon, x + 170, 275, c.color)}
${text(x + 170, 385, c.t, { size: 30, weight: 800, anchor: "middle" })}
${text(x + 170, 430, c.d1, { size: 21, weight: 600, anchor: "middle", fill: "#475569" })}
${text(x + 170, 462, c.d2, { size: 21, weight: 600, anchor: "middle", fill: "#475569" })}
<rect x="${x + 40}" y="510" width="260" height="52" rx="26" fill="${c.color}" opacity="0.12"/>
${text(x + 170, 543, c.ex, { size: 19, weight: 700, anchor: "middle", fill: c.color })}`;
    })
    .join("\n");
  return frame("Mashinaviy o'qitishning uch turi", "Muammo turiga qarab yondashuv tanlanadi: javobi ma'lummi, yo'qmi yoki mukofot orqalimi.", body, "#6366f1");
}

/* 5. Fishing xati */
export function phishingEmail() {
  const mark = (n, x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="#ef4444"/>${text(x, y + 7, n, { size: 20, weight: 800, anchor: "middle", fill: "#fff" })}`;
  const body = `<rect x="60" y="160" width="700" height="450" rx="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
<rect x="60" y="160" width="700" height="52" rx="18" fill="#f1f5f9"/>
<circle cx="90" cy="186" r="7" fill="#f87171"/><circle cx="114" cy="186" r="7" fill="#fbbf24"/><circle cx="138" cy="186" r="7" fill="#34d399"/>
${text(90, 255, "Kimdan:", { size: 18, weight: 600, fill: "#64748b" })}
${text(170, 255, "Bank xizmati <support@bank-uz.com>", { size: 18, weight: 700, fill: "#0f172a" })}
${text(90, 292, "Mavzu:", { size: 18, weight: 600, fill: "#64748b" })}
${text(170, 292, "SHOSHILINCH: akkauntingiz 24 soatda bloklanadi!", { size: 18, weight: 800, fill: "#b91c1c" })}
<line x1="90" y1="315" x2="730" y2="315" stroke="#e2e8f0" stroke-width="2"/>
${text(90, 358, "Hurmatli mijoz! Xavfsizlik sababli hisobingiz to'xtatildi.", { size: 18, weight: 500, fill: "#334155" })}
${text(90, 390, "Davom etish uchun karta raqami va SMS kodni tasdiqlang:", { size: 18, weight: 500, fill: "#334155" })}
<rect x="90" y="420" width="260" height="54" rx="12" fill="#2563eb"/>
${text(220, 455, "Hoziroq tasdiqlash", { size: 19, weight: 800, anchor: "middle", fill: "#fff" })}
${text(90, 520, "http://bank-uz.verify-login.co/secure", { size: 17, weight: 600, fill: "#2563eb", font: MONO })}
${text(90, 565, "Hurmat bilan, Bank xavfsizlik bo'limi", { size: 16, weight: 500, fill: "#94a3b8" })}
${mark(1, 520, 250)}${mark(2, 735, 287)}${mark(3, 375, 515)}${mark(4, 650, 385)}
${[
  ["1", "Soxta manzil", "bank-uz.com — rasmiy domen emas"],
  ["2", "Qo'rqitish va shoshiltirish", "\"24 soatda bloklanadi!\""],
  ["3", "Shubhali havola", "Ustiga bosmasdan manzilni tekshiring"],
  ["4", "Maxfiy ma'lumot so'raladi", "Bank hech qachon SMS kod so'ramaydi"],
]
  .map(([n, t, d], i) => {
    const y = 200 + i * 105;
    return `${mark(n, 815, y + 12)}${text(850, y + 8, t, { size: 21, weight: 800 })}${text(850, y + 38, d, { size: 16, weight: 500, fill: "#64748b" })}`;
  })
  .join("\n")}`;
  return frame("Fishing xatining 4 belgisi", "Bu belgilardan birortasini ko'rsangiz — havolani bosmang, rasmiy ilova orqali tekshiring.", body, "#ef4444");
}

/* 6. 50/30/20 */
export function budget503020() {
  const r = 150;
  const c = 2 * Math.PI * r;
  const parts = [
    { p: 0.5, color: "#6366f1", t: "Zaruriyat — 50%", v: "3 000 000 so'm", d: "ijara, oziq-ovqat, transport" },
    { p: 0.3, color: "#f59e0b", t: "Xohishlar — 30%", v: "1 800 000 so'm", d: "kafe, kino, xaridlar" },
    { p: 0.2, color: "#10b981", t: "Jamg'arma — 20%", v: "1 200 000 so'm", d: "zaxira va investitsiya" },
  ];
  let offset = 0;
  const arcs = parts
    .map((pt) => {
      const len = pt.p * c;
      const s = `<circle cx="330" cy="390" r="${r}" fill="none" stroke="${pt.color}" stroke-width="64" stroke-dasharray="${(len - 4).toFixed(2)} ${(c - len + 4).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 330 390)"/>`;
      offset += len;
      return s;
    })
    .join("");
  const legend = parts
    .map((pt, i) => {
      const y = 245 + i * 120;
      return `<rect x="640" y="${y - 26}" width="28" height="28" rx="8" fill="${pt.color}"/>
${text(685, y - 4, pt.t, { size: 26, weight: 800 })}
${text(685, y + 30, pt.v, { size: 22, weight: 700, fill: pt.color })}
${text(905, y + 30, pt.d, { size: 17, weight: 500, fill: "#64748b" })}`;
    })
    .join("\n");
  const body = `${arcs}
${text(330, 380, "Oylik daromad", { size: 18, weight: 600, anchor: "middle", fill: "#64748b" })}
${text(330, 415, "6 000 000", { size: 34, weight: 800, anchor: "middle" })}
${legend}`;
  return frame("Byudjet: 50/30/20 qoidasi", "Misol: oylik daromad 6 mln so'm. Jamg'armani maosh kelgan kuni birinchi bo'lib ajrating.", body, "#10b981");
}

/* 7. Murakkab foiz */
export function compoundInterest() {
  const vals = Array.from({ length: 11 }, (_, n) => 1.1 ** n);
  const max = 2.8;
  const base = 590;
  const bars = vals
    .map((v, n) => {
      const h = (v / max) * 380;
      const x = 110 + n * 95;
      const color = n === 10 ? "#10b981" : n === 0 ? "#94a3b8" : "#6366f1";
      return `<rect x="${x}" y="${base - h}" width="62" height="${h}" rx="10" fill="${color}" opacity="${n === 0 || n === 10 ? 1 : 0.55 + n * 0.04}"/>
${text(x + 31, base - h - 12, v.toFixed(2), { size: 17, weight: 800, anchor: "middle", fill: "#334155" })}
${text(x + 31, base + 32, n === 0 ? "boshi" : `${n}-yil`, { size: 15, weight: 600, anchor: "middle", fill: "#64748b" })}`;
    })
    .join("\n");
  const body = `<line x1="90" y1="${base}" x2="1140" y2="${base}" stroke="#cbd5e1" stroke-width="2"/>
${bars}
<rect x="760" y="150" width="380" height="80" rx="18" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
${text(950, 185, "10 yilda 2,59 baravar", { size: 24, weight: 800, anchor: "middle", fill: "#047857" })}
${text(950, 214, "A = P × (1 + r)ⁿ", { size: 19, weight: 700, anchor: "middle", fill: "#047857", font: MONO })}`;
  return frame("Murakkab foiz: pul qanday o'sadi", "1 mln so'm, yillik 10%. Qiymatlar mln so'mda — foiz foizga ham qo'shiladi.", body, "#6366f1");
}

/* 8. IELTS Task 2 tuzilishi */
export function essayStructure() {
  const parts = [
    { t: "Introduction", w: 40, d: "Mavzuni o'z so'zingiz bilan + fikringiz (thesis)", color: "#6366f1" },
    { t: "Body 1", w: 90, d: "Asosiy fikr → izoh → aniq misol", color: "#0ea5e9" },
    { t: "Body 2", w: 90, d: "Ikkinchi fikr → izoh → aniq misol", color: "#0ea5e9" },
    { t: "Conclusion", w: 40, d: "Qisqa xulosa, yangi g'oya yo'q", color: "#10b981" },
  ];
  let y = 165;
  const body = parts
    .map((p) => {
      const h = 40 + p.w * 1.05;
      const s = `<rect x="60" y="${y}" width="1080" height="${h - 14}" rx="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
<rect x="60" y="${y}" width="12" height="${h - 14}" rx="6" fill="${p.color}"/>
${text(100, y + (h - 14) / 2 - 4, p.t, { size: 26, weight: 800 })}
${text(100, y + (h - 14) / 2 + 26, p.d, { size: 18, weight: 500, fill: "#64748b" })}
<rect x="960" y="${y + (h - 14) / 2 - 22}" width="150" height="44" rx="22" fill="${p.color}" opacity="0.12"/>
${text(1035, y + (h - 14) / 2 + 7, `~${p.w} so'z`, { size: 19, weight: 800, anchor: "middle", fill: p.color })}`;
      y += h;
      return s;
    })
    .join("\n");
  return frame("IELTS Writing Task 2: 4 paragraf", "Jami ≈ 260 so'z · 40 daqiqa. Yozishdan oldin 3–5 daqiqa reja tuzing.", body, "#f43f5e");
}

/* 9. Leitner tizimi */
export function leitnerBoxes() {
  const boxes = [
    { t: "1-quti", d: "har kuni" },
    { t: "2-quti", d: "3 kunda" },
    { t: "3-quti", d: "7 kunda" },
    { t: "4-quti", d: "14 kunda" },
  ];
  const body =
    boxes
      .map((b, i) => {
        const x = 70 + i * 250;
        return `<rect x="${x}" y="260" width="190" height="170" rx="20" fill="#ffffff" stroke="#6366f1" stroke-width="${4 - i * 0.5}"/>
<rect x="${x + 20}" y="${290 - i * 6}" width="150" height="16" rx="4" fill="#c7d2fe"/>
<rect x="${x + 30}" y="${312 - i * 6}" width="130" height="16" rx="4" fill="#a5b4fc"/>
${text(x + 95, 380, b.t, { size: 28, weight: 800, anchor: "middle" })}
${text(x + 95, 412, b.d, { size: 19, weight: 600, anchor: "middle", fill: "#64748b" })}
${i < 3 ? arrow(x + 196, 345, x + 244, 345, "#10b981", 5) : ""}`;
      })
      .join("\n") +
    `${arrow(1016, 345, 1062, 345, "#10b981", 5)}
<rect x="1070" y="290" width="90" height="110" rx="18" fill="#10b981"/>
${text(1115, 352, "✓", { size: 44, weight: 800, anchor: "middle", fill: "#fff" })}
${text(1115, 455, "O'zlashtirildi", { size: 17, weight: 800, anchor: "middle", fill: "#047857" })}
${text(560, 225, "to'g'ri javob → keyingi quti", { size: 20, weight: 700, anchor: "middle", fill: "#047857" })}
<path d="M 910 440 C 900 560, 200 560, 165 440" fill="none" stroke="#ef4444" stroke-width="4" stroke-dasharray="10 8"/>
<polygon points="165,436 152,460 178,458" fill="#ef4444"/>
${text(540, 590, "xato javob → yana 1-qutiga (ertaga qayta)", { size: 20, weight: 700, anchor: "middle", fill: "#b91c1c" })}`;
  return frame("Oraliq takrorlash: Leitner tizimi", "Ziyo'dagi \"Xatolar ustida ishlash\" bo'limi aynan shu usulda ishlaydi.", body, "#6366f1");
}
