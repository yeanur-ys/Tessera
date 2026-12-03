"use client";
// Global demo bar (32 px, ink), tasks drawer and toasts.
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Check, ListChecks, RotateCcw, ArrowRight, X } from "lucide-react";
import { useDemo, TASKS, ROLE_LABEL, type Role } from "./DemoStore";
import { WipeLink } from "./MosaicWipe";
import { Drawer } from "@/components/ui/Overlay";
import { Segmented } from "@/components/ui/primitives";
import { cn } from "@/lib/format";
import { motionTokens } from "@/motion/tokens";

const ROLE_LINKS: { href: string; label: string; match: string }[] = [
  { href: "/", label: "Home", match: "" },
  { href: "/app/", label: "Customer", match: "app" },
  { href: "/console/alerts/", label: "Analyst", match: "console" },
  { href: "/regulator/disputes/", label: "Regulator", match: "regulator" },
  { href: "/institutions/", label: "Institutions", match: "institutions" },
];

function currentRole(path: string): Role {
  const s = path.split("/")[1];
  if (s === "app") return "customer";
  if (s === "regulator") return "regulator";
  return "analyst";
}

export function DemoBar() {
  const path = usePathname();
  const sec = path.split("/")[1] ?? "";
  const { s, setTasksOpen } = useDemo();
  const total = Object.values(TASKS).flat().length;
  const doneN = s.tasks.length;
  return (
    <div className="sticky top-0 z-40 flex h-8 items-center gap-3 bg-ink px-3 text-paper sm:px-4">
      <p className="t-label truncate text-[10px] text-paper/90 sm:text-[11px]">
        DEMO · ILLUSTRATIVE DATA<span className="hidden lg:inline"> · NO REAL CUSTOMERS</span>
      </p>
      <nav aria-label="Switch role" className="ml-auto hidden items-center gap-1 md:flex">
        {ROLE_LINKS.map((r) => {
          const on = r.match === sec;
          return (
            <WipeLink
              key={r.href}
              href={r.href}
              aria-current={on ? "page" : undefined}
              className={cn("rounded-[3px] px-2 py-[1px] font-mono text-[11px] uppercase tracking-[0.06em]", on ? "bg-paper text-ink" : "text-paper/75 hover:text-paper")}
            >
              {r.label}
            </WipeLink>
          );
        })}
      </nav>
      <button
        onClick={() => setTasksOpen(true)}
        className="ml-auto flex items-center gap-1.5 rounded-[3px] border border-paper/40 px-2 py-[1px] font-mono text-[11px] uppercase tracking-[0.06em] hover:border-paper md:ml-2"
      >
        <ListChecks size={13} strokeWidth={1.75} aria-hidden />
        Tasks <span className="num text-paper/70">{doneN}/{total}</span>
      </button>
    </div>
  );
}

export function TasksDrawer() {
  const path = usePathname();
  const { s, tasksOpen, setTasksOpen, reset } = useDemo();
  const [role, setRole] = useState<Role | null>(null);
  const r = role ?? currentRole(path);
  return (
    <Drawer open={tasksOpen} onClose={() => setTasksOpen(false)} title="Things to try" label="TASKS · TICK THEMSELVES" width={420}>
      <p className="t-small mb-4 text-ink-2">Pick a desk. Each item ticks itself when you do it, so you can find the main flow without a tour.</p>
      <div className="mb-5 overflow-x-auto">
        <Segmented
          label="Role"
          value={r}
          onChange={(v) => setRole(v)}
          options={(Object.keys(TASKS) as Role[]).map((k) => ({
            v: k,
            label: (
              <>
                {ROLE_LABEL[k]} <span className="num opacity-70">{TASKS[k].filter((t) => s.tasks.includes(t.id)).length}/{TASKS[k].length}</span>
              </>
            ),
          }))}
        />
      </div>
      <ol className="space-y-2">
        {TASKS[r].map((t, i) => {
          const done = s.tasks.includes(t.id);
          return (
            <li key={t.id} className={cn("flex items-center gap-3 rounded-md border px-3 py-3", done ? "border-held/40 bg-held-soft" : "border-line bg-paper-raised")}>
              <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border", done ? "border-held bg-held text-paper" : "border-ink")}>
                <AnimatePresence>
                  {done ? (
                    <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={motionTokens.spring}>
                      <Check size={14} strokeWidth={2.5} aria-hidden />
                    </motion.span>
                  ) : (
                    <span className="t-data text-[11px] text-ink-2">{String(i + 1).padStart(2, "0")}</span>
                  )}
                </AnimatePresence>
              </span>
              <span className={cn("t-small flex-1", done && "text-ink-2 line-through decoration-held")}>{t.label}</span>
              {!done && (
                <WipeLink href={t.href} onNavigate={() => setTasksOpen(false)} className="inline-flex items-center gap-1 text-[13px] font-medium text-ledger hover:underline" aria-label={`Go: ${t.label}`}>
                  Go <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
                </WipeLink>
              )}
              <span className="sr-only">{done ? "done" : "not done"}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-8 border-t border-line pt-4">
        <button onClick={reset} className="inline-flex items-center gap-2 text-[13px] text-ink-2 hover:text-ink">
          <RotateCcw size={14} strokeWidth={1.5} aria-hidden /> Reset the demo
        </button>
        <p className="t-small mt-2 text-ink-3">Progress is kept in this browser only.</p>
      </div>
    </Drawer>
  );
}

export function Toaster() {
  const { toasts, dismissToast } = useDemo();
  return (
    <div className="pointer-events-none fixed bottom-20 left-4 z-[65] flex w-[min(380px,calc(100vw-32px))] flex-col gap-2 md:bottom-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ x: -24, y: 12, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={{ opacity: 0, x: -12 }}
            transition={motionTokens.base}
            className={cn(
              "print pointer-events-auto flex items-start gap-3 rounded-md bg-paper-raised px-3 py-2.5",
              t.kind === "success" && "border-held shadow-[3px_3px_0_var(--held)]",
              t.kind === "danger" && "border-signal shadow-[3px_3px_0_var(--signal)]",
            )}
          >
            <span className="t-data mt-[1px] text-[11px] text-ink-3">{t.at}</span>
            <p className="t-small flex-1 text-ink">{t.text}</p>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="text-ink-3 hover:text-ink">
              <X size={14} strokeWidth={1.5} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
