"use client";
// Modal, Drawer, BottomSheet: 220 ms slide, focus-trapped, Esc closes (§8).
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/format";
import { motionTokens } from "@/motion/tokens";

function useTrap(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () =>
      Array.from(el?.querySelectorAll<HTMLElement>('button:not([disabled]),[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])') ?? []);
    const t = setTimeout(() => (focusables()[0] ?? el)?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  return ref;
}

export function Modal({ open, onClose, title, label, children, width = 480 }: { open: boolean; onClose: () => void; title: string; label?: string; children: ReactNode; width?: number }) {
  const ref = useTrap(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={motionTokens.base}>
          <div className="absolute inset-0 bg-ink/30" onClick={onClose} aria-hidden />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className="print relative max-h-[90vh] w-full overflow-auto rounded-md bg-paper-raised p-6"
            style={{ maxWidth: width }}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 8, opacity: 0 }}
            transition={motionTokens.base}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                {label && <p className="t-label text-ink-3">{label}</p>}
                <h2 className="t-title">{title}</h2>
              </div>
              <button onClick={onClose} className="rounded-md p-1 text-ink-2 hover:bg-paper-sunk" aria-label="Close">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  label,
  children,
  width = 640,
  side = "right",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  label?: string;
  children: ReactNode;
  width?: number;
  side?: "right" | "left";
}) {
  const ref = useTrap(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={motionTokens.base}>
          <div className="absolute inset-0 bg-ink/25" onClick={onClose} aria-hidden />
          <motion.aside
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={cn("absolute top-0 flex h-full w-full flex-col bg-paper-raised", side === "right" ? "right-0 border-l border-ink" : "left-0 border-r border-ink")}
            style={{ maxWidth: width }}
            initial={{ x: side === "right" ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: side === "right" ? "100%" : "-100%" }}
            transition={motionTokens.base}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
              <div>
                {label && <p className="t-label text-ink-3">{label}</p>}
                <h2 className="t-title">{title}</h2>
              </div>
              <button onClick={onClose} className="rounded-md p-1 text-ink-2 hover:bg-paper-sunk" aria-label="Close">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-auto px-6 py-5">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Bottom sheet inside a positioned container (the phone frame). */
export function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useTrap(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={motionTokens.base}>
          <div className="absolute inset-0 bg-ink/25" onClick={onClose} aria-hidden />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className="absolute inset-x-0 bottom-0 max-h-[88%] overflow-auto rounded-t-[18px] border-t border-ink bg-paper-raised px-5 pb-6 pt-2"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={motionTokens.base}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" aria-hidden />
            <div className="mb-2 flex items-center justify-between">
              <p className="t-label text-ink-2">{title}</p>
              <button onClick={onClose} className="rounded-md p-1 text-ink-2 hover:bg-paper-sunk" aria-label="Close">
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
