"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Bot, Eye, EyeOff, Flame, Loader2, Play, Trophy } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { LogoMark } from "./Logo";

type Mode = "login" | "register";

export default function AuthForm({ mode }: { mode: Mode }) {
  const { user, login, register } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("next") || "/dashboard";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/dashboard";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<"form" | "demo" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace(next);
  }, [user, router, next]);

  async function run(kind: "form" | "demo", fn: () => Promise<void>) {
    setBusy(kind);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik yuz berdi");
      setBusy(null);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    run("form", () => (mode === "login" ? login(email, password) : register(name, email, password)));
  }

  const isLogin = mode === "login";

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-10 text-white lg:block">
        <div className="absolute -right-16 -top-16 size-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 -left-10 size-72 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="relative">
          <LogoMark size={48} />
          <h2 className="mt-8 text-4xl font-extrabold leading-tight tracking-tight">
            {isLogin ? "Qaytganingizdan xursandmiz!" : "Bilim sari sayohatingiz shu yerdan boshlanadi"}
          </h2>
          <p className="mt-4 max-w-md text-white/80">
            {isLogin ? "Streak'ingizni uzmang — bugungi darsingiz sizni kutmoqda." : "Bir daqiqada ro'yxatdan o'ting va birinchi darsingizni boshlang."}
          </p>
          <ul className="mt-10 space-y-4">
            {[
              { icon: Bot, t: "O'zbek tilidagi AI repetitor" },
              { icon: Flame, t: "Streak va kunlik maqsadlar" },
              { icon: Trophy, t: "XP, nishonlar va reyting" },
            ].map((f) => (
              <li key={f.t} className="flex items-center gap-3 font-semibold">
                <span className="grid size-10 place-items-center rounded-xl bg-white/15 backdrop-blur">
                  <f.icon className="size-5" />
                </span>
                {f.t}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="flex items-center">
        <div className="card w-full p-7 sm:p-10">
          <h1 className="text-3xl font-extrabold tracking-tight">{isLogin ? "Tizimga kirish" : "Ro'yxatdan o'tish"}</h1>
          <p className="mt-2 text-sm text-muted">
            {isLogin ? "Akkauntingiz yo'qmi? " : "Akkauntingiz bormi? "}
            <Link
              href={`${isLogin ? "/register" : "/login"}${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="font-bold text-indigo-600 hover:underline dark:text-indigo-300"
            >
              {isLogin ? "Ro'yxatdan o'ting" : "Kirish"}
            </Link>
          </p>

          <button
            type="button"
            onClick={() => run("demo", () => login("demo@ziyo.uz", "demo1234"))}
            disabled={busy !== null}
            className="btn mt-7 w-full border border-indigo-500/30 bg-indigo-500/10 !py-3 text-indigo-700 hover:bg-indigo-500/15 dark:text-indigo-200"
          >
            {busy === "demo" ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4 fill-current" />}
            Demo hisob bilan kirish
          </button>

          <div className="my-6 flex items-center gap-3 text-xs font-semibold text-muted">
            <span className="h-px flex-1 bg-line" /> yoki email orqali <span className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {!isLogin && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold">Ismingiz</span>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Masalan: Aziza Karimova" autoComplete="name" required minLength={2} />
              </label>
            )}
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Email</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="siz@misol.uz" autoComplete="email" required />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Parol</span>
              <div className="relative">
                <input
                  className="input pr-11"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isLogin ? "Parolingiz" : "Kamida 6 belgi"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-fg"
                  aria-label={show ? "Parolni yashirish" : "Parolni ko'rsatish"}
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </label>

            {error && (
              <p role="alert" className="animate-pop rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-300">
                {error}
              </p>
            )}

            <button type="submit" disabled={busy !== null} className="btn btn-primary w-full !py-3">
              {busy === "form" && <Loader2 className="size-4 animate-spin" />}
              {isLogin ? "Kirish" : "Akkaunt yaratish"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
