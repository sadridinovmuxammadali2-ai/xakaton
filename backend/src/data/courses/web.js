export default {
  id: "web-dasturlash",
  title: "Web dasturlash: HTML, CSS va JavaScript",
  subtitle: "Birinchi zamonaviy veb-sahifangizni noldan yarating va internetda ishlashini ko'ring.",
  category: "Dasturlash",
  level: "Boshlang'ich",
  emoji: "🌐",
  color: "sky",
  instructor: { name: "Nodira Rahimova", role: "Frontend muhandis" },
  hours: 8,
  rating: 4.8,
  students: 2740,
  tags: ["html", "css", "javascript", "frontend"],
  description:
    "Veb-sahifaning uch ustuni — HTML (tuzilma), CSS (ko'rinish) va JavaScript (jonlilik). Kurs oxirida serverdan ma'lumot oladigan interaktiv sahifa yasaysiz.",
  outcomes: [
    "Semantik HTML bilan to'g'ri tuzilma yaratasiz",
    "Flexbox yordamida moslashuvchan dizayn qilasiz",
    "JavaScript bilan sahifani interaktiv qilasiz",
    "Fetch orqali serverdan ma'lumot olasiz",
  ],
  lessons: [
    {
      id: "l1",
      title: "HTML tuzilishi va semantik teglar",
      minutes: 7,
      content: [
        { type: "p", text: "HTML — sahifaning skeleti. Semantik teglar (header, nav, main, section, footer) kontentning ma'nosini brauzer, qidiruv tizimlari va ekran o'qish dasturlariga tushuntiradi." },
        { type: "code", lang: "html", text: "<header>\n  <h1>Mening saytim</h1>\n  <nav><a href=\"/about\">Haqida</a></nav>\n</header>\n<main>\n  <section>\n    <h2>Kurslar</h2>\n    <img src=\"cover.png\" alt=\"Kurs muqovasi\" />\n  </section>\n</main>\n<footer>© 2026</footer>" },
        { type: "tip", text: "Sahifada bitta h1 bo'lsin — bu eng muhim sarlavha. Qolganlari h2, h3 tartibida davom etadi." },
      ],
      quiz: [
        { q: "Sahifaning asosiy sarlavhasi uchun qaysi teg ishlatiladi?", options: ["h1", "h6", "title", "header"], answer: 0, explain: "h1 — eng yuqori darajali sarlavha; odatda sahifada bitta bo'ladi." },
        { q: "img tegidagi alt atributi nima uchun kerak?", options: ["Rasm hajmini kamaytirish uchun", "Ko'ra olmaydiganlar va qidiruv tizimlari uchun matnli tavsif", "Rasmni aylantirish uchun", "Faqat bezak uchun"], answer: 1, explain: "alt — rasm yuklanmasa yoki ekran o'qigichda ishlatiladi, SEO va qulaylik (accessibility) uchun muhim." },
      ],
    },
    {
      id: "l2",
      title: "CSS va Flexbox",
      minutes: 9,
      content: [
        { type: "p", text: "CSS sahifaga rang, shrift va joylashuv beradi. Flexbox esa elementlarni bir o'q bo'ylab (qator yoki ustun) joylashtirishning eng oson usuli." },
        { type: "code", lang: "css", text: ".navbar {\n  display: flex;\n  justify-content: space-between; /* asosiy o'q bo'ylab */\n  align-items: center;            /* ko'ndalang o'q bo'ylab */\n  gap: 16px;\n}" },
        { type: "list", items: ["display: flex — konteynerni flex qiladi", "justify-content — asosiy o'q bo'ylab taqsimlash", "align-items — ko'ndalang o'q bo'ylab tekislash", "gap — elementlar orasidagi masofa"] },
      ],
      quiz: [
        { q: "Elementlarni gorizontal qatorga joylash uchun qaysi qiymat kerak?", options: ["display: flex", "display: none", "float: none", "position: fixed"], answer: 0, explain: "display: flex konteyner ichidagi elementlarni sukut bo'yicha gorizontal qator qiladi." },
        { q: "justify-content nimani boshqaradi?", options: ["Matn rangini", "Asosiy o'q bo'ylab joylashuvni", "Shrift hajmini", "Rasm sifatini"], answer: 1, explain: "justify-content — flex konteynerning asosiy o'qi bo'ylab elementlar taqsimotini belgilaydi." },
      ],
    },
    {
      id: "l3",
      title: "JavaScript asoslari",
      minutes: 10,
      content: [
        { type: "p", text: "JavaScript sahifani jonlantiradi. O'zgaruvchilar let va const bilan e'lon qilinadi: const — qayta tayinlanmaydi, let — o'zgartirish mumkin. Zamonaviy kodda const ustuvor." },
        { type: "code", lang: "javascript", text: "const narx = 25000;\nlet soni = 2;\nconst jami = (a, b) => a * b;   // arrow funksiya\nconsole.log(jami(narx, soni));  // 50000\n\nconst sonlar = [1, 2, 3];\nconsole.log(sonlar.map(x => x * 2)); // [2, 4, 6]" },
        { type: "tip", text: "map() yangi massiv qaytaradi, eskisini o'zgartirmaydi. filter() va reduce() bilan birga massiv ustida ishlashning asosi." },
      ],
      quiz: [
        { q: "const bilan e'lon qilingan o'zgaruvchi haqida qaysi gap to'g'ri?", options: ["Qayta tayinlab bo'lmaydi", "Faqat son saqlaydi", "Funksiya ichida ishlamaydi", "Har doim global bo'ladi"], answer: 0, explain: "const qiymatni qayta tayinlashga ruxsat bermaydi (obyekt ichini esa o'zgartirish mumkin)." },
        { q: "[1, 2, 3].map(x => x * 2) natijasi qanday?", options: ["[1, 2, 3]", "[2, 4, 6]", "6", "[3, 4, 5]"], answer: 1, explain: "map har bir elementga funksiyani qo'llab, yangi massiv qaytaradi: [2, 4, 6]." },
      ],
    },
    {
      id: "l4",
      title: "DOM va hodisalar",
      minutes: 8,
      content: [
        { type: "p", text: "DOM — brauzerdagi sahifaning obyektli ko'rinishi. JavaScript yordamida elementni topib, matnini o'zgartirish yoki foydalanuvchi harakatiga (click, input) javob berish mumkin." },
        { type: "code", lang: "javascript", text: "const tugma = document.querySelector('#hisobla');\nconst natija = document.querySelector('#natija');\n\ntugma.addEventListener('click', () => {\n  natija.textContent = 'Bosildi! 🎉';\n});" },
        { type: "warn", text: "Foydalanuvchi kiritgan matnni innerHTML orqali qo'ymang — bu XSS zaifligiga olib keladi. textContent xavfsizroq." },
      ],
      quiz: [
        { q: "Elementni CSS selektori bo'yicha topadigan metod qaysi?", options: ["document.querySelector()", "document.write()", "window.alert()", "console.log()"], answer: 0, explain: "querySelector birinchi mos keluvchi elementni qaytaradi." },
        { q: "Foydalanuvchi matnini xavfsiz chiqarish uchun nima ishlatiladi?", options: ["innerHTML", "textContent", "outerHTML", "eval"], answer: 1, explain: "textContent matnni HTML sifatida talqin qilmaydi, shuning uchun XSS xavfi yo'q." },
      ],
    },
    {
      id: "l5",
      title: "Fetch API va JSON",
      minutes: 9,
      content: [
        { type: "p", text: "Zamonaviy saytlar serverdan ma'lumotni fetch yordamida oladi. Server odatda JSON formatida javob beradi; uni response.json() obyektga aylantiradi. async/await bu jarayonni o'qishga qulay qiladi." },
        { type: "code", lang: "javascript", text: "async function yukla() {\n  const res = await fetch('/api/courses');\n  if (!res.ok) throw new Error('Server xatosi');\n  const kurslar = await res.json();\n  console.log(kurslar.length);\n}\nyukla();" },
        { type: "tip", text: "Har doim res.ok ni tekshiring: 404 yoki 500 javob ham fetch uchun \"muvaffaqiyatli so'rov\" hisoblanadi." },
      ],
      quiz: [
        { q: "fetch() funksiyasi nimani qaytaradi?", options: ["Promise", "Massiv", "Matn", "Hech narsa"], answer: 0, explain: "fetch Promise qaytaradi; natijani await yoki .then() bilan olamiz." },
        { q: "response.json() nima qiladi?", options: ["Javobni JSON fayl qilib saqlaydi", "Javob matnini JavaScript obyektiga aylantiradi", "Serverni o'chiradi", "Sahifani yangilaydi"], answer: 1, explain: "json() javob tanasini o'qib, uni JavaScript obyekti sifatida qaytaradi." },
      ],
    },
  ],
};
