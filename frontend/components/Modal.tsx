"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

/** Oddiy markaziy oyna: Escape yoki fonni bosish bilan yopiladi. */
export default function Modal({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" aria-label="Yopish" onClick={onClose} className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-[2px]" />
      <div className="animate-pop relative w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-fg"
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </div>
  );
}
