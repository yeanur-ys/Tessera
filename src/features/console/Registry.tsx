"use client";
// §3.2 H · Registry: append-only chain with seals. New entries slide in at the top,
// a link snaps onto the previous row, the seal presses in. "Verify chain" runs a scan
// line down the table and ticks each link green, 30 ms apart.
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link2, ShieldCheck } from "lucide-react";
import type { RegistryEntry } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { Button, Seal, StatusChip } from "@/components/ui/primitives";
import { Odometer } from "@/components/ui/Odometer";
import { useReducedMotion } from "@/motion/hooks";
import { groupIN, cn } from "@/lib/format";

const short = (h: string) => `${h.slice(0, 4)}…${h.slice(-4)}`;

export function RegistryTable({ compact = false }: { compact?: boolean }) {
  const { registry, s } = useDemo();
  const reg = registry();
  const reduced = useReducedMotion();
  const [verified, setVerified] = useState(-1);
  const [scanning, setScanning] = useState(false);
  const [doneText, setDoneText] = useState<string | null>(null);
  const newNos = new Set(s.newEntries.map((e) => e.no));
  const bodyRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const verify = () => {
    timers.current.forEach(clearTimeout);
    setDoneText(null);
    const n = reg.entries.length;
    if (reduced) {
      setVerified(n);
      setDoneText(`${groupIN(reg.height)} entries · chain intact · 4 of 4 replicas agree`);
      return;
    }
    setScanning(true);
    setVerified(0);
    for (let i = 1; i <= n; i++) timers.current.push(setTimeout(() => setVerified(i), i * 30 + 120));
    timers.current.push(
      setTimeout(() => {
        setScanning(false);
        setDoneText(`${groupIN(reg.height)} entries · chain intact · 4 of 4 replicas agree`);
      }, n * 30 + 400),
    );
  };

  return (
    <div className="space-y-3">
      {!compact && (
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="secondary" icon={ShieldCheck} onClick={verify}>
            Verify chain
          </Button>
          <p className="t-data text-ink-2" aria-live="polite">
            {doneText ? (
              <span className="text-held">
                <Odometer value={doneText} startOnView={false} />
              </span>
            ) : (
              <>
                height #{groupIN(reg.height)} · {reg.entries.length} most recent shown
              </>
            )}
          </p>
        </div>
      )}
      <div ref={bodyRef} className="relative overflow-hidden rounded-md border border-line bg-paper-raised">
        {/* header */}
        <div className="t-label hidden grid-cols-[28px_64px_1.4fr_1.2fr_56px_40px_64px_80px_1.4fr] items-center gap-3 border-b border-ink px-3 py-2 text-ink-2 md:grid">
          <span />
          <span>#</span>
          <span>Subject (keyed hash)</span>
          <span>Category</span>
          <span>Conf</span>
          <span>By</span>
          <span>Time</span>
          <span>Seals</span>
          <span>Status</span>
        </div>
        {scanning && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 z-10 h-[2px] bg-held"
            initial={{ top: 0 }}
            animate={{ top: "100%" }}
            transition={{ duration: (reg.entries.length * 30 + 280) / 1000, ease: "linear" }}
          />
        )}
        <ol>
          <AnimatePresence initial={false}>
            {reg.entries.map((e, i) => (
              <Row key={e.no} e={e} idx={i} isNew={newNos.has(e.no)} verified={verified >= i + 1} last={i === reg.entries.length - 1} />
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </div>
  );
}

function Row({ e, idx, isNew, verified, last }: { e: RegistryEntry; idx: number; isNew: boolean; verified: boolean; last: boolean }) {
  const struck = e.status === "retracted";
  return (
    <motion.li
      id={`entry-${e.no}`}
      layout="position"
      initial={isNew ? { opacity: 0, y: -16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
      className={cn("relative grid grid-cols-[28px_1fr] items-center gap-x-3 border-b border-line px-3 py-2 text-[13px] md:grid-cols-[28px_64px_1.4fr_1.2fr_56px_40px_64px_80px_1.4fr]", isNew && idx === 0 && "bg-ledger-soft/40")}
    >
      {/* chain link to previous row */}
      <span className="group relative flex justify-center">
        {!last && (
          <motion.span
            initial={isNew ? { rotate: -40, scale: 0.6 } : false}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 0.25, type: "spring", stiffness: 400, damping: 18 }}
            className={cn("inline-flex", verified ? "text-held" : "text-ink-3")}
          >
            <Link2 size={15} strokeWidth={1.75} aria-hidden />
          </motion.span>
        )}
        <span className="t-data pointer-events-none absolute left-6 top-1/2 z-20 hidden -translate-y-1/2 whitespace-nowrap rounded-[3px] border border-ink bg-paper-raised px-1.5 text-[11px] group-hover:block">
          prev: {short(e.prev)}
        </span>
        <span className="sr-only">previous hash {short(e.prev)}{verified ? ", verified" : ""}</span>
      </span>
      {/* mobile: stacked */}
      <div className="md:hidden">
        <p className={cn("t-data", struck && "line-through text-ink-3")}>
          #{e.no} · {e.subject}
        </p>
        <p className="t-small text-ink-2">
          {e.category} · {e.conf} · by {e.by} · {e.time}
        </p>
        <div className="mt-1 flex items-center gap-2">
          {e.seals.map((s) => (
            <Seal key={s} letter={s} size={20} />
          ))}
          <Status e={e} />
        </div>
      </div>
      {/* desktop: columns */}
      <span className={cn("t-data hidden md:block", struck && "line-through text-ink-3")}>#{e.no}</span>
      <span className={cn("t-data hidden truncate md:block", struck ? "line-through text-ink-3" : "text-ledger")}>{e.subject}</span>
      <span className={cn("hidden md:block", struck && "line-through text-ink-3")}>{e.category}</span>
      <span className="t-data hidden text-ink-2 md:block">{e.conf}</span>
      <span className="t-data hidden md:block">{e.by}</span>
      <span className="t-data hidden text-ink-2 md:block">{e.time}</span>
      <span className="hidden items-center gap-1 md:flex">
        {e.seals.map((s, i) => (
          <Seal key={s} letter={s} size={22} press={isNew || (s === "R" && i > 0)} />
        ))}
      </span>
      <span className="hidden md:block">
        <Status e={e} />
      </span>
    </motion.li>
  );
}

function Status({ e }: { e: RegistryEntry }) {
  if (e.status === "retracted")
    return (
      <span className="inline-flex items-center gap-1.5">
        <StatusChip kind="retracted" />
        {e.retractedBy && (
          <a href={`#entry-${e.retractedBy}`} className="t-data text-[12px] text-ledger underline">
            → #{e.retractedBy}
          </a>
        )}
      </span>
    );
  if (e.status === "retraction")
    return (
      <span className="inline-flex items-center gap-1.5">
        <StatusChip kind="retraction" />
        {e.retracts && (
          <a href={`#entry-${e.retracts}`} className="t-data text-[12px] text-ledger underline">
            of #{e.retracts}
          </a>
        )}
      </span>
    );
  return <StatusChip kind={e.status} />;
}

export function Registry() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="t-title">Registry</h1>
        <p className="t-small max-w-2xl text-ink-2">
          Shared by Institutions A, B, C and the Regulator. Every entry is a keyed hash, a category and the seals of whoever signed it, chained to the entry before. <strong className="text-ink">Entries are never deleted.</strong> A mistake is fixed with a signed retraction that points back to it.
        </p>
      </div>
      <RegistryTable />
    </div>
  );
}
