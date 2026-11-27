# Ziyo — aqlli ta'lim platformasi

> Bilimni odatga aylantiring: o'zbek tilidagi mikro-darslar, AI repetitor va o'yin elementlari (XP, streak, reyting) bitta platformada.

![stack](https://img.shields.io/badge/Next.js-16-black) ![stack](https://img.shields.io/badge/React-19-61dafb) ![stack](https://img.shields.io/badge/Express-4-green) ![stack](https://img.shields.io/badge/Tailwind-4-38bdf8)

## Muammo

Onlayn kurslarni ko'pchilik yarim yo'lda tashlab ketadi. Buning uchta asosiy sababi bor:

1. **Darslar uzun va zerikarli**: bir o'tirishda tugatish qiyin.
2. **Savolga javob beradigan odam yo'q**: tushunmagan joyda o'qish to'xtab qoladi.
3. **Motivatsiya tez so'nadi**: rivojlanish ko'zga ko'rinmaydi.

## Yechim

| Muammo | Ziyo'dagi yechim |
| --- | --- |
| Uzun darslar | 5–10 daqiqalik **mikro-darslar**, har biridan keyin darhol test |
| Javob yo'q | **AI repetitor**: dars materiallaridan qidiradi (RAG), mini-test beradi, o'quv reja tuzadi |
| Motivatsiya | **XP, darajalar, streak, faollik xaritasi, 8 ta nishon, reyting, Pomodoro fokus rejimi** |

## Imkoniyatlar

- 🏠 **Landing sahifa**: muammo → yechim, imkoniyatlar, texnik arxitektura
- 🔐 **Ro'yxatdan o'tish / kirish**: JWT, bcrypt, bir bosishda **demo kirish**
- 📚 **Kurslar katalogi**: qidiruv, yo'nalish va daraja bo'yicha filtr
- 📖 **O'quv sahifasi**: dars kontenti, kod bloklari (sintaksis ranglari va nusxa olish), interaktiv test, izohlar, konfetti 🎉
- 📊 **Kabinet**: kunlik maqsad halqasi, XP/daraja, streak, haftalik diagramma, 17 haftalik faollik xaritasi, nishonlar, tavsiyalar
- 🤖 **AI repetitor**: o'zbek tilida, manba darsga havola beradi, chat ichida interaktiv mini-testlar va shaxsiy 7 kunlik reja tuzadi
- 🏆 **Reyting**: haftalik va umumiy, podium
- ⏱️ **Fokus rejimi**: Pomodoro taymer, har daqiqa uchun XP (sessiyaga 60 XP gacha)
- 🔁 **Xatolar ustida ishlash**: testda xato qilingan savollar oraliq takrorlash (Leitner: 1 → 3 → 7 → 14 kun) navbatiga tushadi
- 📅 **Kunlik topshiriq**: har kuni hamma uchun bir xil 3 ta savol, bonus XP va kunlik seriya
- 🎓 **Sertifikat**: kurs tugagach noyob raqamli sertifikat, PDF qilib yuklab olish va ochiq havola orqali haqiqiyligini tekshirish
- 🏅 **Yutuqlar**: 8 ta nishon, progress, darajalar (Oddiy / Kamyob / Noyob), XP mukofoti, ochilish oynasi
- 🔎 **Tezkor qidiruv** (`Ctrl + K`): barcha kurs va darslar matni bo'yicha, klaviatura bilan boshqariladi
- 📝 **Dars eslatmalari**: har dars uchun shaxsiy qaydlar, avtomatik saqlanadi va profilda to'planadi
- 👤 **Profil**: ism va kunlik maqsadni sozlash, statistika, sertifikatlar, eslatmalar
- 🎬 **Mediateka**: video, rasm, audio va PDF materiallar. Drag & drop bilan yuklash, video/audioni o'rtasidan ko'rish (Range), darsga biriktirish; darslarda ko'rgazmali sxemalar. 9 ta o'quv infografikasi va 4 ta PDF konspekt bilan keladi

## Ma'lumotlar bazasi: MongoDB

| Kolleksiya | Nima saqlanadi |
| --- | --- |
| `users` | Akkauntlar, progress, XP, nishonlar, eslatmalar, sertifikatlar, takrorlash navbati |
| `media` | Media materiallar haqida ma'lumot (sarlavha, tur, kurs/dars, ko'rishlar) |
| `media.files`, `media.chunks` | Fayllarning o'zi (GridFS) |

Backend ishga tushganda bazani quyidagi tartibda qidiradi:

1. `backend/.env` dagi `MONGODB_URI` (masalan, MongoDB Atlas);
2. kompyuterdagi MongoDB (`mongodb://127.0.0.1:27017`);
3. topilmasa, **ichki MongoDB serverni o'zi ishga tushiradi** (`mongodb-memory-server`, ma'lumotlar `backend/data/mongo` da saqlanadi). Hech narsa o'rnatish shart emas.

Holatni tekshirish: http://localhost:4000/api/health → `"database": { "engine": "mongodb", ... }`.
Eski `db.json` fayli bo'lsa, undagi akkauntlar birinchi ishga tushishda MongoDB'ga avtomatik ko'chiriladi.
- 🌗 Yorug' va qorong'i mavzu, telefon/planshet/kompyuterga moslashgan, klaviatura va ekran o'qigichlar uchun qulay

## Arxitektura

```
Brauzer (React 19)
   │  /api/*
   ▼
Next.js 16 (frontend/) ── rewrites ──►  Express API (backend/)
                                           ├─ JWT auth, rate limit, validatsiya
                                           ├─ Gamifikatsiya dvigateli (XP, level, streak, nishonlar)
                                           ├─ AI repetitor: niyat aniqlash → RAG qidiruv → javob
                                           │                 (ANTHROPIC_API_KEY bo'lsa → Claude)
                                           └─ JSON saqlash (data/db.json)
```

- **Frontend va backend alohida xizmatlar**. Frontend `/api/*` so'rovlarini Next.js rewrites orqali backendga yuboradi, shuning uchun CORS muammosi bo'lmaydi.
- **Test javoblari brauzerga yuborilmaydi**: tekshiruv serverda, XP faqat natija yaxshilanganda beriladi (aldash imkonsiz).
- **AI kalitsiz ham ishlaydi**: mahalliy RAG kurs materiallaridan eng mos darsni topadi. `ANTHROPIC_API_KEY` qo'shilsa, Claude topilgan materiallar asosida javob beradi.

## Ishga tushirish

Talab: **Node.js 22+**

### Eng oson yo'l (Windows)

`start.bat` faylini ikki marta bosing. U kerakli paketlarni o'rnatadi, backend va frontendni birga ishga tushiradi va brauzerni ochadi.

### Bitta buyruq bilan (istalgan terminal, PowerShell ham)

Loyiha papkasida (`xakaton/`):

```bash
npm run dev
```

Bu buyruq paketlar o'rnatilmagan bo'lsa o'rnatadi, so'ng **backend (4000)** va **frontend (3000)** ni birga ishga tushiradi. To'xtatish: `Ctrl + C`.

So'ng **http://localhost:3000** manzilini oching.

### Ular qanday ulangan

Brauzer faqat frontendga (`localhost:3000`) murojaat qiladi. Frontend `/api/...` so'rovlarini `next.config.ts` dagi rewrites orqali backendga (`localhost:4000`) yuboradi. Shuning uchun alohida CORS sozlash shart emas.

> **Eslatma:** Windows PowerShell 5.1 `&&` belgisini tushunmaydi. Shuning uchun barcha buyruqlarni loyiha ildizidan ishga tushiring (`npm run dev`, `npm run reset-db`).

### Demo hisob

| Email | Parol |
| --- | --- |
| `demo@ziyo.uz` | `demo1234` |

Yoki istalgan sahifadagi **"Demo bilan kirish"** tugmasini bosing.

### Muhit o'zgaruvchilari (ixtiyoriy)

`backend/.env.example` faylida namunasi bor:

| O'zgaruvchi | Vazifasi |
| --- | --- |
| `PORT` | Backend porti (standart: 4000) |
| `JWT_SECRET` | Token imzosi (productionda albatta o'zgartiring) |
| `MONGODB_URI` | MongoDB manzili (bo'sh bo'lsa — mahalliy yoki ichki server) |
| `MONGODB_DB` | Baza nomi (standart: `ziyo`) |
| `ANTHROPIC_API_KEY` | Bo'lsa, AI repetitor Claude orqali javob beradi |
| `CORS_ORIGIN` | Ruxsat etilgan frontend manzillari (vergul bilan) |
| `BACKEND_URL` | *(frontend)* backend manzili, standart: `http://localhost:4000` |

Demo ma'lumotlarni boshlang'ich holatga qaytarish: serverlarni to'xtating (`Ctrl + C`), loyiha ildizida `npm run reset-db`, so'ng yana `npm run dev`.

> ⚠️ `reset-db` **barcha** akkauntlarni o'chiradi, siz ro'yxatdan o'tganlarini ham. Undan keyin faqat demo hisob (`demo@ziyo.uz`) qoladi, boshqalar qaytadan ro'yxatdan o'tishi kerak.

## API

| Metod | Manzil | Tavsif |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Ro'yxatdan o'tish |
| `POST` | `/api/auth/login` | Kirish (JWT qaytaradi) |
| `GET` / `PATCH` | `/api/auth/me` | Profil / kunlik maqsadni o'zgartirish |
| `GET` | `/api/courses?category=&level=&q=` | Kurslar ro'yxati (progress bilan) |
| `GET` | `/api/courses/:id` | Kurs tafsilotlari va dastur |
| `POST` | `/api/courses/:id/enroll` | Kursga yozilish |
| `GET` | `/api/courses/:id/lessons/:lessonId` | Dars (test javoblarisiz) |
| `POST` | `/api/courses/:id/lessons/:lessonId/submit` | Testni topshirish → natija, XP, nishonlar |
| `GET` | `/api/dashboard` | Kabinet statistikasi |
| `GET` | `/api/leaderboard?period=week\|all` | Reyting |
| `POST` | `/api/focus/log` | Fokus sessiyasini yozish |
| `POST` | `/api/ai/chat` | AI repetitor |
| `GET` | `/api/practice` | Takrorlash navbati va kunlik topshiriq |
| `POST` | `/api/practice/review` | Takrorlash savoliga javob (Leitner) |
| `POST` | `/api/practice/daily` | Kunlik topshiriqni topshirish (kuniga 1 marta) |
| `GET` | `/api/certificates/mine` | Mening sertifikatlarim |
| `GET` | `/api/certificates/:code` | Sertifikatni ochiq tekshirish |
| `GET` | `/api/search?q=` | Kurs va darslar bo'yicha qidiruv |
| `GET` / `PUT` | `/api/notes/:courseId/:lessonId` | Dars eslatmasi |
| `GET` | `/api/media?type=&courseId=&lessonId=&q=&sort=` | Media ro'yxati |
| `POST` | `/api/media` | Fayl yuklash (multipart, 100 MB gacha) → GridFS |
| `GET` | `/api/media/:id/file` | Faylni oqim bilan berish (Range qo'llanadi) |
| `DELETE` | `/api/media/:id` | O'z materialini o'chirish |
| `GET` | `/api/health` | Server holati |

## Hakamlar uchun 3 daqiqalik demo ssenariysi

1. **Landing** (20 s): muammo → yechim bo'limi, pastda "Ichki tuzilma" arxitekturasi.
2. **"Demo bilan kirish"** (10 s): kabinet ochiladi. Kunlik maqsad halqasi, 7 kunlik streak, haftalik XP diagrammasi, faollik xaritasi va nishonlar.
3. **Davom ettirish → Python: "Ro'yxat va lug'atlar"** (60 s): kod bloki (ranglar, nusxa olish), testga javob berish. Natija: **+140 XP, kurs yakunlandi, yangi nishonlar va konfetti**. Navbar'dagi XP darhol yangilanadi.
4. **"AI dan so'rash"** tugmasi (40 s): repetitor shu dars bo'yicha manba bilan tushuntiradi. **"Menga test ber"** → chat ichida interaktiv savol. **"O'quv reja tuz"** → shaxsiy 7 kunlik reja.
5. **Reyting** (15 s): demo foydalanuvchi haftalik podiumda.
6. **Fokus** (15 s): "1 daq · demo" rejimini ishga tushiring; tugaganda XP yoziladi.
7. Yuqoridagi **🌙/☀️** tugmasi bilan mavzuni almashtiring, telefon ko'rinishini ko'rsating.

## Kelajak rejalari

- Rus va ingliz tillari interfeysi
- O'qituvchi paneli: kurs yaratish va sinf statistikasi
- PostgreSQL va Telegram bot orqali kunlik eslatmalar
- Ovozli savol-javob va talaffuz tekshiruvi (IELTS Speaking)

## Loyiha tuzilmasi

```
xakaton/
├─ backend/
│  ├─ src/
│  │  ├─ data/courses/     # 6 ta kurs, 27 dars, 54 savol (o'zbekcha)
│  │  ├─ middleware/       # auth (JWT), rate limit
│  │  ├─ routes/           # auth, courses, dashboard, leaderboard, focus, ai
│  │  ├─ services/         # gamification.js, tutor.js (RAG)
│  │  ├─ db.js, seed.js, server.js
│  └─ data/db.json         # avtomatik yaratiladi
├─ frontend/
│  ├─ app/                 # sahifalar (App Router)
│  ├─ components/          # UI komponentlar, diagrammalar
│  └─ lib/                 # api, auth, toast, turlar
├─ scripts/dev.mjs         # backend + frontendni birga ishga tushiradi
├─ package.json            # npm run dev / setup / reset-db
└─ start.bat
```

---

Barcha kurs materiallari va foydalanuvchilar namunaviy (demo) ma'lumotlardir.
