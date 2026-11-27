"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, NotebookPen } from "lucide-react";
import { api } from "@/lib/api";

type Status = "loading" | "idle" | "saving" | "saved" | "error";

/** Dars bo'yicha shaxsiy eslatma. Yozish to'xtagach avtomatik saqlanadi. */
export default function LessonNotes({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("loading");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const path = `/notes/${courseId}/${lessonId}`;

  useEffect(() => {
    let cancelled = false;
    api<{ text: string }>(path)
      .then((r) => {
        if (cancelled) return;
        setText(r.text);
        setStatus("idle");
      })
      .catch(() => !cancelled && setStatus("idle"));
    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [path]);

  function onChange(value: string) {
    setText(value);
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      api(path, { method: "PUT", json: { text: value } })
        .then(() => setStatus("saved"))
        .catch(() => setStatus("error"));
    }, 700);
  }

  return (
    <section id="notes" className="card mt-6 scroll-mt-24 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-extrabold">
          <NotebookPen className="size-4 text-muted" /> Eslatmalarim
        </h2>
        <span className="flex items-center gap-1.5 text-xs text-muted" aria-live="polite">
          {status === "saving" && (
            <>
              <Loader2 className="size-3 animate-spin" /> Saqlanmoqda
            </>
          )}
          {status === "saved" && (
            <>
              <Check className="size-3 text-emerald-500" /> Saqlandi
            </>
          )}
          {status === "error" && <span className="text-rose-500">Saqlab bo'lmadi</span>}
        </span>
      </div>
      <textarea
        value={text}
        disabled={status === "loading"}
        onChange={(e) => onChange(e.target.value)}
        maxLength={5000}
        rows={4}
        placeholder="Muhim fikrlar, formulalar yoki savollaringizni yozib qo'ying — faqat siz ko'rasiz."
        className="input mt-3 resize-y leading-6"
        aria-label="Dars bo'yicha eslatma"
      />
      <p className="mt-1.5 text-right text-[11px] text-muted">{text.length}/5000</p>
    </section>
  );
}
