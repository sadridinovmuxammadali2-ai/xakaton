export default {
  id: "ielts-writing",
  title: "IELTS Writing: 6.5 ballga yo'l",
  subtitle: "Task 2 esse tuzilishi, bog'lovchilar va akademik lug'at — natijani tezda oshiradigan amaliy kurs.",
  category: "Tillar",
  level: "O'rta",
  emoji: "✍️",
  color: "rose",
  instructor: { name: "Malika Nazarova", role: "IELTS ustozi (8.0)" },
  hours: 4,
  rating: 4.8,
  students: 2210,
  tags: ["ielts", "ingliz tili", "writing"],
  description:
    "IELTS Writing'da eng ko'p ball yo'qotiladigan joylar: tuzilma, bog'lanish va lug'at. Har dars ingliz tilidagi misollar va o'zbekcha izohlar bilan.",
  outcomes: [
    "250 so'zlik esseni 40 daqiqada to'g'ri tuzilma bilan yozasiz",
    "Bog'lovchilar yordamida matnni mantiqiy bog'laysiz",
    "Akademik lug'atni o'rinli qo'llaysiz",
    "Zamonlar bilan bog'liq tipik xatolardan qochasiz",
  ],
  lessons: [
    {
      id: "l1",
      title: "Task 2 esse tuzilishi",
      minutes: 8,
      content: [
        { type: "p", text: "IELTS Writing Task 2 da minimum 250 so'z yoziladi va 40 daqiqa ajratiladi. Eng ishonchli tuzilma — to'rt paragraf: Introduction, Body 1, Body 2 va Conclusion." },
        { type: "list", items: ["Introduction: mavzuni o'z so'zingiz bilan ayting (paraphrase) + fikringiz (thesis)", "Body 1: birinchi asosiy fikr + izoh + misol", "Body 2: ikkinchi asosiy fikr + izoh + misol", "Conclusion: fikrni qisqa takrorlang, yangi g'oya qo'shmang"] },
        { type: "tip", text: "Yozishdan oldin 3–5 daqiqa reja tuzing. Reja bor esse mantiqiyroq va xatosi kam bo'ladi." },
      ],
      quiz: [
        { q: "Task 2 uchun minimal so'z soni qancha?", options: ["150", "250", "350", "500"], answer: 1, explain: "Task 2 uchun kamida 250 so'z talab qilinadi (Task 1 uchun 150)." },
        { q: "Conclusion qismida nima qilmaslik kerak?", options: ["Fikrni qisqa takrorlash", "Yangi asosiy g'oya qo'shish", "Xulosa chiqarish", "Mavzuga qaytish"], answer: 1, explain: "Xulosada yangi g'oya kiritilmaydi — faqat yuqoridagilar jamlanadi." },
      ],
    },
    {
      id: "l2",
      title: "Linking words: matnni bog'lash",
      minutes: 7,
      content: [
        { type: "p", text: "Linking words (bog'lovchi so'zlar) fikrlar orasidagi munosabatni ko'rsatadi. Ularni o'rinli ishlatish Coherence & Cohesion mezonidan yuqori ball olishga yordam beradi, lekin ortiqcha ishlatmang." },
        { type: "list", items: ["Qo'shish: Moreover, In addition, Furthermore", "Qarama-qarshilik: However, On the other hand, Nevertheless", "Sabab/natija: Therefore, As a result, Consequently", "Misol: For instance, For example"] },
        { type: "code", lang: "text", text: "Technology improves access to education.\nHowever, it may increase the gap between rich and poor students." },
      ],
      quiz: [
        { q: "Qarama-qarshilikni bildiradigan so'z qaysi?", options: ["Moreover", "However", "Therefore", "For instance"], answer: 1, explain: "However — \"biroq\", qarama-qarshi fikrni kiritadi." },
        { q: "\"As a result\" qaysi munosabatni bildiradi?", options: ["Sabab-natija", "Misol", "Qo'shish", "Taqqoslash"], answer: 0, explain: "As a result — \"natijada\", oqibatni bildiradi." },
      ],
    },
    {
      id: "l3",
      title: "Akademik lug'at",
      minutes: 7,
      content: [
        { type: "p", text: "Lexical Resource mezoni uchun oddiy so'zlarni aniqroq akademik muqobillar bilan almashtiring. Muhimi — so'zni o'rinli va to'g'ri kollokatsiya bilan ishlatish, shunchaki murakkab so'z tiqish emas." },
        { type: "list", items: ["substantial = significant (sezilarli)", "mitigate = reduce (yengillashtirmoq)", "crucial = very important (hal qiluvchi)", "detrimental = harmful (zararli)"] },
        { type: "tip", text: "Har kuni 5 ta so'zni gap ichida yozing. Faqat tarjimani yodlash o'rniga kontekstda eslab qoling." },
      ],
      quiz: [
        { q: "\"Substantial\" so'ziga eng yaqin ma'no qaysi?", options: ["Significant", "Tiny", "Harmful", "Silent"], answer: 0, explain: "Substantial — katta, sezilarli ma'nosida significant ga yaqin." },
        { q: "\"Detrimental effects\" nimani anglatadi?", options: ["Foydali ta'sir", "Zararli ta'sir", "Tasodifiy ta'sir", "Tez ta'sir"], answer: 1, explain: "Detrimental — zararli, salbiy ta'sir ko'rsatuvchi." },
      ],
    },
    {
      id: "l4",
      title: "Zamonlar: Present Perfect va Past Simple",
      minutes: 8,
      content: [
        { type: "p", text: "Past Simple tugagan, vaqti aniq voqeani bildiradi (yesterday, in 2020). Present Perfect esa hozirgi payt bilan bog'liq natija yoki tajribani ifodalaydi (already, ever, since, for)." },
        { type: "code", lang: "text", text: "I studied English in 2022.        (Past Simple — aniq vaqt)\nI have studied English for 4 years. (Present Perfect — hozirgacha davom etmoqda)" },
        { type: "warn", text: "Aniq o'tgan vaqt ko'rsatkichi (yesterday, last year) bilan Present Perfect ishlatilmaydi: \"I have seen him yesterday\" — xato." },
      ],
      quiz: [
        { q: "Qaysi gap grammatik jihatdan to'g'ri?", options: ["I have seen him yesterday.", "I saw him yesterday.", "I seen him yesterday.", "I have saw him yesterday."], answer: 1, explain: "\"Yesterday\" aniq o'tgan vaqt, shuning uchun Past Simple (saw) kerak." },
        { q: "\"I ___ here since 2020.\" bo'sh joyga qaysi variant mos?", options: ["live", "lived", "have lived", "am living since"], answer: 2, explain: "Since bilan Present Perfect ishlatiladi: have lived." },
      ],
    },
  ],
};
