"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Flame, LogOut, Menu, Search, X, Zap } from "lucide-react";
import Logo from "./Logo";
import { openSearch } from "./CommandPalette";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "@/lib/auth";

const LINKS = [
  { href: "/courses", label: "Kurslar" },
  { href: "/practice", label: "Mashq", auth: true },
  { href: "/media", label: "Media" },
  { href: "/tutor", label: "AI Repetitor" },
  { href: "/leaderboard", label: "Reyting" },
  { href: "/focus", label: "Fokus" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = user ? [{ href: "/dashboard", label: "Kabinet" }, ...LINKS] : LINKS.filter((l) => !l.auth);
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");

  function onLogout() {
    logout();
    setOpen(false);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Asosiy">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                active(l.href) ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300" : "text-muted hover:text-fg"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={openSearch}
            className="hidden h-10 items-center gap-2 rounded-xl border border-line bg-surface pl-3 pr-2 text-sm text-muted transition hover:text-fg xl:flex"
            aria-label="Qidiruv (Ctrl + K)"
          >
            <Search className="size-4" />
            <span className="w-28 text-left">Qidiruv…</span>
            <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold">Ctrl K</kbd>
          </button>
          <button type="button" onClick={openSearch} className="btn btn-ghost size-10 !p-0 xl:hidden" aria-label="Qidiruv">
            <Search className="size-[18px]" />
          </button>
          {user && (
            <div className="hidden items-center gap-2 sm:flex lg:hidden xl:flex">
              <span className="chip text-orange-600 dark:text-orange-300" title="Ketma-ket kunlar">
                <Flame className="size-3.5" /> {user.streak}
              </span>
              <span className="chip text-indigo-600 dark:text-indigo-300" title={`${user.level}-daraja: ${user.title}`}>
                <Zap className="size-3.5" /> {user.xp} XP
              </span>
            </div>
          )}

          <ThemeToggle />

          {!loading && !user && (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn btn-ghost">
                Kirish
              </Link>
              <Link href="/register" className="btn btn-primary">
                Bepul boshlash
              </Link>
            </div>
          )}

          {user && (
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href="/profile"
                className="grid size-10 place-items-center rounded-xl text-sm font-extrabold text-white"
                style={{ background: user.avatar }}
                title={`${user.name} · Profil`}
                aria-label="Profil"
              >
                {user.name.charAt(0).toUpperCase()}
              </Link>
              <button type="button" onClick={onLogout} className="btn btn-ghost size-10 !p-0" aria-label="Chiqish" title="Chiqish">
                <LogOut className="size-[18px]" />
              </button>
            </div>
          )}

          <button
            type="button"
            className="btn btn-ghost size-10 !p-0 lg:hidden"
            aria-label="Menyu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="animate-pop border-t border-line bg-bg px-4 pb-4 pt-2 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobil">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-3 py-3 text-sm font-semibold ${
                  active(l.href) ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300" : "text-fg"
                }`}
              >
                {l.label}
              </Link>
            ))}
            {user && (
              <Link
                href="/profile"
                onClick={() => setOpen(false)}
                className={`rounded-xl px-3 py-3 text-sm font-semibold ${active("/profile") ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300" : "text-fg"}`}
              >
                Profil
              </Link>
            )}
          </nav>
          <div className="mt-3 flex gap-2">
            {user ? (
              <button type="button" onClick={onLogout} className="btn btn-ghost flex-1">
                <LogOut className="size-4" /> Chiqish
              </button>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="btn btn-ghost flex-1">
                  Kirish
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="btn btn-primary flex-1">
                  Boshlash
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
