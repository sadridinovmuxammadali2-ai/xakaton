"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, RotateCcw, XCircle } from "lucide-react";
import type { SubmitResult } from "@/lib/types";

type Props = {
  questions: { q: string; options: string[] }[];
  result: SubmitResult | null;
  submitting: boolean;
  onSubmit: (answers: number[]) => void;
  onRetry: () => void;
};

const LETTERS = ["A", "B", "C", "D", "E"];

export default function Quiz({ questions, result, submitting, onSubmit, onRetry }: Props) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const locked = result !== null;
  const ready = answers.every((a) => a !== null);

  function pick(qi: number, oi: number) {
    if (locked) return;
    setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)));
  }

  function retry() {
    setAnswers(questions.map(() => null));
    onRetry();
  }

  return (
    <div className="space-y-6">
      {questions.map((q, qi) => {
        const r = result?.results[qi];
        return (
          <fieldset key={qi} className="card p-5 sm:p-6">
            <legend className="sr-only">Savol {qi + 1}</legend>
            <div className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-indigo-500/10 text-sm font-extrabold text-indigo-600 dark:text-indigo-300">
                {qi + 1}
              </span>
              <p className="pt-0.5 font-bold leading-7">{q.q}</p>
            </div>

            <div className="mt-4 grid gap-2.5">
              {q.options.map((opt, oi) => {
                const selected = answers[qi] === oi;
                const isRight = r && oi === r.answer;
                const isWrongPick = r && selected && !r.correct;
                let cls = "border-line hover:border-indigo-400/60 hover:bg-indigo-500/5";
                if (selected && !r) cls = "border-indigo-500 bg-indigo-500/10 ring-4 ring-indigo-500/10";
                if (isRight) cls = "border-emerald-500 bg-emerald-500/10";
                if (isWrongPick) cls = "border-rose-500 bg-rose-500/10";
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={locked}
                    onClick={() => pick(qi, oi)}
                    aria-pressed={selected}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition duration-200 ${cls} ${
                      locked ? "cursor-default" : "cursor-pointer active:scale-[0.99]"
                    }`}
                  >
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-md text-xs font-extrabold ${
                        isRight
                          ? "bg-emerald-500 text-white"
                          : isWrongPick
                            ? "bg-rose-500 text-white"
                            : selected
                              ? "bg-indigo-500 text-white"
                              : "bg-surface-2 text-muted"
                      }`}
                    >
                      {LETTERS[oi]}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {isRight && <CheckCircle2 className="size-5 text-emerald-500" />}
                    {isWrongPick && <XCircle className="size-5 text-rose-500" />}
                  </button>
                );
              })}
            </div>

            {r && (
              <p
                className={`animate-pop mt-4 rounded-xl p-3.5 text-sm leading-6 ${
                  r.correct ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-200" : "bg-rose-500/10 text-rose-800 dark:text-rose-200"
                }`}
              >
                <strong className="font-extrabold">{r.correct ? "To'g'ri! " : "Noto'g'ri. "}</strong>
                {r.explain}
              </p>
            )}
          </fieldset>
        );
      })}

      {!locked ? (
        <button
          type="button"
          disabled={!ready || submitting}
          onClick={() => onSubmit(answers as number[])}
          className="btn btn-primary w-full !py-3.5 text-base"
        >
          {submitting ? <Loader2 className="size-5 animate-spin" /> : null}
          {ready ? "Javoblarni tekshirish" : `Barcha savollarga javob bering (${answers.filter((a) => a !== null).length}/${questions.length})`}
        </button>
      ) : (
        <button type="button" onClick={retry} className="btn btn-ghost w-full">
          <RotateCcw className="size-4" /> Testni qayta topshirish
        </button>
      )}
    </div>
  );
}
