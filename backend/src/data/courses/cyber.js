export default {
  id: "kiberxavfsizlik",
  title: "Kiberxavfsizlik: o'zingizni himoyalang",
  subtitle: "Parollar, fishing va ikki bosqichli himoya — har bir internet foydalanuvchisi bilishi shart bo'lgan qoidalar.",
  category: "Xavfsizlik",
  level: "Boshlang'ich",
  emoji: "🛡️",
  color: "emerald",
  instructor: { name: "Otabek Qodirov", role: "Axborot xavfsizligi mutaxassisi" },
  hours: 3,
  rating: 4.7,
  students: 1980,
  tags: ["xavfsizlik", "parol", "fishing", "2fa"],
  description:
    "Qisqa va amaliy kurs: akkauntlaringizni buzishdan, fishing hujumlaridan va ommaviy Wi-Fi xavfidan qanday himoyalanishni o'rganasiz.",
  outcomes: [
    "Kuchli va esda qoladigan parol yaratasiz",
    "Fishing xabarlarini ko'rishdayoq aniqlaysiz",
    "Ikki bosqichli autentifikatsiyani sozlaysiz",
    "Ommaviy tarmoqlarda xavfsiz ishlaysiz",
  ],
  lessons: [
    {
      id: "l1",
      title: "Kuchli parol yaratish",
      minutes: 6,
      content: [
        { type: "p", text: "Parolning kuchi murakkabligidan ko'ra ko'proq uzunligiga bog'liq. \"P@ssw0rd!\" kabi oldindan taxmin qilinadigan almashtirishlar zaif, 4–5 ta tasodifiy so'zdan iborat uzun ibora (passphrase) esa ancha mustahkam." },
        { type: "list", items: ["Kamida 12–14 belgi ishlating", "Har bir sayt uchun alohida parol qo'ying", "Parol menejeri (Bitwarden, 1Password) dan foydalaning", "Tug'ilgan sana yoki ismni parol qilmang"] },
        { type: "tip", text: "Misol: \"ko'k-kitob-yomg'ir-olma-72\" — uzun, esda qoladi va taxmin qilish qiyin." },
      ],
      quiz: [
        { q: "Quyidagilardan qaysi parol eng mustahkam?", options: ["12345678", "Aziza2005", "ko'k-kitob-yomg'ir-olma-72", "Password1"], answer: 2, explain: "Uzun, tasodifiy so'zlardan tuzilgan ibora taxmin qilish va tanlab topishga eng chidamli." },
        { q: "Bir parolni ko'p saytlarda ishlatish nega xavfli?", options: ["Bitta sayt buzilsa, hamma akkauntlar xavf ostida qoladi", "Parol eskirib qoladi", "Internet sekinlashadi", "Xavfsiz, hech qanday muammo yo'q"], answer: 0, explain: "Hujumchilar sizilib chiqqan parolni boshqa saytlarda sinab ko'radi (credential stuffing)." },
      ],
    },
    {
      id: "l2",
      title: "Fishing hujumlarini aniqlash",
      minutes: 7,
      content: [
        { type: "p", text: "Fishing — soxta xabar yoki sayt orqali sizni login, parol yoki karta ma'lumotlarini kiritishga undash. Hujumchilar shoshilinchlik va qo'rquvdan foydalanadi: \"Akkauntingiz 24 soatda bloklanadi!\"" },
        { type: "list", items: ["Jo'natuvchi manzilini diqqat bilan tekshiring (support@bank-uz.com ≠ bank.uz)", "Havola ustiga bosmasdan turib, manzilini ko'ring", "Kutilmagan ilova yoki \"yutuq\" xabarlariga ishonmang", "Gumon bo'lsa, rasmiy sayt yoki ilovaga o'zingiz kiring"] },
        { type: "warn", text: "Bank yoki servis hech qachon SMS kodi, parol yoki CVV kodni so'ramaydi." },
      ],
      quiz: [
        { q: "\"Akkauntingiz 1 soatda bloklanadi, havolaga kiring\" degan xabar nima?", options: ["Ehtimol fishing", "Rasmiy ogohlantirish", "Sovg'a", "Reklama aksiyasi"], answer: 0, explain: "Shoshilinchlik yaratish — fishingning klassik belgisi." },
        { q: "Gumonli xabar kelganda eng to'g'ri harakat qaysi?", options: ["Havolaga bosib ma'lumot kiritish", "Rasmiy ilova yoki sayt orqali o'zingiz tekshirish", "Xabarni do'stlarga yuborish", "SMS kodni yozib yuborish"], answer: 1, explain: "Xabardagi havolalarga ishonmay, rasmiy kanal orqali tekshiring." },
      ],
    },
    {
      id: "l3",
      title: "Ikki bosqichli autentifikatsiya (2FA)",
      minutes: 6,
      content: [
        { type: "p", text: "2FA parol bilan birga ikkinchi isbotni talab qiladi: telefondagi bir martalik kod, autentifikator ilovasi yoki jismoniy kalit. Parolingiz sizib chiqsa ham, hujumchi akkauntingizga kira olmaydi." },
        { type: "list", items: ["Eng yaxshisi: autentifikator ilovasi (Google Authenticator, Aegis)", "SMS kod ham yo'qdan yaxshi, lekin kamroq xavfsiz", "Zaxira kodlarni xavfsiz joyda saqlang"] },
        { type: "tip", text: "Avval email, bank va ijtimoiy tarmoq akkauntlaringizda yoqing — ular eng muhimlari." },
      ],
      quiz: [
        { q: "2FA nimani ta'minlaydi?", options: ["Parol sizib chiqsa ham akkauntni himoyalaydi", "Internetni tezlashtiradi", "Parolni avtomatik o'zgartiradi", "Virusni o'chiradi"], answer: 0, explain: "Ikkinchi omil bo'lmasa, faqat parol bilan kirib bo'lmaydi." },
        { q: "Qaysi 2FA usuli odatda eng xavfsiz hisoblanadi?", options: ["Autentifikator ilovasi yoki jismoniy kalit", "SMS kod", "Savol-javob", "Hech biri"], answer: 0, explain: "SIM-almashtirish hujumlari SMS kodni xavfli qiladi; ilova va kalit ancha mustahkam." },
      ],
    },
    {
      id: "l4",
      title: "Ommaviy Wi-Fi, VPN va yangilanishlar",
      minutes: 6,
      content: [
        { type: "p", text: "Kafe va aeroportdagi ochiq Wi-Fi tarmoqlarida trafikni boshqalar kuzatishi mumkin. Bunday tarmoqda bank yoki muhim akkauntlarga kirmang yoki VPN yoqing — u trafikni shifrlaydi." },
        { type: "list", items: ["Faqat https:// bilan boshlanadigan saytlarga ma'lumot kiriting", "Tizim va ilovalarni muntazam yangilang — yangilanishlar zaifliklarni yopadi", "Noma'lum USB va fayllarni ochmang"] },
      ],
      quiz: [
        { q: "Ochiq Wi-Fi'da nima uchun VPN foydali?", options: ["Trafikni shifrlaydi", "Telefonni tezlashtiradi", "Batareyani tejaydi", "Reklamani ko'paytiradi"], answer: 0, explain: "VPN qurilma va server orasidagi trafikni shifrlab, kuzatuvdan himoya qiladi." },
        { q: "Dastur yangilanishlari nima uchun muhim?", options: ["Ma'lum zaifliklar yopiladi", "Faqat dizayn o'zgaradi", "Xotira ko'payadi", "Ahamiyati yo'q"], answer: 0, explain: "Yangilanishlarning katta qismi xavfsizlik teshiklarini yopadi." },
      ],
    },
  ],
};
