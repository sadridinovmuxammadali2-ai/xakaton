import * as svg from "./illustrations.js";
import { buildPdf } from "./pdf.js";

const image = (filename, fn, meta) => ({
  type: "image",
  mime: "image/svg+xml",
  filename,
  content: fn(),
  width: 1200,
  height: 675,
  ...meta,
});

const pdf = (filename, doc, meta) => ({ type: "document", mime: "application/pdf", filename, content: buildPdf(doc), ...meta });

/** Platforma bilan birga keladigan rasmiy materiallar (MongoDB GridFS'ga yoziladi). */
export const SEED_MEDIA = [
  image("ozgaruvchilar.svg", svg.pythonVariables, {
    title: "O'zgaruvchilar — nomlangan qutilar",
    description: "Python'da o'zgaruvchi va to'rt asosiy ma'lumot turi (str, int, float, bool) vizual ko'rinishda.",
    courseId: "python-asoslari",
    lessonId: "l1",
    views: 412,
  }),
  image("flexbox-oqlar.svg", svg.flexboxAxes, {
    title: "Flexbox: asosiy va ko'ndalang o'q",
    description: "justify-content va align-items qaysi yo'nalishda ishlashini ko'rsatuvchi sxema.",
    courseId: "web-dasturlash",
    lessonId: "l2",
    views: 287,
  }),
  image("ml-turlari.svg", svg.mlTypes, {
    title: "Mashinaviy o'qitishning uch turi",
    description: "Nazoratli, nazoratsiz va mustahkamlovchi o'qitish — misollar bilan taqqoslash.",
    courseId: "ai-asoslari",
    lessonId: "l2",
    views: 356,
  }),
  image("neyron-tarmoq.svg", svg.neuralNetwork, {
    title: "Neyron tarmoq tuzilishi",
    description: "Kirish, yashirin va chiqish qatlamlari hamda vaznlar (w) qanday bog'langani.",
    courseId: "ai-asoslari",
    lessonId: "l3",
    views: 498,
  }),
  image("fishing-belgilari.svg", svg.phishingEmail, {
    title: "Fishing xatining 4 belgisi",
    description: "Haqiqiy ko'rinishdagi soxta xat va uni fosh qiluvchi to'rtta belgi.",
    courseId: "kiberxavfsizlik",
    lessonId: "l2",
    views: 534,
  }),
  image("byudjet-50-30-20.svg", svg.budget503020, {
    title: "Byudjet: 50/30/20 qoidasi",
    description: "6 mln so'mlik oylik daromad misolida xarajatlarni taqsimlash.",
    courseId: "moliyaviy-savodxonlik",
    lessonId: "l1",
    views: 321,
  }),
  image("murakkab-foiz.svg", svg.compoundInterest, {
    title: "Murakkab foiz: 10 yillik o'sish",
    description: "1 mln so'm yillik 10% bilan 10 yilda qanday o'sishini ko'rsatuvchi diagramma.",
    courseId: "moliyaviy-savodxonlik",
    lessonId: "l2",
    views: 276,
  }),
  image("ielts-task2-tuzilishi.svg", svg.essayStructure, {
    title: "IELTS Task 2: esse tuzilishi",
    description: "To'rt paragrafli esse va har bir qism uchun tavsiya etilgan so'zlar soni.",
    courseId: "ielts-writing",
    lessonId: "l1",
    views: 389,
  }),
  image("leitner-tizimi.svg", svg.leitnerBoxes, {
    title: "Oraliq takrorlash: Leitner tizimi",
    description: "Xato qilingan savollar qanday qilib uzoq muddatli xotiraga o'tadi — Mashq bo'limi asosi.",
    views: 205,
  }),

  pdf(
    "python-konspekt.pdf",
    {
      title: "Python: qisqa konspekt",
      subtitle: "Kursning asosiy sintaksisi bir sahifada - chop etib yoningizda saqlang",
      accent: "#4f46e5",
      sections: [
        {
          heading: "1. O'zgaruvchilar va turlar",
          lines: ["str - matn, int - butun son, float - kasr son, bool - True / False.", "type(x) o'zgaruvchi turini ko'rsatadi."],
          code: ['ism = "Aziza"', "yosh = 19", "bo_yi = 1.68", "talaba_mi = True"],
        },
        {
          heading: "2. Shartlar",
          lines: ["Bloklar 4 ta bo'sh joy chekinish bilan belgilanadi.", "elif - oldingi shart noto'g'ri bo'lsa tekshiriladi."],
          code: ["if ball >= 86:", '    baho = "A\'lo"', "elif ball >= 71:", '    baho = "Yaxshi"', "else:", '    baho = "Qoniqarli"'],
        },
        {
          heading: "3. Sikllar",
          lines: ["for - takrorlanish soni ma'lum bo'lganda.", "while - shart to'g'ri bo'lib turguncha.", "range(n) 0 dan n-1 gacha sonlar beradi."],
          code: ["for i in range(1, 6):", "    print(i * i)", "", "while balans > 0:", "    balans -= 30"],
        },
        {
          heading: "4. Funksiyalar",
          lines: ["def bilan e'lon qilinadi, natija return orqali qaytariladi.", "Standart qiymatli parametr: def salom(ism, til=\"uz\")."],
          code: ["def kvadrat(x):", "    return x * x", "", "print(kvadrat(7))  # 49"],
        },
        {
          heading: "5. Ro'yxat va lug'at",
          lines: ["list - tartiblangan qiymatlar, indeks 0 dan boshlanadi.", "dict - kalit: qiymat juftliklari, dict.get() xavfsiz o'qish."],
          code: ['mevalar = ["olma", "anor"]', 'mevalar.append("behi")', 'talaba = {"ism": "Madina", "yosh": 20}', 'print(talaba.get("kurs", 1))'],
        },
      ],
    },
    { title: "Python: qisqa konspekt (PDF)", description: "Kursdagi barcha asosiy sintaksis bitta hujjatda: o'zgaruvchilar, shartlar, sikllar, funksiyalar.", courseId: "python-asoslari", views: 640 },
  ),
  pdf(
    "kiberxavfsizlik-checklist.pdf",
    {
      title: "Kiberxavfsizlik: tekshiruv ro'yxati",
      subtitle: "Har oy bir marta ko'rib chiqing - 10 daqiqada akkauntlaringizni himoyalang",
      accent: "#059669",
      sections: [
        { heading: "Parollar", lines: ["Har bir parol kamida 12-14 belgidan iborat.", "Muhim saytlarda parollar takrorlanmaydi.", "Parol menejeri o'rnatilgan (Bitwarden, 1Password).", "Ism, tug'ilgan sana yoki 12345 kabi parollar yo'q."] },
        { heading: "Ikki bosqichli himoya (2FA)", lines: ["Email, bank va ijtimoiy tarmoqlarda 2FA yoqilgan.", "SMS o'rniga autentifikator ilovasi ishlatiladi.", "Zaxira kodlar xavfsiz joyda saqlangan."] },
        { heading: "Fishingdan himoya", lines: ["Shoshiltiruvchi xabarlardagi havolalar bosilmaydi.", "Jo'natuvchi manzili diqqat bilan tekshiriladi.", "SMS kod, parol va CVV hech kimga aytilmaydi.", "Gumon bo'lsa - rasmiy ilova orqali o'zingiz kiring."] },
        { heading: "Qurilma va tarmoq", lines: ["Tizim va ilovalar yangilangan.", "Ochiq Wi-Fi'da bank ilovasi ishlatilmaydi yoki VPN yoqilgan.", "Noma'lum USB va fayllar ochilmaydi."] },
      ],
    },
    { title: "Kiberxavfsizlik: tekshiruv ro'yxati (PDF)", description: "Parollar, 2FA, fishing va qurilma xavfsizligi bo'yicha amaliy checklist.", courseId: "kiberxavfsizlik", views: 455 },
  ),
  pdf(
    "ielts-boglovchilar.pdf",
    {
      title: "IELTS Writing: bog'lovchilar",
      subtitle: "Task 2 uchun eng foydali linking words va akademik so'zlar",
      accent: "#e11d48",
      sections: [
        { heading: "Qo'shish (Addition)", lines: ["Moreover, ... / In addition, ... / Furthermore, ...", "Not only ... but also ..."] },
        { heading: "Qarama-qarshilik (Contrast)", lines: ["However, ... / Nevertheless, ... / On the other hand, ...", "Although + gap, ... / Despite + ot, ..."] },
        { heading: "Sabab va natija (Cause & Effect)", lines: ["Therefore, ... / As a result, ... / Consequently, ...", "This is because ... / Due to + ot ..."] },
        { heading: "Misol keltirish", lines: ["For instance, ... / For example, ... / such as ..."] },
        { heading: "Xulosa", lines: ["In conclusion, ... / To sum up, ... / Overall, ..."] },
        { heading: "Akademik so'zlar", lines: ["substantial = significant (sezilarli)", "mitigate = reduce (yengillashtirmoq)", "crucial = very important (hal qiluvchi)", "detrimental = harmful (zararli)"] },
      ],
    },
    { title: "IELTS Writing: bog'lovchilar ro'yxati (PDF)", description: "Coherence & Cohesion mezoni uchun bog'lovchilar va akademik lug'at.", courseId: "ielts-writing", views: 512 },
  ),
  pdf(
    "oylik-byudjet-shablon.pdf",
    {
      title: "Oylik byudjet shabloni",
      subtitle: "50/30/20 qoidasi asosida - har oy boshida to'ldiring",
      accent: "#d97706",
      sections: [
        { heading: "1. Daromad", lines: ["Oylik maosh: ____________ so'm", "Qo'shimcha daromad: ____________ so'm", "JAMI: ____________ so'm"] },
        { heading: "2. Zaruriyat (50%)", lines: ["Ijara / kommunal: ____________", "Oziq-ovqat: ____________", "Transport: ____________", "Aloqa va internet: ____________"] },
        { heading: "3. Xohishlar (30%)", lines: ["Kafe va restoran: ____________", "Kino, obunalar: ____________", "Kiyim va xaridlar: ____________"] },
        { heading: "4. Jamg'arma (20%)", lines: ["Favqulodda zaxira (maqsad: 3-6 oylik xarajat): ____________", "Investitsiya: ____________", "Qarz to'lovi: ____________"] },
        { heading: "Eslatma", lines: ["Jamg'armani maosh kelgan kuni birinchi bo'lib ajrating.", "Bu hujjat ta'limiy maqsadda va moliyaviy maslahat emas."] },
      ],
    },
    { title: "Oylik byudjet shabloni (PDF)", description: "Chop etib to'ldirish uchun 50/30/20 qoidasiga asoslangan byudjet varag'i.", courseId: "moliyaviy-savodxonlik", views: 298 },
  ),
];
