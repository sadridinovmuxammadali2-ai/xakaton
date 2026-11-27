"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarCheck, Check, CheckCircle2, Flame, Loader2, RefreshCw, RotateCcw, X, XCircle } from "lucide-react";
import { api, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import type { Badge, PracticeState, User } from "@/lib/types";
import RequireAuth from "@/components/RequireAuth";

const LETTERS = ["A", "B", "C", "D"];
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const WEEKDAYS = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
const BOX_LABEL = ["", "Bugun", "3 kundan keyin", "1 haftadan keyin", "2 haftadan keyin"];

export default function PracticePage() {
  return (
    <RequireAuth>
      <Practice />
    </RequireAuth>
  );
}

function Practice() {
  const { data, error, reload } = useApi<PracticeState>("/practice");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Mashq</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Har kuni 3 ta savol va xato qilgan savollaringizni vaqti-vaqti bilan takrorlash. Shu ikki odat bilimni uzoq muddatli xotiraga o'tkazadi.
        </p>
      </header>

      {error ? (
        <p className="card mt-8 p-8 text-center text-muted">{error}</p>
      ) : !data ? (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="skeleton h-[480px]" />
          <div className="skeleton h-[480px]" />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <Daily key={`${data.daily.date}-${data.daily.done}`} state={data.daily} />
          <Review key={data.review.cards.map((c) => c.key).join("|") || "empty"} state={data.review} onChange={reload} />
        </div>
      )}
    </div>
  );
}

function Option({
  label,
  text,
  state,
  disabled,
  onClick,
}: {
  label: string;
  text: string;
  state: "idle" | "selected" | "right" | "wrong";
  disabled: boolean;
  onClick: () => void;
}) {
  const cls = {
    idle: "border-line hover:border-fg/25 hover:bg-surface-2/60",
    selected: "border-fg bg-surface-2",
    right: "border-emerald-500 bg-emerald-500/10",
    wrong: "border-rose-500 bg-rose-500/10",
  }[state];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${cls} ${disabled ? "cursor-default" : ""}`}
    >
      <span
        className={`grid size-6 shrink-0 place-items-center rounded-md text-[11px] font-bold ${
          state === "right" ? "bg-emerald-500 text-white" : state === "wrong" ? "bg-rose-500 text-white" : state === "selected" ? "bg-fg text-bg" : "bg-surface-2 text-muted"
        }`}
      >
        {label}
      </span>
      <span className="flex-1">{text}</span>
      {state === "right" && <CheckCircle2 className="size-4 text-emerald-500" />}
      {state === "wrong" && <XCircle className="size-4 text-rose-500" />}
    </button>
  );
}

/* ----------------------------- Kunlik topshiriq ----------------------------- */

type DailyResult = { results: { correct: boolean; answer: number; explain: string }[]; correct: number; total: number; xp: number; streak: number; newBadges: Badge[]; user: User };

function Daily({ state }: { state: PracticeState["daily"] }) {
  const { setUser } = useAuth();
  const { toast, unlock, celebrate } = useToast();
  const [answers, setAnswers] = useState<(number | null)[]>(() => state.questions.map(() => null));
  const [result, setResult] = useState<DailyResult | null>(null);
  const [busy, setBusy] = useState(false);

  const ready = answers.every((a) => a !== null);
  const d = new Date(state.date + "T00:00:00");
  const today = `${d.getDate()}-${MONTHS[d.getMonth()]}, ${WEEKDAYS[d.getDay()]}`;

  async function submit() {
    setBusy(true);
    try {
      const r = await api<DailyResult>("/practice/daily", { method: "POST", json: { answers } });
      setResult(r);
      setUser(r.user);
      toast({ icon: <CalendarCheck className="size-4" />, title: `Kunlik topshiriq · +${r.xp} XP`, desc: `${r.correct}/${r.total} to'g'ri · ${r.streak} kunlik seriya` });
      if (r.newBadges.length) unlock(r.newBadges);
      else if (r.correct === r.total) celebrate();
    } catch (e) {
      toast({ icon: <X className="size-4" />, title: "Xatolik", desc: e instanceof Error ? e.message : "" });
    } finally {
      setBusy(false);
    }
  }

  const header = (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{today}</p>
        <h2 className="mt-1 text-xl font-extrabold">Kunlik topshiriq</h2>
        <p className="mt-1 text-sm text-muted">
          Har to'g'ri javob +{state.reward.perCorrect} XP, hammasi to'g'ri bo'lsa yana +{state.reward.perfectBonus} XP.
        </p>
      </div>
      <span className="chip shrink-0 text-orange-600 dark:text-orange-400" title="Kunlik topshiriq seriyasi">
        <Flame className="size-3.5" /> {result?.streak ?? state.streak}
      </span>
    </div>
  );

  if (state.done && !result) {
    const r = state.result!;
    return (
      <section className="card p-6">
        {header}
        <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-10 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-emerald-500 text-white">
            <Check className="size-7" strokeWidth={3} />
          </span>
          <p className="mt-4 text-lg font-extrabold">Bugungi topshiriq bajarildi</p>
          <p className="mt-1 text-sm text-muted">
            {r.correct}/{r.total} to'g'ri · +{r.xp} XP. Yangi savollar ertaga chiqadi.
          </p>
          <Link href="/courses" className="btn btn-ghost mt-6">
            Darslarni davom ettirish <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="card p-6">
      {header}

      <ol className="mt-6 space-y-6">
        {state.questions.map((q, qi) => {
          const r = result?.results[qi];
          return (
            <li key={q.key}>
              <p className="text-xs font-semibold text-muted">
                {qi + 1}/3 · {q.courseTitle}
              </p>
              <p className="mt-1 font-bold leading-6">{q.q}</p>
              <div className="mt-3 grid grid-cols-1 gap-2">
                {q.options.map((opt, oi) => {
                  let s: "idle" | "selected" | "right" | "wrong" = answers[qi] === oi ? "selected" : "idle";
                  if (r && oi === r.answer) s = "right";
                  else if (r && answers[qi] === oi) s = "wrong";
                  return (
                    <Option
                      key={oi}
                      label={LETTERS[oi]}
                      text={opt}
                      state={s}
                      disabled={Boolean(result)}
                      onClick={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                    />
                  );
                })}
              </div>
              {r && <p className="animate-pop mt-2.5 rounded-lg bg-surface-2/70 p-3 text-sm leading-6 text-muted">{r.explain}</p>}
            </li>
          );
        })}
      </ol>

      {result ? (
        <div className="mt-6 flex items-center justify-between rounded-xl bg-surface-2/70 p-4">
          <p className="font-bold">
            {result.correct}/{result.total} to'g'ri <span className="font-medium text-muted">· +{result.xp} XP</span>
          </p>
          <Link href="/courses" className="btn btn-ghost !py-2 text-sm">
            Darslarga <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <button type="button" disabled={!ready || busy} onClick={submit} className="btn mt-6 w-full bg-fg !py-3 text-bg hover:opacity-90">
          {busy && <Loader2 className="size-4 animate-spin" />}
          {ready ? "Javoblarni yuborish" : `Javob bering (${answers.filter((a) => a !== null).length}/3)`}
        </button>
      )}
    </section>
  );
}

/* ----------------------------- Takrorlash ----------------------------- */

type ReviewAnswer = { correct: boolean; answer: number; explain: string; xp: number; mastered: boolean; box: number; nextDue: string | null; newBadges: Badge[]; user: User };

function Review({ state, onChange }: { state: PracticeState["review"]; onChange: () => void }) {
  const { setUser } = useAuth();
  const { unlock } = useToast();
  // Sessiya boshida navbatni qotirib olamiz — javob berilganda ro'yxat sakramasin.
  const [cards] = useState(state.cards);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answer, setAnswer] = useState<ReviewAnswer | null>(null);
  const [stats, setStats] = useState({ right: 0, xp: 0 });
  const [busy, setBusy] = useState(false);

  const card = cards[idx];
  const finished = cards.length > 0 && idx >= cards.length;

  async function choose(oi: number) {
    if (answer || busy) return;
    setPicked(oi);
    setBusy(true);
    try {
      const r = await api<ReviewAnswer>("/practice/review", { method: "POST", json: { key: card.key, answer: oi } });
      setAnswer(r);
      setUser(r.user);
      setStats((s) => ({ right: s.right + (r.correct ? 1 : 0), xp: s.xp + r.xp }));
      if (r.newBadges.length) unlock(r.newBadges);
    } finally {
      setBusy(false);
    }
  }

  function next() {
    setIdx((i) => i + 1);
    setPicked(null);
    setAnswer(null);
  }

  const boxes = (
    <div className="mt-6 grid grid-cols-4 gap-2">
      {state.boxes.map((n, i) => (
        <div key={i} className="rounded-lg border border-line p-2.5 text-center">
          <p className="text-lg font-extrabold tabular-nums">{n}</p>
          <p className="text-[10px] font-semibold leading-tight text-muted">{i + 1}-quti</p>
        </div>
      ))}
    </div>
  );

  return (
    <section className="card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Oraliq takrorlash</p>
          <h2 className="mt-1 text-xl font-extrabold">Xatolar ustida ishlash</h2>
          <p className="mt-1 text-sm text-muted">Testda xato qilgan savollar shu yerga tushadi va 1, 3, 7, 14 kun oralig'ida qayta so'raladi.</p>
        </div>
        <span className="chip shrink-0">
          <RefreshCw className="size-3.5" /> {Math.max(0, cards.length - idx)}
        </span>
      </div>

      {cards.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-10 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-surface-2 text-muted">
            <Check className="size-7" />
          </span>
          <p className="mt-4 text-lg font-extrabold">Bugun takrorlash yo'q</p>
          <p className="mt-1 max-w-xs text-sm text-muted">
            {state.total > 0 ? `Navbatda ${state.total} ta savol bor, ular o'z kunida chiqadi.` : "Darslardagi testlarda xato qilgan savollaringiz shu yerda paydo bo'ladi."}
          </p>
          {state.mastered > 0 && <p className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">{state.mastered} ta savol to'liq o'zlashtirilgan</p>}
        </div>
      ) : finished ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-10 text-center">
          <p className="text-4xl font-extrabold tabular-nums">
            {stats.right}/{cards.length}
          </p>
          <p className="mt-2 font-bold">Takrorlash yakunlandi</p>
          <p className="mt-1 text-sm text-muted">+{stats.xp} XP · to'g'ri javob berilganlar keyingi qutiga o'tdi</p>
          <button type="button" onClick={onChange} className="btn btn-ghost mt-6">
            <RotateCcw className="size-4" /> Yangilash
          </button>
        </div>
      ) : (
        <div className="mt-6">
          <div className="mb-4 h-1 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-fg transition-all" style={{ width: `${(idx / cards.length) * 100}%` }} />
          </div>
          <div className="rounded-xl border border-line p-5">
            <div className="flex items-center justify-between gap-3 text-xs font-semibold text-muted">
              <Link href={`/learn/${card.courseId}/${card.lessonId}`} className="truncate hover:text-fg hover:underline">
                {card.lessonTitle}
              </Link>
              <span className="flex shrink-0 items-center gap-1" title={`${card.box}-quti`}>
                {[1, 2, 3, 4].map((b) => (
                  <span key={b} className={`h-1.5 w-4 rounded-full ${b <= (answer?.box ?? card.box) ? "bg-fg" : "bg-line"}`} />
                ))}
              </span>
            </div>
            <p className="mt-3 font-bold leading-6">{card.q}</p>
            <div className="mt-4 grid grid-cols-1 gap-2">
              {card.options.map((opt, oi) => {
                let s: "idle" | "selected" | "right" | "wrong" = picked === oi ? "selected" : "idle";
                if (answer && oi === answer.answer) s = "right";
                else if (answer && picked === oi) s = "wrong";
                return <Option key={oi} label={LETTERS[oi]} text={opt} state={s} disabled={Boolean(answer) || busy} onClick={() => choose(oi)} />;
              })}
            </div>
            {answer && (
              <div className="animate-pop mt-4 rounded-lg bg-surface-2/70 p-3 text-sm leading-6">
                <p className="font-bold">
                  {answer.mastered
                    ? "O'zlashtirildi — bu savol endi navbatdan chiqdi"
                    : answer.correct
                      ? `To'g'ri · keyingi takrorlash: ${BOX_LABEL[answer.box]}`
                      : "Noto'g'ri · ertaga yana so'raladi"}
                </p>
                <p className="mt-1 text-muted">{answer.explain}</p>
              </div>
            )}
          </div>
          {answer && (
            <button type="button" onClick={next} className="btn mt-4 w-full bg-fg !py-3 text-bg hover:opacity-90">
              {idx + 1 < cards.length ? "Keyingi savol" : "Yakunlash"} <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      )}

      {boxes}
    </section>
  );
}
