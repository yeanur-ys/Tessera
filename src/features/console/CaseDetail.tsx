"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState, ViewTransition } from "react";
import { ArrowLeft, Play, ShieldCheck, OctagonX, Lock, Link2 } from "lucide-react";
import { api, type CaseFile } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { CaseGraph, GraphLegend, DECAY } from "@/components/viz/CaseGraph";
import { FlowRace } from "@/components/viz/FlowRace";
import { Button, Label, RegMarks, Stamp, StatusChip } from "@/components/ui/primitives";
import { Modal, Drawer } from "@/components/ui/Overlay";
import { Odometer } from "@/components/ui/Odometer";
import { tk, cn } from "@/lib/format";
import { useInViewOnce, useReducedMotion } from "@/motion/hooks";
import { useCompleteOnMount } from "@/components/layout/DemoStore";

export function CaseDetail({ id }: { id: string }) {
  const c = api.caseFile(id)!;
  const { s, complete, confirmCase, dismissCase, sendHold, toast } = useDemo();
  useCompleteOnMount("a-open", id === "A-2291");
  const [spreadKey, setSpreadKey] = useState(0);
  const [modal, setModal] = useState<"confirm" | "dismiss" | null>(null);
  const [holdOpen, setHoldOpen] = useState(false);
  const [note, setNote] = useState("");
  const confirmed = s.confirmed[id];
  const dismissed = s.dismissed[id];
  const hold = c.hold ? api.hold(c.hold) : undefined;
  const holdSent = hold ? !!s.holdsSent[hold.id] : false;

  return (
    <div className="space-y-5">
      <Link href="/console/alerts/" className="inline-flex items-center gap-1 text-[13px] text-ink-2 hover:text-ink">
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Alerts
      </Link>

      {/* case header (shared element from the alerts row) */}
      <ViewTransition name={`case-${id}`} share="morph" default="none">
        <header className="print relative flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md bg-paper-raised px-5 py-4">
          <div className="min-w-0">
            <p className="t-label text-ink-3">
              Case {c.id} · opened {c.opened} · source {c.source.toLowerCase()}
            </p>
            <h1 className="t-title">
              {c.type.toLowerCase().replace(/^\w/, (m) => m.toUpperCase())} <span className="t-data text-[18px] text-ink-2">{c.subject}</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="t-label text-ink-2">risk</span>
            <span className="bignum text-[32px] leading-none text-signal">{c.risk.toFixed(2)}</span>
          </div>
          <p className="text-[14px] text-ink-2 md:ml-auto">{c.place}</p>
          <div className="absolute right-6 top-1/2 -translate-y-1/2 md:right-48">
            {confirmed && (
              <Stamp tone="signal" size="lg">
                {c.stamp}
              </Stamp>
            )}
            {dismissed && (
              <Stamp tone="ink" size="lg">
                False alarm
              </Stamp>
            )}
          </div>
        </header>
      </ViewTransition>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* left: 8 cols */}
        <div className="space-y-5 lg:col-span-8">
          <section className="card p-4" aria-labelledby="g">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label n="01">
                <span id="g">Link graph</span>
              </Label>
              <GraphLegend />
            </div>
            <CaseGraph
              nodes={c.graph.nodes}
              edges={c.graph.edges}
              target={c.target}
              spreadKey={spreadKey}
              confirmed={!!confirmed}
              onSpreadDone={() => {
                if (id === "A-2291") complete("a-spread");
              }}
            />
            <div className="flex flex-wrap items-center gap-4 border-t border-line pt-3">
              <Button variant="secondary" size="sm" icon={Play} onClick={() => setSpreadKey((k) => k + 1)}>
                Spread risk
              </Button>
              <p className="t-data text-ink-2">
                from <span className="text-signal">{c.target}</span> · hop decay {DECAY.slice(0, 3).join(" → ")}
              </p>
              <p className="t-small ml-auto text-ink-3">Hover a node to see its links. Dashed blue = another institution (keyed hash).</p>
            </div>
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <Timeline items={c.timeline} />
            <section className="card p-4 md:col-span-1">
              <Label n="05">Transactions · masked</Label>
              <TxTable c={c} />
            </section>
          </div>
        </div>

        {/* right: 4 cols */}
        <div className="space-y-5 lg:col-span-4">
          <section className="card p-4">
            <Label n="02">Why flagged</Label>
            <ul className="mt-3 space-y-3">
              {c.why.map((w) => (
                <li key={w.text} className="flex gap-2">
                  <span className="mt-1.5 text-signal" aria-hidden>
                    ▸
                  </span>
                  <div>
                    <p className="leading-[22px]">{w.text}</p>
                    {w.detail && (
                      <p className={cn("t-small flex items-center gap-1", w.network ? "text-ledger" : "text-ink-2")}>
                        {w.network && <Link2 size={12} aria-hidden />}
                        {w.detail}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <Scores c={c} />

          <section className="relative card p-4" aria-labelledby="dec">
            <Label n="06">
              <span id="dec">Decision</span>
            </Label>
            <div className="mt-3 grid gap-2">
              <Button variant="primary" icon={OctagonX} onClick={() => setModal("confirm")} disabled={!!confirmed || !!dismissed}>
                {confirmed ? (confirmed.entry ? `Confirmed · entry #${confirmed.entry}` : "Confirmed · not published") : c.confirmLabel}
              </Button>
              <Button variant="secondary" icon={ShieldCheck} onClick={() => setModal("dismiss")} disabled={!!confirmed || !!dismissed}>
                {dismissed ? "Marked false alarm" : "False alarm"}
              </Button>
              <Button variant="secondary" icon={Lock} onClick={() => setHoldOpen(true)} disabled={!hold}>
                {holdSent ? "Holds sent · view" : "Request hold →"}
              </Button>
              {!hold && <p className="t-small text-ink-3">No money left in flight for this case.</p>}
            </div>
            <label className="mt-4 block">
              <span className="t-label text-ink-3">Note</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder="What you checked, for the next analyst"
                className="mt-1 w-full rounded-md border border-line bg-paper-sunk px-3 py-2 text-[14px] placeholder:text-ink-3 focus:border-ink"
              />
            </label>
          </section>
        </div>
      </div>

      <ConfirmModal open={modal === "confirm"} c={c} onClose={() => setModal(null)} onConfirm={(cat, conf, publish) => {
        const no = confirmCase(id, c.target, cat, conf, publish);
        if (id === "A-2291") complete("a-confirm");
        setModal(null);
        toast(publish ? `Entry #${no} signed by Institution A · waiting for regulator co-sign` : "Confirmed. Kept local; nothing published.", "danger");
      }} />
      <DismissModal open={modal === "dismiss"} onClose={() => setModal(null)} onDismiss={(r) => {
        dismissCase(id, r);
        setModal(null);
        toast("Label saved. It will train the next model round.", "success");
      }} />
      {hold && (
        <Drawer open={holdOpen} onClose={() => setHoldOpen(false)} title={`Hold requests · ${hold.id}`} label={`CASE ${id} · SIGNED BY INSTITUTION A`} width={720}>
          <p className="t-small mb-4 text-ink-2">
            Money from {hold.from} is moving through three institutions. A signed request asks each one to hold the funds for 30 minutes while you confirm. Requests travel faster than settlement, but not always fast enough.
          </p>
          <FlowRace
            hold={hold}
            sent={holdSent}
            onSend={() => {
              sendHold(hold.id, id);
              if (id === "A-2291") complete("a-hold");
            }}
          />
        </Drawer>
      )}
    </div>
  );
}

function Timeline({ items }: { items: { t: string; text: string }[] }) {
  const [ref, seen] = useInViewOnce<HTMLOListElement>();
  const reduced = useReducedMotion();
  const on = seen || reduced;
  return (
    <section className="card p-4">
      <Label n="03">Timeline</Label>
      <ol ref={ref} className="relative mt-3">
        <motion.span
          aria-hidden
          className="absolute left-[5px] top-2 w-px bg-ink"
          style={{ transformOrigin: "top", bottom: 10 }}
          initial={{ scaleY: reduced ? 1 : 0 }}
          animate={{ scaleY: on ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : items.length * 0.18, ease: "linear" }}
        />
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <motion.li key={i} className="relative flex gap-3 pb-3 pl-5 last:pb-0" initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: reduced ? 0 : i * 0.18 }}>
              <span aria-hidden className={cn("absolute left-0 top-[7px] h-[11px] w-[11px] rounded-full border", last ? "border-signal bg-signal" : "border-ink bg-paper-raised")} />
              <span className="t-data w-[72px] shrink-0 text-ink-2">{it.t}</span>
              <span className={cn("text-[14px] leading-[22px]", last && "font-medium")}>{it.text}</span>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}

function TxTable({ c }: { c: CaseFile }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="t-label border-b border-ink text-ink-2">
            <th className="py-1 pr-2 font-medium">Time</th>
            <th className="py-1 pr-2 font-medium">From → to</th>
            <th className="py-1 pr-2 text-right font-medium">Amount</th>
            <th className="py-1 font-medium">Gate</th>
          </tr>
        </thead>
        <tbody className="t-data text-[12px]">
          {c.transactions.map((t, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              <td className="py-1.5 pr-2 text-ink-2">{t.t.slice(0, 5)}</td>
              <td className="py-1.5 pr-2">
                <span className="block truncate">{t.from}</span>
                <span className="block truncate text-ink-2">→ {t.to}</span>
              </td>
              <td className="py-1.5 pr-2 text-right">{tk(t.amount)}</td>
              <td className="py-1.5">
                <StatusChip kind={t.decision} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Scores({ c }: { c: CaseFile }) {
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const reduced = useReducedMotion();
  const on = seen || reduced;
  const rows: [string, number][] = [
    ["Rules", c.scores.rules],
    ["Model", c.scores.model],
    ["Graph", c.scores.graph],
  ];
  return (
    <section className="relative card p-4" aria-label={`Score: rules ${c.scores.rules}, model ${c.scores.model}, graph ${c.scores.graph}, combined ${c.scores.combined}`}>
      <RegMarks />
      <Label n="04">Score</Label>
      <div ref={ref} className="mt-3 space-y-2">
        {rows.map(([k, v], i) => (
          <div key={k} className="flex items-center gap-3">
            <span className="w-14 text-[13px] text-ink-2">{k}</span>
            <span className="relative h-3 flex-1 overflow-hidden rounded-[2px] bg-paper-sunk">
              <motion.span
                className="absolute inset-y-0 left-0 w-full bg-ink"
                style={{ transformOrigin: "left" }}
                initial={{ scaleX: reduced ? v : 0 }}
                animate={{ scaleX: on ? v : 0 }}
                transition={{ delay: reduced ? 0 : i * 0.35, duration: reduced ? 0 : 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              />
            </span>
            <span className="t-data w-9 text-right">{v.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-baseline justify-between border-t border-ink pt-2">
        <span className="font-medium">Combined</span>
        <span className="bignum text-[28px] leading-none text-signal">{on ? <Odometer value={c.scores.combined.toFixed(2)} startOnView={false} /> : "0.00"}</span>
      </div>
    </section>
  );
}

function ConfirmModal({ open, c, onClose, onConfirm }: { open: boolean; c: CaseFile; onClose: () => void; onConfirm: (cat: string, conf: string, publish: boolean) => void }) {
  const [cat, setCat] = useState(c.categories[0]);
  const [conf, setConf] = useState("high");
  const [publish, setPublish] = useState(true);
  return (
    <Modal open={open} onClose={onClose} title={`${c.confirmLabel}: ${c.target}`} label={`CASE ${c.id}`}>
      <div className="space-y-4">
        <label className="block">
          <span className="t-label text-ink-2">Category</span>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-ink bg-paper-raised px-3">
            {c.categories.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend className="t-label text-ink-2">Confidence</legend>
          <div className="mt-1 flex gap-4">
            {["high", "med"].map((x) => (
              <label key={x} className="flex items-center gap-2">
                <input type="radio" name="conf" checked={conf === x} onChange={() => setConf(x)} className="accent-[var(--ink)]" />
                {x === "high" ? "High" : "Medium"}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-start gap-3 rounded-md border border-ledger/40 bg-ledger-soft/50 p-3">
          <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} className="mt-1 accent-[var(--ledger)]" />
          <span>
            <span className="font-medium">Publish to shared registry</span>
            <span className="t-small block text-ink-2">Keyed hash only. Other institutions see the hash, the category and your seal, never the customer.</span>
          </span>
        </label>
        {conf === "high" && publish && <p className="t-small text-ink-2">High-confidence entries go to the regulator&apos;s co-sign queue.</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => onConfirm(cat, conf, publish)}>
            Confirm and sign
          </Button>
        </div>
      </div>
    </Modal>
  );
}

const DISMISS = ["Known customer pattern (salary, shop, family)", "Duplicate of an older alert", "Customer verified by phone", "Data error"];
function DismissModal({ open, onClose, onDismiss }: { open: boolean; onClose: () => void; onDismiss: (r: string) => void }) {
  const [r, setR] = useState(DISMISS[0]);
  return (
    <Modal open={open} onClose={onClose} title="Mark as false alarm" label="LABEL · TRAINS THE NEXT ROUND">
      <fieldset className="space-y-2">
        <legend className="t-label mb-1 text-ink-2">Reason</legend>
        {DISMISS.map((x) => (
          <label key={x} className="flex items-center gap-2">
            <input type="radio" name="dismiss" checked={r === x} onChange={() => setR(x)} className="accent-[var(--ink)]" />
            {x}
          </label>
        ))}
      </fieldset>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={() => onDismiss(r)}>
          Save label
        </Button>
      </div>
    </Modal>
  );
}
