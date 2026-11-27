"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, Bot, CheckCircle2, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { api, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { TutorMessage, TutorQuiz } from "@/lib/types";
import RequireAuth from "@/components/RequireAuth";
import RichText from "@/components/RichText";

const STARTERS = [
  { icon: "🐍", text: "Python'da funksiya nima?" },
  { icon: "🛡️", text: "Fishing xabarini qanday aniqlayman?" },
  { icon: "📅", text: "Menga o'quv reja tuz" },
  { icon: "🎯", text: "Menga test ber" },
];

export default function TutorPage() {
  return (
    <RequireAuth>
      <Suspense>
        <Tutor />
      </Suspense>
    </RequireAuth>
  );
}

let idSeq = 0;
const newId = () => `m${Date.now()}-${idSeq++}`;

function Tutor() {
  const { user } = useAuth();
  const params = useSearchParams();
  const status = useApi<{ provider: "claude" | "local" }>("/ai/status");
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const autoSent = useRef(false);

  async function send(text: string) {
    const content = text.trim();
    if (!content || thinking) return;
    const userMsg: TutorMessage = { id: newId(), role: "user", content };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setThinking(true);
    try {
      const r = await api<Omit<TutorMessage, "id" | "role" | "content"> & { reply: string }>("/ai/chat", {
        method: "POST",
        json: { messages: history.map((m) => ({ role: m.role, content: m.content })) },
      });
      setMessages((list) => [
        ...list,
        { id: newId(), role: "assistant", content: r.reply, sources: r.sources, quiz: r.quiz, suggestions: r.suggestions, provider: r.provider },
      ]);
    } catch (e) {
      setMessages((list) => [
        ...list,
        { id: newId(), role: "assistant", content: `⚠️ ${e instanceof Error ? e.message : "Xatolik yuz berdi"}` },
      ]);
    } finally {
      setThinking(false);
    }
  }

  // Dars sahifasidan ?q= bilan kelinganda savolni avtomatik yuborish.
  useEffect(() => {
    const q = params.get("q");
    if (q && !autoSent.current) {
      autoSent.current = true;
      send(`${q} mavzusini tushuntirib ber`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const last = messages[messages.length - 1];
  const chips = last?.role === "assistant" ? last.suggestions ?? [] : [];

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-4xl flex-col px-4 sm:px-6">
      <header className="flex items-center gap-3 border-b border-line py-4">
        <span className="relative grid size-11 place-items-center rounded-2xl bg-linear-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30">
          <Bot className="size-6" />
          <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-bg bg-emerald-500" />
        </span>
        <div className="flex-1">
          <h1 className="font-extrabold">Ziyo AI repetitor</h1>
          <p className="text-xs text-muted">Dars materiallari asosida javob beradi · o'zbek tilida</p>
        </div>
        {status.data && (
          <span className="chip hidden sm:inline-flex" title="AI rejimi">
            <Sparkles className="size-3.5 text-violet-500" /> {status.data.provider === "claude" ? "Claude + RAG" : "RAG rejimi"}
          </span>
        )}
        {messages.length > 0 && (
          <button type="button" onClick={() => setMessages([])} className="btn btn-ghost size-10 !p-0" aria-label="Yangi suhbat" title="Yangi suhbat">
            <RotateCcw className="size-4" />
          </button>
        )}
      </header>

      <div ref={listRef} className="flex-1 overflow-x-hidden overflow-y-auto py-6" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center text-center">
            <div className="animate-float grid size-20 place-items-center rounded-3xl bg-linear-to-br from-violet-500 to-fuchsia-500 text-4xl shadow-2xl shadow-violet-500/40">
              🤖
            </div>
            <h2 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Salom, {user?.name.split(" ")[0]}! Nimani o'rganamiz?
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted">Mavzuni tushuntiraman, mini-test beraman yoki shaxsiy o'quv reja tuzaman.</p>
            <div className="mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-2">
              {STARTERS.map((s) => (
                <button
                  key={s.text}
                  type="button"
                  onClick={() => send(s.text)}
                  className="card flex items-center gap-3 p-4 text-left text-sm font-semibold transition hover:-translate-y-0.5 hover:border-violet-500/40"
                >
                  <span className="text-2xl">{s.icon}</span>
                  {s.text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="animate-pop flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-lg bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-3 text-[15px] font-medium text-white shadow-lg shadow-indigo-600/20">
                    {m.content}
                  </p>
                </div>
              ) : (
                <div key={m.id} className="animate-pop flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-fuchsia-500 text-white">
                    <Bot className="size-5" />
                  </span>
                  <div className="min-w-0 max-w-[85%] flex-1">
                    <div className="card rounded-tl-lg px-5 py-4 text-[15px] leading-7">
                      <RichText text={m.content} />
                      {m.quiz && <ChatQuiz quiz={m.quiz} />}
                    </div>
                    {m.sources && m.sources.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.sources.map((s) => (
                          <Link
                            key={`${s.courseId}-${s.lessonId}`}
                            href={`/learn/${s.courseId}/${s.lessonId}`}
                            className="chip transition hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-300"
                          >
                            <BookOpen className="size-3.5" /> {s.emoji} {s.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
            {thinking && (
              <div className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-fuchsia-500 text-white">
                  <Bot className="size-5" />
                </span>
                <div className="card flex items-center gap-1.5 px-5 py-4" aria-label="Javob yozilmoqda">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="animate-dot size-2 rounded-full bg-violet-500" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pb-5">
        {chips.length > 0 && !thinking && (
          <div className="mb-3 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => send(c)}
                className="rounded-full border border-violet-500/30 bg-violet-500/5 px-3.5 py-1.5 text-xs font-bold text-violet-700 transition hover:bg-violet-500/15 dark:text-violet-300"
              >
                {c}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="card flex items-end gap-2 p-2 focus-within:border-violet-500/50 focus-within:ring-4 focus-within:ring-violet-500/10"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            maxLength={1500}
            placeholder="Savolingizni yozing… (masalan: murakkab foiz nima?)"
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] outline-none placeholder:text-muted"
            aria-label="Savol"
          />
          <button type="submit" disabled={!input.trim() || thinking} className="btn btn-primary size-11 shrink-0 !rounded-xl !p-0" aria-label="Yuborish">
            <ArrowUp className="size-5" />
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] text-muted">AI xato qilishi mumkin — muhim ma'lumotlarni dars manbasidan tekshiring.</p>
      </div>
    </div>
  );
}

function ChatQuiz({ quiz }: { quiz: TutorQuiz }) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  return (
    <div className="mt-4">
      <p className="font-bold">{quiz.question}</p>
      <div className="mt-3 grid gap-2">
        {quiz.options.map((o, i) => {
          const right = done && i === quiz.answer;
          const wrong = done && i === picked && i !== quiz.answer;
          return (
            <button
              key={i}
              type="button"
              disabled={done}
              onClick={() => setPicked(i)}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                right ? "border-emerald-500 bg-emerald-500/10" : wrong ? "border-rose-500 bg-rose-500/10" : "border-line hover:border-violet-500/50 hover:bg-violet-500/5"
              }`}
            >
              <span className="flex-1">{o}</span>
              {right && <CheckCircle2 className="size-4 text-emerald-500" />}
              {wrong && <XCircle className="size-4 text-rose-500" />}
            </button>
          );
        })}
      </div>
      {done && (
        <p className={`animate-pop mt-3 rounded-xl p-3 text-sm ${picked === quiz.answer ? "bg-emerald-500/10" : "bg-rose-500/10"}`}>
          <strong>{picked === quiz.answer ? "To'g'ri! 🎉 " : "Afsus, noto'g'ri. "}</strong>
          {quiz.explain}
        </p>
      )}
    </div>
  );
}
