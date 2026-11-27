"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, Copy, Download, ShieldCheck } from "lucide-react";
import { useApi } from "@/lib/api";
import type { Certificate } from "@/lib/types";
import { LogoMark } from "@/components/Logo";

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const fmt = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS[d.getMonth()]} ${d.getFullYear()}-yil`;
};

export default function CertificatePage() {
  const { code } = useParams<{ code: string }>();
  const { data, error } = useApi<{ certificate: Certificate }>(`/certificates/${encodeURIComponent(code)}`);
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-5xl font-extrabold text-muted">?</p>
        <h1 className="mt-4 text-2xl font-extrabold">Sertifikat topilmadi</h1>
        <p className="mt-2 text-sm text-muted">
          <span className="font-mono">{code}</span> raqamli sertifikat mavjud emas. Kodni tekshirib qayta urinib ko'ring.
        </p>
        <Link href="/" className="btn btn-ghost mt-6">
          <ArrowLeft className="size-4" /> Bosh sahifa
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="skeleton aspect-[1.414] w-full" />
      </div>
    );
  }

  const c = data.certificate;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="size-4" /> Haqiqiy sertifikat · Ziyo tomonidan tasdiqlangan
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <button type="button" onClick={copyLink} className="btn btn-ghost">
            {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
            {copied ? "Nusxalandi" : "Havola"}
          </button>
          <button type="button" onClick={() => window.print()} className="btn bg-fg text-bg hover:opacity-90">
            <Download className="size-4" /> PDF yuklab olish
          </button>
        </div>
      </div>

      {/* Sertifikat har doim oq qog'oz ko'rinishida (mavzudan qat'i nazar). Telefonda balandlik kontentga qarab o'sadi. */}
      <article className="print-area relative w-full overflow-hidden rounded-lg bg-white text-slate-900 shadow-2xl sm:aspect-[1.414]">
        <div className="absolute inset-3 rounded border border-slate-300 sm:inset-5" />
        <div className="absolute inset-4 rounded border border-slate-200 sm:inset-7" />
        <div className="absolute inset-x-0 top-0 h-1.5 bg-slate-900" />

        <div className="relative flex h-full flex-col px-8 py-10 sm:px-[7%] sm:py-[6%]">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <LogoMark size={30} />
              <span className="text-lg font-extrabold tracking-tight">Ziyo</span>
            </div>
            <div className="text-right text-[10px] leading-4 text-slate-500 sm:text-xs">
              <p>Sertifikat raqami</p>
              <p className="font-mono font-bold text-slate-900">{c.code}</p>
            </div>
          </div>

          <div className="my-10 flex flex-1 flex-col items-center justify-center text-center sm:my-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-500 sm:text-sm sm:tracking-[0.35em]">Kursni tamomlaganlik sertifikati</p>
            <p className="mt-[3%] text-xs text-slate-500 sm:text-base">Ushbu sertifikat bilan taqdirlanadi</p>
            <h1 className="mt-[1.5%] font-serif text-3xl font-semibold tracking-tight sm:text-6xl">{c.name}</h1>
            <div className="mt-[2%] h-px w-2/5 bg-slate-300" />
            <p className="mt-[2.5%] max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-base">
              <span className="font-bold text-slate-900">&laquo;{c.courseTitle}&raquo;</span> kursini muvaffaqiyatli tamomlagani va barcha
              nazorat testlarini topshirgani uchun.
            </p>
          </div>

          <div className="grid grid-cols-2 items-end gap-x-4 gap-y-6 text-xs sm:grid-cols-3 sm:text-sm">
            <div>
              <p className="text-slate-500">Berilgan sana</p>
              <p className="font-bold">{fmt(c.issuedAt)}</p>
            </div>
            <div className="text-right sm:text-center">
              <p className="text-slate-500">Natija</p>
              <p className="font-bold">
                {c.score}% · {c.lessons} dars · {c.hours} soat
              </p>
            </div>
            <div className="col-span-2 text-center sm:col-span-1 sm:text-right">
              <p className="mx-auto mb-1 w-3/4 border-b border-slate-400 font-serif text-base italic text-slate-700 sm:ml-auto sm:mr-0 sm:text-lg">{c.instructor.name}</p>
              <p className="text-slate-500">{c.instructor.role}</p>
            </div>
          </div>
        </div>
      </article>

      <p className="no-print mt-4 text-center text-xs text-muted">
        Haqiqiyligini tekshirish: <span className="font-mono">ziyo.uz/certificate/{c.code}</span> · Kurs:{" "}
        <Link href={`/courses/${c.courseId}`} className="underline hover:text-fg">
          {c.courseTitle}
        </Link>
      </p>
    </div>
  );
}
