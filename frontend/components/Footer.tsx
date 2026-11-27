import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-sm leading-6 text-muted">
            Bilimni odatga aylantiradigan aqlli ta'lim platformasi: AI repetitor, mikro-darslar va o'yin elementlari bilan.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-2.5">
            <span className="font-bold">Platforma</span>
            <Link href="/courses" className="text-muted hover:text-fg">Kurslar</Link>
            <Link href="/tutor" className="text-muted hover:text-fg">AI Repetitor</Link>
            <Link href="/focus" className="text-muted hover:text-fg">Fokus rejimi</Link>
            <Link href="/media" className="text-muted hover:text-fg">Mediateka</Link>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="font-bold">Hamjamiyat</span>
            <Link href="/leaderboard" className="text-muted hover:text-fg">Reyting</Link>
            <Link href="/dashboard" className="text-muted hover:text-fg">Kabinet</Link>
            <Link href="/register" className="text-muted hover:text-fg">Ro'yxatdan o'tish</Link>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="font-bold">Texnologiya</span>
            <span className="text-muted">Next.js · React</span>
            <span className="text-muted">Node.js · Express</span>
            <span className="text-muted">MongoDB · GridFS</span>
            <span className="text-muted">JWT · RAG · Claude</span>
          </div>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} Ziyo · Hackathon loyihasi · Barcha kurs materiallari namunaviy (demo) hisoblanadi.
      </div>
    </footer>
  );
}
