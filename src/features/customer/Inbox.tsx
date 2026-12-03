"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Lock, Ban, ThumbsUp, Users, ShieldCheck } from "lucide-react";
import { api, type Message } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { BottomSheet } from "@/components/ui/Overlay";
import { Button, Label, StatusChip } from "@/components/ui/primitives";
import { MarkerLine } from "@/components/ui/Pictograms";
import { useReducedMotion } from "@/motion/hooks";
import { cn } from "@/lib/format";
import { useCustomer } from "./CustomerShell";

const DOT: Record<string, string> = { scam: "bg-signal", risky: "bg-amber", safe: "border border-ink-3" };

export function Inbox() {
  const msgs = api.messages();
  const [open, setOpen] = useState<Message | null>(null);
  const { complete, s } = useDemo();
  return (
    <>
      <ul aria-label="Messages">
        {msgs.map((m) => {
          const markedSafe = s.safeMarked.includes(m.id);
          const blocked = s.reports.some((r) => r.id === m.id);
          const verdict = markedSafe ? "safe" : m.verdict;
          return (
            <li key={m.id}>
              <button
                onClick={() => {
                  setOpen(m);
                  if (m.id === "m1") complete("c-open");
                }}
                className="flex w-full gap-3 border-b border-line px-4 py-3 text-left hover:bg-paper-sunk focus-visible:bg-paper-sunk"
              >
                <span className={cn("mt-2 h-2.5 w-2.5 shrink-0 rounded-full", DOT[verdict])} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn("truncate text-[14px]", verdict === "safe" ? "font-medium" : "font-semibold")}>{m.sender}</span>
                    <span className="t-data shrink-0 text-[11px] text-ink-3">{m.time}</span>
                  </span>
                  <span lang={m.lang} className={cn("block truncate text-[13px] text-ink-2", m.lang === "bn" && "font-bn")}>
                    {m.text}
                  </span>
                  <span className="mt-1.5 flex items-center gap-2">
                    <StatusChip kind={verdict} label={verdict === "safe" ? "Safe" : `${verdict === "scam" ? "Scam" : "Risky"} · ${m.category.split(" · ")[0]}`} />
                    {blocked && (
                      <span className="t-label flex items-center gap-1 text-ink-3">
                        <Ban size={11} aria-hidden /> blocked
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <BottomSheet open={!!open} onClose={() => setOpen(null)} title={open ? `Message from ${open.sender}` : ""}>
        {open && <Verdict key={open.id} m={open} onDone={() => setOpen(null)} />}
      </BottomSheet>
    </>
  );
}

/* ───────── §3.2 J · Shield scan + verdict + consent ───────── */
function Highlighted({ m, scanned }: { m: Message; scanned: boolean }) {
  if (!m.highlights.length) return <>{m.text}</>;
  const parts: { t: string; hl: boolean }[] = [];
  let rest = m.text;
  while (rest.length) {
    let best = -1;
    let hit = "";
    for (const h of m.highlights) {
      const i = rest.indexOf(h);
      if (i >= 0 && (best < 0 || i < best)) {
        best = i;
        hit = h;
      }
    }
    if (best < 0) {
      parts.push({ t: rest, hl: false });
      break;
    }
    if (best > 0) parts.push({ t: rest.slice(0, best), hl: false });
    parts.push({ t: hit, hl: true });
    rest = rest.slice(best + hit.length);
  }
  let k = 0;
  return (
    <>
      {parts.map((p, i) =>
        p.hl ? (
          <span key={i} className="relative inline">
            <span className={cn("transition-colors duration-300", scanned && "text-signal")}>{p.t}</span>
            <span className="absolute inset-x-0 bottom-0 h-0">
              <MarkerLine draw={scanned} delay={0.12 * k++} />
            </span>
          </span>
        ) : (
          <span key={i}>{p.t}</span>
        ),
      )}
    </>
  );
}

const HEX = "0123456789abcdef";
function Scramble({ from, to, run }: { from: string; to: string; run: boolean }) {
  const [txt, setTxt] = useState(from);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!run) return;
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTxt(to);
      return;
    }
    const start = performance.now();
    const t = setInterval(() => {
      const p = (performance.now() - start) / 300;
      if (p >= 1) {
        setTxt(to);
        clearInterval(t);
        return;
      }
      const n = Math.round(from.length + (to.length - from.length) * p);
      setTxt(
        Array.from({ length: n }, (_, i) => (i < to.length * p * 0.6 ? to[i] : HEX[Math.floor(Math.random() * 16)])).join(""),
      );
    }, 30);
    return () => clearInterval(t);
  }, [run, from, to, reduced]);
  return <span className="t-data break-all">{txt}</span>;
}

function Verdict({ m, onDone }: { m: Message; onDone: () => void }) {
  const { s, complete, report, markSafe, toast } = useDemo();
  const { fly } = useCustomer();
  const reduced = useReducedMotion();
  const [scanned, setScanned] = useState(reduced);
  const [step, setStep] = useState<"verdict" | "consent" | "sent" | "trust">(s.reports.some((r) => r.id === m.id) ? "sent" : "verdict");
  const [sending, setSending] = useState(false);
  const sendBtn = useRef<HTMLDivElement>(null);
  const flagged = m.verdict !== "safe";

  useEffect(() => {
    const t = setTimeout(() => setScanned(true), reduced ? 0 : 420);
    return () => clearTimeout(t);
  }, [reduced]);

  const send = () => {
    setSending(true);
    setTimeout(() => {
      fly(sendBtn.current);
      report({ id: m.id, sender: m.sender, hash: m.hash ?? "hmac:—", category: m.category });
      if (m.id === "m1" || m.verdict === "scam") complete("c-report");
      setStep("sent");
      setSending(false);
    }, reduced ? 0 : 420);
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <StatusChip kind={m.verdict} />
        {flagged && <span className="t-small text-ink-2">{m.category}</span>}
      </div>

      {/* the message, with scan band */}
      <div className="relative overflow-hidden rounded-md border border-line bg-paper-sunk px-4 py-3">
        <p lang={m.lang} className={cn("text-[15px] leading-[26px]", m.lang === "bn" && "font-bn text-[16px]")}>
          <Highlighted m={m} scanned={scanned && flagged} />
        </p>
        {!reduced && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 h-10 border-y border-ledger/30 bg-ledger-soft/60"
            initial={{ top: "-40px" }}
            animate={{ top: "110%" }}
            transition={{ duration: 0.4, ease: "linear" }}
          />
        )}
        {(step === "consent" || step === "sent") && (
          <p className="t-label mt-2 flex items-center gap-1.5 text-held">
            <Lock size={11} strokeWidth={2} aria-hidden /> Stays on this phone
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {step === "verdict" && (
          <motion.div key="v" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {flagged ? (
              <>
                <Label n="02" className="mt-4">
                  Why this was flagged
                </Label>
                <ul className="mt-2 space-y-1.5">
                  {m.reasons.map((r, i) => (
                    <motion.li
                      key={r}
                      initial={{ opacity: 0, y: -8 }}
                      animate={scanned ? { opacity: 1, y: 0 } : {}}
                      transition={{ delay: 0.15 + i * 0.12, duration: 0.22 }}
                      className={cn("rounded-md border px-3 py-1.5 text-[13px]", m.verdict === "scam" ? "border-signal/30 bg-signal-soft/60" : "border-amber/30 bg-amber-soft/60")}
                    >
                      {r}
                    </motion.li>
                  ))}
                </ul>
                <div className="mt-5 grid gap-2">
                  <Button variant="primary" icon={Ban} onClick={() => setStep("consent")}>
                    Block &amp; report
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={ThumbsUp}
                      onClick={() => {
                        markSafe(m.id);
                        toast("Marked as not a scam on this phone. Nothing was sent.");
                        onDone();
                      }}
                    >
                      Not a scam
                    </Button>
                    <Button variant="secondary" size="sm" icon={Users} onClick={() => setStep("trust")}>
                      Ask someone
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-4 flex items-start gap-3 rounded-md border border-held/30 bg-held-soft/60 p-3">
                <ShieldCheck size={18} className="mt-0.5 text-held" aria-hidden />
                <p className="t-small text-ink-2">No scam signs found. Nothing about this message was sent anywhere.</p>
              </div>
            )}
          </motion.div>
        )}

        {step === "consent" && (
          <motion.div key="c" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
            <p className="t-heading">Send a hashed report?</p>
            <p className="t-small text-ink-2">Other people get warned about this sender. Here is exactly what goes.</p>
            <div className="mt-3 rounded-md border border-ledger/40 bg-ledger-soft/50 p-3">
              <p className="t-label text-ledger">Will be sent</p>
              <dl className="mt-1 space-y-1 text-[13px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-2">Sender (keyed hash)</dt>
                  <dd className="text-right text-ledger">
                    <Scramble from={m.sender} to={m.hash ?? ""} run={sending} />
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-2">Category</dt>
                  <dd className="text-right">{m.category}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-2">Time</dt>
                  <dd className="text-right">rounded to the hour</dd>
                </div>
              </dl>
            </div>
            <div className="mt-2 rounded-md border border-line p-3">
              <p className="t-label flex items-center gap-1.5 text-ink-2">
                <Lock size={11} strokeWidth={2} aria-hidden /> Won&apos;t be sent
              </p>
              <ul className="mt-1 space-y-0.5 text-[13px] text-ink-2">
                <li>Message text: stays on this phone</li>
                <li>Your contacts and your own number</li>
              </ul>
            </div>
            {s.shareReports ? (
              <div className="mt-4 grid gap-2" ref={sendBtn}>
                <Button variant="primary" onClick={send} disabled={sending}>
                  {sending ? "Hashing…" : "Send hashed report"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    toast(`Blocked ${m.sender} on this phone. Nothing was sent.`);
                    onDone();
                  }}
                >
                  Block only, send nothing
                </Button>
              </div>
            ) : (
              <div className="mt-4">
                <p className="t-small mb-2 text-ink-2">Sharing hashed reports is off in Privacy, so this will only block the sender.</p>
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => {
                    toast(`Blocked ${m.sender} on this phone. Nothing was sent.`);
                    onDone();
                  }}
                >
                  Block
                </Button>
              </div>
            )}
          </motion.div>
        )}

        {step === "sent" && (
          <motion.div key="s" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-3">
            <div className="flex items-start gap-3 rounded-md border border-held/40 bg-held-soft p-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-held" aria-hidden />
              <div>
                <p className="font-medium">Blocked and reported</p>
                <p className="t-small text-ink-2">
                  Sent only <span className="t-data text-ledger">{m.hash}</span>. Banks in the network will see the count for this hash go up, not your message.
                </p>
              </div>
            </div>
            <Button variant="secondary" className="w-full" onClick={onDone}>
              Done
            </Button>
          </motion.div>
        )}

        {step === "trust" && (
          <motion.div key="t" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
            <p className="t-heading">Ask someone you trust</p>
            <p className="t-small text-ink-2">Sends a screenshot to your contact by SMS. Tessera never sees it.</p>
            <ul className="mt-3 divide-y divide-line rounded-md border border-line">
              {["Amma", "Tuhin", "Apu (sister)"].map((c) => (
                <li key={c}>
                  <button
                    className="flex w-full items-center justify-between px-3 py-2.5 text-left text-[14px] hover:bg-paper-sunk"
                    onClick={() => {
                      toast(`Screenshot shared with ${c}. Nothing was sent to Tessera.`);
                      onDone();
                    }}
                  >
                    {c} <span className="t-label text-ink-3">Send</span>
                  </button>
                </li>
              ))}
            </ul>
            <button className="t-small mt-3 text-ink-2 underline" onClick={() => setStep("verdict")}>
              Back
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
