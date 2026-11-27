export default {
  id: "moliyaviy-savodxonlik",
  title: "Moliyaviy savodxonlik: pulni boshqarish san'ati",
  subtitle: "Byudjet, jamg'arma, inflyatsiya va investitsiya — pul bilan do'st bo'lish uchun asosiy bilimlar.",
  category: "Moliya",
  level: "Boshlang'ich",
  emoji: "💰",
  color: "amber",
  instructor: { name: "Jasur Toshmatov", role: "Moliyaviy maslahatchi" },
  hours: 3,
  rating: 4.8,
  students: 1560,
  tags: ["moliya", "byudjet", "investitsiya", "jamg'arma"],
  description:
    "Daromadingiz qancha bo'lishidan qat'i nazar, uni to'g'ri boshqarishni o'rganing: oylik byudjet tuzing, jamg'armani o'stiring va risklarni tushuning.",
  outcomes: [
    "50/30/20 qoidasi bilan oylik byudjet tuzasiz",
    "Murakkab foizni hisoblay olasiz",
    "Inflyatsiya pulga qanday ta'sir qilishini tushunasiz",
    "Diversifikatsiya orqali riskni kamaytirasiz",
  ],
  lessons: [
    {
      id: "l1",
      title: "Byudjet: 50/30/20 qoidasi",
      minutes: 6,
      content: [
        { type: "p", text: "Byudjet — pulingiz qayerga ketayotganini oldindan rejalashtirish. Eng sodda usul — 50/30/20: daromadning 50% zaruriy xarajatlarga, 30% xohish-istaklarga va 20% jamg'arma yoki qarz to'lashga ajratiladi." },
        { type: "list", items: ["50% — ijara, oziq-ovqat, transport, kommunal to'lovlar", "30% — restoran, kino, sayohat, xaridlar", "20% — jamg'arma va investitsiya"] },
        { type: "tip", text: "Jamg'armani oy oxirida emas, daromad kelgan kuni birinchi bo'lib ajrating: \"o'zingizga birinchi to'lang\"." },
      ],
      quiz: [
        { q: "Oylik daromad 6 000 000 so'm bo'lsa, 50/30/20 qoidasida jamg'armaga qancha ajraladi?", options: ["600 000", "1 200 000", "1 800 000", "3 000 000"], answer: 1, explain: "6 000 000 × 20% = 1 200 000 so'm." },
        { q: "\"O'zingizga birinchi to'lang\" tamoyili nimani anglatadi?", options: ["Daromad kelishi bilan avval jamg'arma ajratish", "Avval xarid qilish", "Qarz olish", "Pulni sarflamaslik"], answer: 0, explain: "Jamg'arma avtomatik va birinchi ajratilsa, uni sarflab yuborish ehtimoli kamayadi." },
      ],
    },
    {
      id: "l2",
      title: "Murakkab foiz: pulingiz o'sishi",
      minutes: 8,
      content: [
        { type: "p", text: "Murakkab foiz — foiz nafaqat asosiy summaga, balki avval hisoblangan foizga ham qo'shiladi. Shuning uchun vaqt o'tishi bilan o'sish tezlashadi. Formula: A = P × (1 + r)^n." },
        { type: "code", lang: "text", text: "P = 1 000 000 so'm, r = 10% yillik, n = 2 yil\nA = 1 000 000 × (1 + 0.10)^2 = 1 210 000 so'm" },
        { type: "tip", text: "Erta boshlash — eng katta ustunlik. Vaqt murakkab foizning eng kuchli kuchaytirgichi." },
      ],
      quiz: [
        { q: "1 000 000 so'm yiliga 10% murakkab foiz bilan 2 yildan keyin qancha bo'ladi?", options: ["1 200 000", "1 210 000", "1 100 000", "1 500 000"], answer: 1, explain: "1 000 000 × 1.1 × 1.1 = 1 210 000 so'm." },
        { q: "Murakkab foiz oddiy foizdan nimasi bilan farq qiladi?", options: ["Foiz avval hisoblangan foizga ham qo'shiladi", "Foiz kamroq bo'ladi", "Faqat bankda ishlaydi", "Farqi yo'q"], answer: 0, explain: "Murakkab foizda \"foizning foizi\" ham hisoblanadi." },
      ],
    },
    {
      id: "l3",
      title: "Inflyatsiya: pul qadrsizlanishi",
      minutes: 6,
      content: [
        { type: "p", text: "Inflyatsiya — narxlarning umumiy o'sishi. Narxlar 10% oshsa, xuddi shu pulga avvalgidan kam narsa sotib olasiz. Shuning uchun pulni uzoq muddat yostiq tagida saqlash uni asta-sekin yo'qotadi." },
        { type: "p", text: "Real daromad = nominal daromad − inflyatsiya. Agar depozit 8% bersa, inflyatsiya esa 10% bo'lsa, real daromad taxminan −2% bo'ladi." },
      ],
      quiz: [
        { q: "Depozit yillik 8% beradi, inflyatsiya 10%. Real daromad qanday?", options: ["Taxminan −2%", "+2%", "+18%", "0%"], answer: 0, explain: "8% − 10% = −2%: pulning xarid qobiliyati pasaygan." },
        { q: "Inflyatsiya nima?", options: ["Narxlarning umumiy o'sishi", "Soliq turi", "Bank foizi", "Valyuta nomi"], answer: 0, explain: "Inflyatsiya — tovar va xizmatlar narxining umumiy darajasi oshishi." },
      ],
    },
    {
      id: "l4",
      title: "Investitsiya va risk: diversifikatsiya",
      minutes: 7,
      content: [
        { type: "p", text: "Investitsiyada daromad va risk bir-biriga bog'liq: yuqori daromad odatda yuqori risk bilan keladi. Diversifikatsiya — mablag'ni turli aktivlarga taqsimlash orqali bitta aktivdagi yo'qotishning ta'sirini kamaytirish." },
        { type: "list", items: ["Investitsiya qilishdan oldin favqulodda zaxira (3–6 oylik xarajat) yarating", "Faqat yo'qotishga tayyor bo'lgan pulni riskli aktivlarga joylang", "\"Tez boyish\" va'dalaridan ehtiyot bo'ling — ko'pincha firibgarlik"] },
        { type: "warn", text: "Bu dars ta'limiy maqsadda va moliyaviy maslahat hisoblanmaydi." },
      ],
      quiz: [
        { q: "Diversifikatsiya nima?", options: ["Pulni turli aktivlarga taqsimlash", "Hamma pulni bitta aktivga solish", "Qarz olish", "Pulni yashirish"], answer: 0, explain: "\"Tuxumlarni bir savatga solmang\" tamoyili." },
        { q: "Investitsiya qilishdan oldin birinchi navbatda nima qilish kerak?", options: ["Favqulodda zaxira yaratish", "Kredit olish", "Eng riskli aktivni tanlash", "Hech narsa"], answer: 0, explain: "Zaxira kutilmagan holatda investitsiyani muddatidan oldin sotishdan saqlaydi." },
      ],
    },
  ],
};
