"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { Badge } from "./types";
import Modal from "@/components/Modal";
import BadgeMedal, { TIERS } from "@/components/BadgeMedal";

type Toast = { id: number; icon: React.ReactNode; title: string; desc?: string };
type Particle = { id: number; x: number; dx: number; dy: number; rot: number; color: string; size: number; delay: number };

type ToastApi = {
  toast: (t: Omit<Toast, "id">) => void;
  celebrate: () => void;
  /** Yangi ochilgan nishonlarni navbat bilan oynada ko'rsatadi. */
  unlock: (badges: Badge[]) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const COLORS = ["#0ea5e9", "#8b5cf6", "#f59e0b", "#10b981", "#f43f5e"];

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [queue, setQueue] = useState<Badge[]>([]);
  const [shown, setShown] = useState(0);
  const seq = useRef(0);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = ++seq.current;
    setToasts((list) => [...list, { ...t, id }]);
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 4500);
  }, []);

  const celebrate = useCallback(() => {
    const base = ++seq.current * 1000;
    const batch = Array.from({ length: 48 }, (_, i): Particle => ({
      id: base + i,
      x: 20 + Math.random() * 60,
      dx: (Math.random() - 0.5) * 520,
      dy: 180 + Math.random() * 520,
      rot: (Math.random() - 0.5) * 900,
      color: COLORS[i % COLORS.length],
      size: 6 + Math.random() * 6,
      delay: Math.random() * 0.25,
    }));
    setParticles((p) => [...p, ...batch]);
    setTimeout(() => setParticles((p) => p.filter((x) => !batch.includes(x))), 2600);
  }, []);

  const unlock = useCallback(
    (badges: Badge[]) => {
      if (!badges.length) return;
      setQueue((q) => [...q, ...badges]);
      celebrate();
    },
    [celebrate],
  );

  const current = queue[shown] ?? null;
  const closeUnlock = useCallback(() => {
    if (shown + 1 < queue.length) {
      setShown((s) => s + 1);
    } else {
      setQueue([]);
      setShown(0);
    }
  }, [shown, queue.length]);

  const value = useMemo(() => ({ toast, celebrate, unlock }), [toast, celebrate, unlock]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div aria-hidden className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute top-[28%] rounded-[2px]"
            style={
              {
                left: `${p.x}%`,
                width: p.size,
                height: p.size * 0.5,
                background: p.color,
                animation: `confetti 1.9s cubic-bezier(.2,.7,.3,1) ${p.delay}s both`,
                "--dx": `${p.dx}px`,
                "--dy": `${p.dy}px`,
                "--rot": `${p.rot}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <Modal open={Boolean(current)} onClose={closeUnlock} label="Yangi yutuq">
        {current && (
          <div className="flex flex-col items-center text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Yangi yutuq ochildi</p>
            <div className="animate-pop mt-5">
              <BadgeMedal badge={current} size={104} />
            </div>
            <span className={`mt-4 rounded-md px-2 py-0.5 text-[11px] font-bold ${TIERS[current.tier].soft}`}>{TIERS[current.tier].label}</span>
            <h3 className="mt-2 text-2xl font-extrabold">{current.title}</h3>
            <p className="mt-1 text-sm text-muted">{current.desc}</p>
            <p className="mt-4 text-lg font-extrabold tabular-nums">+{current.reward} XP</p>
            <button type="button" onClick={closeUnlock} className="btn mt-6 w-full bg-fg text-bg hover:opacity-90">
              {shown + 1 < queue.length ? `Keyingisi (${shown + 1}/${queue.length})` : "Davom etish"}
            </button>
          </div>
        )}
      </Modal>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 left-4 right-4 z-[80] flex flex-col items-center gap-2 sm:left-auto sm:right-5 sm:items-end"
      >
        {toasts.map((t) => (
          <div key={t.id} className="card animate-pop pointer-events-auto flex w-full max-w-sm items-center gap-3 px-4 py-3 sm:w-80">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-fg">{t.icon}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{t.title}</p>
              {t.desc && <p className="truncate text-xs text-muted">{t.desc}</p>}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast faqat ToastProvider ichida ishlaydi");
  return ctx;
}
