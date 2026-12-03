"use client";
// §5.2 Customer app. Desktop: centred 390×800 phone with an explanation panel on each side.
// Mobile: the app fills the screen.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { ShieldCheck, Lock, Signal, Wifi } from "lucide-react";
import { api } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { WipeLink } from "@/components/layout/MosaicWipe";
import { Lockup, MosaicEmpty } from "@/components/ui/Logo";
import { Label, RegMarks } from "@/components/ui/primitives";
import { Odometer } from "@/components/ui/Odometer";
import { cn } from "@/lib/format";

type Ctx = { fly: (from: HTMLElement | null) => void };
const CustomerCtx = createContext<Ctx>({ fly: () => {} });
export const useCustomer = () => useContext(CustomerCtx);

const TABS = [
  { href: "/app/", label: "Inbox" },
  { href: "/app/check/", label: "Check a number" },
  { href: "/app/privacy/", label: "Privacy" },
];

export function CustomerShell({ children }: { children: ReactNode }) {
  const path = usePathname().replace(/\/+$/, "") + "/";
  const { s } = useDemo();
  const rightRef = useRef<HTMLDivElement>(null);
  const [packet, setPacket] = useState<{ x: number; y: number; tx: number; ty: number; k: number } | null>(null);

  const fly = useCallback((from: HTMLElement | null) => {
    const target = rightRef.current;
    if (!from || !target) return;
    const a = from.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    if (b.width === 0) return;
    setPacket({ x: a.left + a.width / 2, y: a.top, tx: b.left + 24, ty: b.top + 60, k: Date.now() });
    setTimeout(() => setPacket(null), 900);
  }, []);

  const msgs = api.messages();
  const counts = { scam: msgs.filter((m) => m.verdict === "scam").length, risky: msgs.filter((m) => m.verdict === "risky").length, safe: msgs.filter((m) => m.verdict === "safe").length };

  return (
    <CustomerCtx.Provider value={{ fly }}>
      <div className="mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1fr)] items-start gap-8 px-0 pb-16 md:px-6 md:pt-8 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        {/* left panel */}
        <aside className="order-2 hidden px-4 lg:order-1 lg:block lg:px-0 lg:pt-16">
          <WipeLink href="/" aria-label="Tessera home">
            <Lockup tag={false} size="sm" />
          </WipeLink>
          <p className="t-label mt-1 text-ink-3">User Shield · customer app</p>
          <div className="relative mt-10 max-w-[260px] border-y border-ink py-5">
            <RegMarks />
            <Label n="01">This week on this phone</Label>
            <dl className="mt-4 space-y-3">
              {(
                [
                  ["scams", counts.scam, "text-signal"],
                  ["risky", counts.risky, "text-amber"],
                  ["safe", counts.safe, "text-held"],
                ] as const
              ).map(([k, v, c]) => (
                <div key={k} className="flex items-baseline gap-3">
                  <dd className={cn("bignum w-12 text-[40px] leading-[44px]", c)}>
                    <Odometer value={String(v)} />
                  </dd>
                  <dt className="text-ink-2">{k}</dt>
                </div>
              ))}
            </dl>
          </div>
          <p className="t-small mt-6 max-w-[260px] text-ink-2">
            Every check on this screen runs on the phone. In this mockup the verdicts are fixed data; on-device classification arrives in the build phase.
          </p>
        </aside>

        {/* phone */}
        <div className="order-1 min-w-0 lg:order-2">
          <div className="dashed-inset relative mx-auto w-full bg-paper-raised md:h-[800px] md:w-[390px] md:rounded-[44px] md:border-[1.5px] md:border-ink md:p-[10px] md:shadow-[4px_4px_0_var(--ink)]">
            <div className="relative flex h-[calc(100svh-32px)] flex-col overflow-hidden bg-paper md:h-full md:rounded-[34px] md:border md:border-line">
              {/* status bar */}
              <div className="flex h-10 shrink-0 items-center justify-between px-6 pt-1 font-mono text-[12px] font-medium">
                <span>9:41</span>
                <span className="hidden h-5 w-24 rounded-full bg-ink md:block" aria-hidden />
                <span className="flex items-center gap-1.5 text-ink">
                  <Signal size={13} strokeWidth={2} aria-hidden />
                  <Wifi size={13} strokeWidth={2} aria-hidden />
                  72%
                </span>
              </div>
              {/* shield banner */}
              <div className="mx-3 flex items-center gap-2 rounded-md border border-held/40 bg-held-soft px-3 py-1.5 text-[12px] text-held">
                <ShieldCheck size={15} strokeWidth={1.75} aria-hidden />
                <span className="font-medium">Shield on</span>
                <span className="text-held/80">· checks run on this phone</span>
              </div>
              {/* tabs */}
              <nav aria-label="Shield" className="mt-2 flex shrink-0 border-b border-line px-3">
                {TABS.map((t) => {
                  const on = path === t.href;
                  return (
                    <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={cn("relative px-3 py-2 text-[13px]", on ? "font-medium text-ink" : "text-ink-2 hover:text-ink")}>
                      {t.label}
                      {on && <motion.span layoutId="cust-tab" className="absolute inset-x-2 -bottom-px h-[2px] bg-ink" />}
                    </Link>
                  );
                })}
              </nav>
              <main id="main" className="flex-1 overflow-y-auto">{children}</main>
            </div>
          </div>
        </div>

        {/* right panel */}
        <aside className="order-3 px-4 lg:px-0 lg:pt-16">
          <div ref={rightRef} className="max-w-[300px]">
            <Label n="02">What left this phone</Label>
            <p className="t-small mt-1 text-ink-2">Live list. Only keyed hashes, only after you say yes.</p>
            <div className="mt-4">
              {s.reports.length === 0 ? (
                <MosaicEmpty text="Nothing yet. Open a scam message and choose Block & report to see exactly what is sent." />
              ) : (
                <ul className="space-y-2">
                  <AnimatePresence initial={false}>
                    {s.reports.map((r) => (
                      <motion.li key={r.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="card px-3 py-2">
                        <p className="t-data text-ledger">{r.hash}</p>
                        <p className="t-small text-ink-2">
                          {r.category} · <span className="num">{r.at}</span>
                        </p>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>
            <div className="mt-6 border-t border-line pt-4">
              <p className="t-label flex items-center gap-1.5 text-ink-2">
                <Lock size={12} strokeWidth={2} aria-hidden /> Never leaves
              </p>
              <p className="t-small mt-1 text-ink-2">Message text, your contacts, your own number.</p>
            </div>
          </div>
        </aside>
      </div>

      {/* hash packet flying out of the phone */}
      <AnimatePresence>
        {packet && (
          <motion.div
            key={packet.k}
            className="pointer-events-none fixed z-[66] flex items-center gap-1 rounded-[3px] border border-ledger bg-ledger-soft px-1.5 py-0.5 font-mono text-[10px] text-ledger"
            initial={{ left: packet.x, top: packet.y, opacity: 0, scale: 0.8 }}
            animate={{ left: packet.tx, top: packet.ty, opacity: [0, 1, 1, 0.2], scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <span className="inline-block h-2 w-2 rounded-full border border-ledger" /> hmac
          </motion.div>
        )}
      </AnimatePresence>
    </CustomerCtx.Provider>
  );
}
