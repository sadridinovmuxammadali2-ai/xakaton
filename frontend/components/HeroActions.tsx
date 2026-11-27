"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Loader2, Play } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function HeroActions({ className = "" }: { className?: string }) {
  const { user, login } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function demo() {
    setBusy(true);
    setError("");
    try {
      await login("demo@ziyo.uz", "demo1234");
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik");
      setBusy(false);
    }
  }

  if (user) {
    return (
      <div className={className}>
        <Link href="/dashboard" className="btn btn-primary !px-6 !py-3.5 text-base">
          Kabinetga o'tish <ArrowRight className="size-4" />
        </Link>
        <Link href="/courses" className="btn btn-ghost !px-6 !py-3.5 text-base">
          Kurslarni ko'rish
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className={className}>
        <Link href="/register" className="btn btn-primary !px-6 !py-3.5 text-base">
          Bepul boshlash <ArrowRight className="size-4" />
        </Link>
        <button type="button" onClick={demo} disabled={busy} className="btn btn-ghost !px-6 !py-3.5 text-base">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4 fill-current" />}
          Demo bilan kirish
        </button>
      </div>
      {error && <p className="mt-3 text-sm font-semibold text-rose-500">{error}</p>}
    </div>
  );
}
