import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Film,
  RefreshCw,
  Bot,
  CalendarCheck,
  Check,
  Database,
  Flame,
  Layers,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import HeroActions from "@/components/HeroActions";
import FeaturedCourses from "@/components/FeaturedCourses";
import ProgressRing from "@/components/ProgressRing";
import Reveal from "@/components/Reveal";

const STATS = [
  { value: "6", label: "kurs" },
  { value: "27", label: "mikro-dars" },
  { value: "54", label: "test savoli" },
  { value: "24/7", label: "AI repetitor" },
];

const PAIN = [
  {
    problem: "Uzun va zerikarli darslar",
    solution: "5–10 daqiqalik mikro-darslar",
    text: "Har dars bitta g'oyani o'rgatadi va darhol testga o'tadi. Kuniga 20 daqiqa ham yetarli.",
    icon: Layers,
  },
  {
    problem: "Savol tug'ilsa — javob yo'q",
    solution: "O'zbek tilidagi AI repetitor",
    text: "Dars materiallariga tayanib tushuntiradi, mini-test beradi va o'quv reja tuzadi.",
    icon: Bot,
  },
  {
    problem: "Motivatsiya tez so'nadi",
    solution: "XP, streak va reyting",
    text: "Har qadam mukofotlanadi: daraja, nishonlar, ketma-ket kunlar va do'stlar bilan raqobat.",
    icon: Flame,
  },
];

const FEATURES = [
  { icon: Bot, title: "AI repetitor (RAG)", text: "Javoblar kurs materiallari ichidan qidirib topiladi va manba dars havolasi bilan beriladi.", tone: "from-violet-500 to-fuchsia-500" },
  { icon: Zap, title: "XP va darajalar", text: "To'g'ri javob, dars va kurs yakuni uchun XP. Darajangiz oshgani sari yangi unvon olasiz.", tone: "from-indigo-500 to-sky-500" },
  { icon: Flame, title: "Streak va faollik xaritasi", text: "Ketma-ket kunlar va 17 haftalik faollik xaritasi odatni ko'zga ko'rsatadi.", tone: "from-orange-500 to-rose-500" },
  { icon: Timer, title: "Fokus rejimi", text: "Pomodoro taymer: diqqat bilan o'qigan har daqiqangiz uchun XP beriladi.", tone: "from-emerald-500 to-teal-500" },
  { icon: CalendarCheck, title: "Shaxsiy o'quv reja", text: "Kunlik maqsadingizga qarab qolgan darslardan 7 kunlik reja tuziladi.", tone: "from-sky-500 to-cyan-500" },
  { icon: Trophy, title: "Reyting va nishonlar", text: "Haftalik va umumiy reyting, 8 xil nishon — o'qishni musobaqaga aylantiradi.", tone: "from-amber-400 to-orange-500" },
  { icon: Film, title: "Mediateka", text: "Video darslar, ko'rgazmali sxemalar, audio va PDF konspektlar. O'zingiz ham yuklab, darsga biriktira olasiz.", tone: "from-rose-500 to-pink-500" },
  { icon: RefreshCw, title: "Xatolar ustida ishlash", text: "Xato qilingan savollar 1, 3, 7, 14 kun oralig'ida qayta so'raladi — bilim uzoq muddat esda qoladi.", tone: "from-violet-500 to-indigo-500" },
  { icon: Award, title: "Sertifikatlar", text: "Kurs tugagach noyob raqamli sertifikat: PDF qilib yuklab olish va havola orqali tekshirish mumkin.", tone: "from-teal-500 to-cyan-500" },
];

const STEPS = [
  { n: "01", title: "Kursni tanlang", text: "Dasturlash, AI, til, moliya yoki xavfsizlik — darajangizga mos kursni oching." },
  { n: "02", title: "Dars + test", text: "Qisqa dars o'qing, darhol test topshiring va izohlar bilan xatolaringizni tushuning." },
  { n: "03", title: "XP oling, o'sing", text: "Daraja ko'taring, nishon yuting va reytingda yuqoriga chiqing." },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="animate-blob pointer-events-none absolute -left-24 top-10 size-[420px] rounded-full bg-indigo-500/25 blur-[110px]" />
        <div className="animate-blob pointer-events-none absolute right-[-120px] top-40 size-[460px] rounded-full bg-fuchsia-500/20 blur-[120px] [animation-delay:-6s]" />
        <div className="animate-blob pointer-events-none absolute bottom-[-120px] left-1/3 size-[380px] rounded-full bg-cyan-400/20 blur-[110px] [animation-delay:-10s]" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-20">
          <div className="animate-fade-up">
            <span className="chip glass !border-indigo-500/20 text-indigo-600 dark:text-indigo-300">
              <Sparkles className="size-3.5" /> Yangi avlod ta'lim platformasi
            </span>
            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              Bilimni <span className="gradient-text">odatga</span> aylantiring,
              <br className="hidden sm:block" /> natijani <span className="gradient-text">o'yin</span> kabi ko'ring
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Ziyo — o'zbek tilidagi mikro-darslar, shaxsiy AI repetitor va XP, streak, reyting kabi o'yin elementlarini
              birlashtirgan platforma. Kuniga atigi 10–20 daqiqa yetarli.
            </p>

            <HeroActions className="mt-9 flex flex-wrap gap-3" />

            <dl className="mt-12 grid max-w-lg grid-cols-4 gap-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-3xl font-extrabold tracking-tight">{s.value}</dd>
                  <p className="text-xs font-semibold text-muted">{s.label}</p>
                </div>
              ))}
            </dl>
          </div>

          {/* Mahsulot ko'rinishi */}
          <div className="animate-fade-up relative mx-auto w-full max-w-[520px] [animation-delay:150ms] sm:h-[600px]" aria-hidden>
            <div className="card glass w-full p-6 shadow-2xl sm:absolute sm:left-0 sm:top-40 sm:w-[78%]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">Bugungi maqsad</p>
                  <p className="mt-1 text-2xl font-extrabold">14 / 20 daq</p>
                  <span className="chip mt-3 text-orange-600 dark:text-orange-300">
                    <Flame className="size-3.5" /> 7 kunlik streak
                  </span>
                </div>
                <ProgressRing value={0.7} size={104} stroke={10} color="#8b5cf6">
                  <span className="text-xl font-extrabold">70%</span>
                </ProgressRing>
              </div>
              <div className="mt-6 space-y-3">
                {[
                  { e: "🐍", t: "Python: Funksiyalar", p: 60, c: "bg-indigo-500" },
                  { e: "🤖", t: "Sun'iy intellekt asoslari", p: 20, c: "bg-violet-500" },
                ].map((c) => (
                  <div key={c.t} className="flex items-center gap-3 rounded-xl bg-surface-2/80 p-3">
                    <span className="text-2xl">{c.e}</span>
                    <div className="flex-1">
                      <p className="text-sm font-bold">{c.t}</p>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                        <div className={`h-full rounded-full ${c.c}`} style={{ width: `${c.p}%` }} />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-muted">{c.p}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card animate-float glass absolute right-0 top-0 z-10 hidden w-[64%] p-4 shadow-2xl sm:block">
              <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-linear-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-sm font-semibold text-white">
                Funksiya nima?
              </div>
              <div className="mt-2.5 flex gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-violet-500/15 text-sm">🤖</span>
                <p className="rounded-2xl rounded-tl-md bg-surface-2 px-3.5 py-2 text-[13px] leading-5">
                  <strong>Funksiya</strong> — nomlangan va qayta ishlatiladigan kod bloki. U natijani <code className="font-mono">return</code> orqali
                  qaytaradi…
                </p>
              </div>
            </div>

            <div className="card animate-float-slow glass absolute bottom-6 left-2 hidden items-center gap-3 px-4 py-3 shadow-2xl [animation-delay:-3s] sm:flex">
              <span className="grid size-11 place-items-center rounded-xl bg-emerald-500/15 text-2xl">🎉</span>
              <div>
                <p className="text-sm font-extrabold">+40 XP</p>
                <p className="text-xs text-muted">Dars yakunlandi</p>
              </div>
            </div>

            <div className="card animate-float glass absolute bottom-0 right-0 hidden w-[56%] p-4 shadow-2xl [animation-delay:-1.5s] sm:block">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                <Trophy className="size-3.5 text-amber-500" /> Haftalik reyting
              </p>
              {[
                ["🥇", "Madina Y.", "442"],
                ["🥈", "Dilnoza E.", "410"],
                ["🥉", "Siz", "335"],
              ].map(([m, n, x]) => (
                <div key={n} className="flex items-center justify-between py-1 text-sm">
                  <span className="font-semibold">
                    {m} {n}
                  </span>
                  <span className="font-extrabold text-indigo-600 dark:text-indigo-300">{x}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MUAMMO -> YECHIM */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-500">Muammo va yechim</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Nega ko'pchilik o'qishni yarim yo'lda tashlab ketadi?</h2>
          <p className="mt-4 text-muted">Biz uch asosiy to'siqni aniqladik va har biriga aniq yechim yaratdik.</p>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PAIN.map((p, i) => (
            <Reveal key={p.problem} delay={i * 120}>
              <div className="card h-full p-7">
                <span className="grid size-12 place-items-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                  <p.icon className="size-6" />
                </span>
                <p className="mt-5 text-sm font-semibold text-rose-500 line-through decoration-2">{p.problem}</p>
                <h3 className="mt-1 text-xl font-extrabold tracking-tight">{p.solution}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{p.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* IMKONIYATLAR */}
      <section className="relative py-16">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-line to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-500">Imkoniyatlar</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">O'qish uchun kerak bo'lgan hamma narsa — bir joyda</h2>
          </Reveal>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 100}>
                <div className="card group h-full p-6 transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
                  <span className={`grid size-12 place-items-center rounded-2xl bg-linear-to-br ${f.tone} text-white shadow-lg transition group-hover:scale-110 group-hover:-rotate-6`}>
                    <f.icon className="size-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold tracking-tight">{f.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* QANDAY ISHLAYDI */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-500">Qanday ishlaydi</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Uch qadamda boshlang</h2>
        </Reveal>
        <div className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-9 hidden h-px bg-linear-to-r from-indigo-500/0 via-indigo-500/40 to-indigo-500/0 md:block" />
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 120}>
              <div className="relative text-center">
                <span className="mx-auto grid size-[72px] place-items-center rounded-3xl bg-linear-to-br from-indigo-600 to-violet-600 text-xl font-extrabold text-white shadow-xl shadow-indigo-600/30">
                  {s.n}
                </span>
                <h3 className="mt-5 text-xl font-extrabold">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-muted">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* KURSLAR */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-500">Kurslar</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Mashhur yo'nalishlar</h2>
          </div>
          <Link href="/courses" className="btn btn-ghost">
            Barcha kurslar <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <div className="mt-10">
          <FeaturedCourses />
        </div>
      </section>

      {/* TEXNOLOGIYA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-500">Ichki tuzilma</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Chiroyli ko'rinish ortida — puxta muhandislik</h2>
          <p className="mt-4 text-muted">Frontend va backend alohida xizmatlar sifatida qurilgan va REST API orqali bog'langan.</p>
        </Reveal>

        <Reveal className="mt-12">
          <div className="card overflow-hidden p-6 sm:p-8">
            <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
              {[
                { icon: Layers, t: "Brauzer", s: "React 19 · Tailwind 4", c: "text-sky-500" },
                { icon: Sparkles, t: "Next.js 16", s: "App Router · /api proksi", c: "text-indigo-500" },
                { icon: Server, t: "Express API", s: "JWT · rate limit · validatsiya", c: "text-violet-500" },
                { icon: Database, t: "MongoDB", s: "Foydalanuvchilar · GridFS media", c: "text-emerald-500" },
              ].map((n, i, arr) => (
                <div key={n.t} className="flex flex-1 items-center gap-3 lg:contents">
                  <div className="flex-1 rounded-2xl border border-line bg-surface-2/60 p-4 text-center">
                    <n.icon className={`mx-auto size-7 ${n.c}`} />
                    <p className="mt-2 font-extrabold">{n.t}</p>
                    <p className="text-xs text-muted">{n.s}</p>
                  </div>
                  {i < arr.length - 1 && <ArrowRight className="hidden size-5 shrink-0 text-muted lg:block" />}
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-center gap-3 rounded-2xl border border-dashed border-violet-500/40 bg-violet-500/5 p-4 text-center text-sm">
              <Bot className="size-5 shrink-0 text-violet-500" />
              <span>
                <strong className="font-extrabold">AI modul:</strong> savol → niyat aniqlash → dars materiallaridan qidiruv (RAG) → javob. Claude kaliti
                qo'shilsa, javob yanada boy bo'ladi; kalitsiz ham ishlaydi.
              </span>
            </div>
          </div>
        </Reveal>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Xavfsizlik",
              items: ["bcrypt bilan parol xeshlash", "JWT autentifikatsiya (7 kun)", "So'rovlar limiti (brute-force himoyasi)", "Test javoblari serverda tekshiriladi"],
            },
            {
              icon: Target,
              title: "Foydalanuvchi tajribasi",
              items: ["Yorug' va qorong'i mavzu", "Telefon, planshet, kompyuter", "Klaviatura va ekran o'qigich qo'llovi", "Skeleton yuklanish holatlari"],
            },
            {
              icon: BarChart3,
              title: "Gamifikatsiya dvigateli",
              items: ["XP, daraja va unvonlar", "Streak va 17 haftalik xarita", "8 ta nishon (avtomatik beriladi)", "Haftalik va umumiy reyting"],
            },
          ].map((b, i) => (
            <Reveal key={b.title} delay={i * 100}>
              <div className="card h-full p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                    <b.icon className="size-5" />
                  </span>
                  <h3 className="font-extrabold">{b.title}</h3>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {b.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5 text-sm text-muted">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" strokeWidth={3} />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-16 text-center text-white shadow-2xl shadow-indigo-600/30 sm:px-12">
            <div className="absolute -left-10 -top-10 size-56 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-16 right-0 size-72 rounded-full bg-cyan-300/20 blur-3xl" />
            <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl">Birinchi darsni hoziroq boshlang</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-white/80">Ro'yxatdan o'tish bepul. Yoki demo hisob bilan bir bosishda ichkariga kiring.</p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register" className="btn bg-white !px-7 !py-3.5 text-base text-indigo-700 shadow-xl hover:bg-white/90">
                Bepul ro'yxatdan o'tish <ArrowRight className="size-4" />
              </Link>
              <Link href="/courses" className="btn !px-7 !py-3.5 text-base text-white ring-1 ring-white/40 hover:bg-white/10">
                Kurslarni ko'rish
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
