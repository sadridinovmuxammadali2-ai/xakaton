export default {
  id: "python-asoslari",
  title: "Python: noldan birinchi dasturgacha",
  subtitle: "Eng mashhur dasturlash tilini amaliy mashqlar orqali 2 haftada o'rganing.",
  category: "Dasturlash",
  level: "Boshlang'ich",
  emoji: "🐍",
  color: "indigo",
  instructor: { name: "Dilshod Ahmedov", role: "Senior Python dasturchi" },
  hours: 6,
  rating: 4.9,
  students: 3280,
  tags: ["python", "dasturlash", "boshlang'ich"],
  description:
    "Bu kursda siz o'zgaruvchilar, shartlar, sikllar, funksiyalar va ma'lumot tuzilmalarini o'rganasiz. Har bir darsdan so'ng qisqa test bilan bilimingizni mustahkamlaysiz.",
  outcomes: [
    "Python sintaksisini ishonch bilan o'qiy va yoza olasiz",
    "Shart va sikllar yordamida mantiqiy masalalarni yechasiz",
    "O'zingizning funksiya va kichik dasturlaringizni yaratasiz",
    "Ro'yxat va lug'atlar bilan ma'lumotlarni boshqarasiz",
  ],
  lessons: [
    {
      id: "l1",
      title: "O'zgaruvchilar va ma'lumot turlari",
      minutes: 7,
      content: [
        { type: "p", text: "Dasturlashda o'zgaruvchi — ma'lumotni saqlaydigan nomlangan quti. Python'da uni e'lon qilish uchun nom yozib, = belgisi bilan qiymat berasiz. Tur ko'rsatish shart emas, Python uni o'zi aniqlaydi." },
        { type: "code", lang: "python", text: "ism = \"Aziza\"\nyosh = 19\nbo_yi = 1.68\ntalaba_mi = True\n\nprint(ism, yosh)  # Aziza 19" },
        { type: "list", items: ["str — matn (\"salom\")", "int — butun son (42)", "float — kasr son (3.14)", "bool — mantiqiy qiymat (True yoki False)"] },
        { type: "tip", text: "type() funksiyasi o'zgaruvchining turini ko'rsatadi: type(yosh) natijasi <class 'int'> bo'ladi." },
      ],
      quiz: [
        { q: "Quyidagilardan qaysi biri float turidagi qiymat?", options: ["42", "3.14", "\"3.14\"", "True"], answer: 1, explain: "3.14 — nuqtali kasr son, shuning uchun float. Qo'shtirnoq ichidagi \"3.14\" esa matn (str)." },
        { q: "type(True) natijasi qanday bo'ladi?", options: ["int", "str", "bool", "float"], answer: 2, explain: "True va False — bool turidagi mantiqiy qiymatlar." },
      ],
    },
    {
      id: "l2",
      title: "Shart operatorlari: if, elif, else",
      minutes: 8,
      content: [
        { type: "p", text: "Dastur qaror qabul qilishi uchun shart operatorlari kerak. if — agar shart to'g'ri bo'lsa, elif — oldingi shart noto'g'ri bo'lsa yana bir shartni tekshiradi, else — hech biri to'g'ri bo'lmasa ishlaydi." },
        { type: "code", lang: "python", text: "ball = 78\nif ball >= 86:\n    baho = \"A'lo\"\nelif ball >= 71:\n    baho = \"Yaxshi\"\nelse:\n    baho = \"Qoniqarli\"\nprint(baho)  # Yaxshi" },
        { type: "warn", text: "Python'da bloklar chekinish (4 ta bo'sh joy) bilan belgilanadi. Chekinishni unutsangiz IndentationError xatosi chiqadi." },
      ],
      quiz: [
        { q: "ball = 78 bo'lsa, yuqoridagi kod qanday baho chiqaradi?", options: ["A'lo", "Yaxshi", "Qoniqarli", "Xato beradi"], answer: 1, explain: "78 >= 86 noto'g'ri, lekin 78 >= 71 to'g'ri, shuning uchun elif bloki ishlaydi." },
        { q: "Python kod blokini qanday belgilaydi?", options: ["Jingalak qavs { }", "Chekinish (indentation)", "begin / end so'zlari", "Nuqta-vergul ;"], answer: 1, explain: "Python'da bloklar chekinish orqali ajratiladi — shuning uchun kod o'qishga qulay." },
      ],
    },
    {
      id: "l3",
      title: "Sikllar: for va while",
      minutes: 9,
      content: [
        { type: "p", text: "Sikl bir xil amalni ko'p marta takrorlaydi. for sikli takrorlanish soni ma'lum bo'lganda, while esa shart to'g'ri bo'lib turguncha ishlaydi." },
        { type: "code", lang: "python", text: "for i in range(1, 6):\n    print(i * i)   # 1 4 9 16 25\n\nbalans = 100\nwhile balans > 0:\n    balans -= 30\n    print(balans)  # 70 40 10 -20" },
        { type: "tip", text: "range(5) 0 dan boshlanadi va 5 ga yetmaydi: 0, 1, 2, 3, 4. Dasturchilar sanashni noldan boshlaydi." },
      ],
      quiz: [
        { q: "range(3) qanday qiymatlarni hosil qiladi?", options: ["1, 2, 3", "0, 1, 2", "0, 1, 2, 3", "3, 2, 1"], answer: 1, explain: "range(n) 0 dan boshlanib, n dan oldingi songacha boradi: 0, 1, 2." },
        { q: "while sikli qachon qulay?", options: ["Takrorlanish soni oldindan noma'lum, shart bajarilguncha", "Faqat ro'yxat uchun", "Faqat sonlar uchun", "Hech qachon ishlatilmaydi"], answer: 0, explain: "while shart to'g'ri bo'lib turguncha takrorlanadi — masalan, foydalanuvchi to'g'ri javob bergunicha." },
      ],
    },
    {
      id: "l4",
      title: "Funksiyalar",
      minutes: 8,
      content: [
        { type: "p", text: "Funksiya — nomlangan va qayta ishlatiladigan kod bloki. U kirish ma'lumotlarini (parametrlarni) qabul qiladi va natijani return orqali qaytaradi. Bu kodni takrorlashdan saqlaydi." },
        { type: "code", lang: "python", text: "def salom(ism, til=\"uz\"):\n    if til == \"uz\":\n        return \"Assalomu alaykum, \" + ism\n    return \"Hello, \" + ism\n\nprint(salom(\"Jasur\"))        # Assalomu alaykum, Jasur\nprint(salom(\"Jasur\", \"en\"))  # Hello, Jasur" },
        { type: "tip", text: "Yaxshi funksiya bitta ishni qiladi va nomi shu ishni aniq ifodalaydi: hisobla_yosh, tekshir_parol." },
      ],
      quiz: [
        { q: "Funksiyadan natijani qaytarish uchun qaysi kalit so'z ishlatiladi?", options: ["print", "return", "give", "output"], answer: 1, explain: "return natijani funksiya chaqirilgan joyga qaytaradi. print esa faqat ekranga chiqaradi." },
        { q: "def kvadrat(x): return x * x bo'lsa, kvadrat(7) nechaga teng?", options: ["14", "49", "77", "Xato"], answer: 1, explain: "7 * 7 = 49." },
      ],
    },
    {
      id: "l5",
      title: "Ro'yxat va lug'atlar",
      minutes: 9,
      content: [
        { type: "p", text: "Ro'yxat (list) — tartiblangan qiymatlar to'plami, lug'at (dict) esa kalit va qiymat juftliklaridan iborat. Ular real dasturlarda ma'lumotlarni saqlashning asosiy usuli." },
        { type: "code", lang: "python", text: "mevalar = [\"olma\", \"anor\", \"uzum\"]\nmevalar.append(\"behi\")\nprint(mevalar[0])      # olma\n\ntalaba = {\"ism\": \"Madina\", \"yosh\": 20}\ntalaba[\"kurs\"] = 2\nprint(talaba[\"ism\"])   # Madina" },
        { type: "list", items: ["append() — ro'yxat oxiriga qo'shadi", "len() — elementlar sonini beradi", "dict.get(kalit) — kalit yo'q bo'lsa xato bermaydi"] },
      ],
      quiz: [
        { q: "mevalar = [\"olma\", \"anor\"] bo'lsa, mevalar[0] nima?", options: ["anor", "olma", "0", "Xato"], answer: 1, explain: "Indekslar noldan boshlanadi, shuning uchun [0] — birinchi element." },
        { q: "Lug'atda ma'lumot qanday saqlanadi?", options: ["Faqat raqamlar bilan", "kalit: qiymat juftliklari bilan", "Faqat matn bilan", "Tartib raqami bilan"], answer: 1, explain: "Lug'at har bir qiymatni noyob kalit orqali topishga imkon beradi." },
      ],
    },
  ],
};
