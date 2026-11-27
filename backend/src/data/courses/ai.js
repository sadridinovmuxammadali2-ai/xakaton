export default {
  id: "ai-asoslari",
  title: "Sun'iy intellekt asoslari",
  subtitle: "AI qanday ishlaydi, uni kundalik ishda qanday qo'llash va xavflardan qanday saqlanish mumkin.",
  category: "Sun'iy intellekt",
  level: "O'rta",
  emoji: "🤖",
  color: "violet",
  instructor: { name: "Sardor Mirzayev", role: "ML muhandis" },
  hours: 5,
  rating: 4.9,
  students: 4120,
  tags: ["ai", "ml", "prompt", "neyron tarmoq"],
  description:
    "Texnik tayyorgarliksiz ham tushunarli: mashinaviy o'qitish turlari, neyron tarmoqlar, samarali prompt yozish va AI etikasi.",
  outcomes: [
    "AI, ML va Deep Learning farqini tushuntira olasiz",
    "Muammo uchun to'g'ri ML yondashuvini tanlaysiz",
    "Aniq va natijali promptlar yozasiz",
    "AI javoblarini tanqidiy baholaysiz",
  ],
  lessons: [
    {
      id: "l1",
      title: "Sun'iy intellekt nima?",
      minutes: 6,
      content: [
        { type: "p", text: "Sun'iy intellekt (AI) — odam aql-idrokini talab qiladigan vazifalarni bajara oladigan tizimlar. Mashinaviy o'qitish (ML) — AI ning bir qismi bo'lib, qoidalarni qo'lda yozish o'rniga, ma'lumotlardan o'rganadi." },
        { type: "list", items: ["AI — eng keng tushuncha", "ML — ma'lumotdan o'rganadigan AI", "Deep Learning — ko'p qatlamli neyron tarmoqlarga asoslangan ML"] },
        { type: "tip", text: "Eslab qoling: har bir Deep Learning — ML, har bir ML — AI, lekin teskarisi doim ham to'g'ri emas." },
      ],
      quiz: [
        { q: "Qaysi biri AI ning ichki qismi hisoblanadi?", options: ["Mashinaviy o'qitish (ML)", "Operatsion tizim", "Kompyuter xotirasi", "Veb-brauzer"], answer: 0, explain: "ML — AI ning ma'lumotdan o'rganuvchi yo'nalishi." },
        { q: "Deep Learning nimaga asoslangan?", options: ["Qo'lda yozilgan qoidalarga", "Ko'p qatlamli neyron tarmoqlarga", "Faqat jadvallarga", "Internet tezligiga"], answer: 1, explain: "Deep (chuqur) so'zi neyron tarmoqdagi ko'p qatlamlarga ishora qiladi." },
      ],
    },
    {
      id: "l2",
      title: "Mashinaviy o'qitish turlari",
      minutes: 8,
      content: [
        { type: "p", text: "ML uch asosiy turga bo'linadi. Nazoratli o'qitishda model to'g'ri javobi ma'lum (etiketli) misollardan o'rganadi. Nazoratsiz o'qitishda etiket yo'q — model yashirin tuzilmalarni o'zi topadi. Mustahkamlovchi o'qitishda esa agent mukofot va jarima orqali o'rganadi." },
        { type: "list", items: ["Nazoratli: spam filtri, uy narxini bashorat qilish", "Nazoratsiz: mijozlarni guruhlash (klasterlash)", "Mustahkamlovchi: o'yin o'ynaydigan yoki robotni boshqaradigan agent"] },
      ],
      quiz: [
        { q: "Email'ni \"spam\" yoki \"spam emas\" deb tasniflash qaysi turga kiradi?", options: ["Nazoratli o'qitish", "Nazoratsiz o'qitish", "Mustahkamlovchi o'qitish", "Hech biriga"], answer: 0, explain: "Etiketli misollar (spam / spam emas) bor, demak bu nazoratli o'qitish." },
        { q: "Mijozlarni oldindan belgilangan guruhlarsiz o'xshashligi bo'yicha ajratish qaysi tur?", options: ["Nazoratli", "Nazoratsiz (klasterlash)", "Mustahkamlovchi", "Qo'lda dasturlash"], answer: 1, explain: "Etiket yo'q, model o'zi tuzilma topadi — bu nazoratsiz o'qitish." },
      ],
    },
    {
      id: "l3",
      title: "Neyron tarmoqlar qanday ishlaydi",
      minutes: 9,
      content: [
        { type: "p", text: "Sun'iy neyron — kirish qiymatlarini vaznlarga ko'paytirib, yig'indini aktivatsiya funksiyasidan o'tkazadigan oddiy matematik birlik. Ko'plab neyronlar qatlamlarga birlashib, tarmoqni hosil qiladi." },
        { type: "p", text: "O'qitish jarayonida tarmoq bashoratini haqiqiy javob bilan solishtiradi, xatoni hisoblaydi va vaznlarni xatoni kamaytiradigan tomonga biroz o'zgartiradi. Bu qadam minglab marta takrorlanadi — buni orqaga tarqalish (backpropagation) deyiladi." },
        { type: "tip", text: "Vaznlar — tarmoqning \"xotirasi\". Model aslida shu sonlar to'plami." },
      ],
      quiz: [
        { q: "O'qitish vaqtida neyron tarmoqda nima o'zgaradi?", options: ["Vaznlar", "Kompyuter nomi", "Dasturlash tili", "Ekran yorqinligi"], answer: 0, explain: "Tarmoq xatoni kamaytirish uchun vaznlarni sozlab boradi." },
        { q: "Backpropagation nima uchun kerak?", options: ["Xatoni hisoblab, vaznlarni yangilash uchun", "Rasmni siqish uchun", "Internetni tezlatish uchun", "Ma'lumotni shifrlash uchun"], answer: 0, explain: "Backpropagation xatoni tarmoq bo'ylab orqaga yoyib, har bir vazn uchun yangilanish yo'nalishini topadi." },
      ],
    },
    {
      id: "l4",
      title: "Prompt muhandisligi: AI dan maksimal foyda",
      minutes: 8,
      content: [
        { type: "p", text: "Prompt — AI ga beriladigan ko'rsatma. Yaxshi prompt to'rt qismdan iborat: rol (kim sifatida javob bersin), kontekst (vaziyat), vazifa (nima qilish kerak) va format (javob qanday ko'rinishda bo'lsin)." },
        { type: "code", lang: "text", text: "Rol: Sen tajribali IELTS ustozisan.\nKontekst: Talaba 6.0 ballda, 2 oyda 6.5 ga chiqmoqchi.\nVazifa: Haftalik o'quv reja tuz.\nFormat: Jadval, har kun uchun 30 daqiqalik vazifa." },
        { type: "tip", text: "Natija yoqmasa, boshidan boshlamang — aniqlashtiruvchi ko'rsatma bering: \"qisqaroq yoz\", \"misollar qo'sh\"." },
      ],
      quiz: [
        { q: "Yaxshi promptning to'rt qismi qaysilar?", options: ["Rol, kontekst, vazifa, format", "Sarlavha, rasm, rang, shrift", "Login, parol, email, telefon", "Boshlanish, o'rta, oxir, xulosa"], answer: 0, explain: "Rol, kontekst, vazifa va format AI ga aniq yo'nalish beradi." },
        { q: "AI javobi yoqmasa eng samarali yo'l qaysi?", options: ["Aniqlashtiruvchi ko'rsatma berish", "Kompyuterni o'chirish", "Xuddi shu savolni 10 marta yozish", "AI dan voz kechish"], answer: 0, explain: "Iterativ aniqlashtirish natijani tez yaxshilaydi." },
      ],
    },
    {
      id: "l5",
      title: "AI etikasi va xavfsizligi",
      minutes: 7,
      content: [
        { type: "p", text: "AI kuchli, lekin mukammal emas. Gallyutsinatsiya — model ishonchli ohangda noto'g'ri ma'lumot to'qib chiqarishi. Shu sababli muhim faktlarni (sana, raqam, manba) har doim tekshiring." },
        { type: "list", items: ["Ma'lumotdagi tarafkashlik (bias) modelga o'tadi", "Shaxsiy ma'lumot (parol, pasport, karta) ni AI ga yubormang", "Mualliflik huquqi va akademik halollikka rioya qiling"] },
        { type: "warn", text: "AI yozgan maqolani o'z nomingizdan topshirish — akademik halollik buzilishi. AI dan yordamchi sifatida foydalaning, almashtiruvchi sifatida emas." },
      ],
      quiz: [
        { q: "AI javoblarini nima uchun tekshirish kerak?", options: ["Gallyutsinatsiya — noto'g'ri ma'lumot to'qishi mumkin", "AI doim to'g'ri aytadi", "Tekshirish shart emas", "Faqat uzun javoblar xato bo'ladi"], answer: 0, explain: "Modellar ishonchli ohangda noto'g'ri faktlar aytishi mumkin." },
        { q: "Quyidagilardan qaysi birini AI chatiga yubormaslik kerak?", options: ["Parol va karta raqami", "Umumiy savol", "Matn tarjimasi so'rovi", "Kod haqida savol"], answer: 0, explain: "Maxfiy ma'lumotlar uchinchi tomon serveriga yuborilmasligi kerak." },
      ],
    },
  ],
};
