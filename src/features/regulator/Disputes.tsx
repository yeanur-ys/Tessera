"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { api, type Dispute } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { FlowCompare } from "@/components/viz/FlowCompare";
import { Button, Label, Seal, Stamp, StatusChip } from "@/components/ui/primitives";
import { cn } from "@/lib/format";

function useStatus() {
  const { s } = useDemo();
  return (d: Dispute) => {
    const dec = s.decisions[d.id];
    if (dec) return dec.decision === "retract" ? { kind: "retracted", label: "Retracted" } : dec.decision === "uphold" ? { kind: "upheld", label: undefined } : { kind: "evidence", label: undefined };
    return { kind: d.status === "new" ? "new" : d.status, label: undefined };
  };
}

export function Disputes() {
  const { disputes } = api.disputes();
  const status = useStatus();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="t-title">Disputes</h1>
        <p className="t-small max-w-2xl text-ink-2">People who think they were flagged by mistake. Each dispute points at one registry entry. You can uphold it, retract it with a signed entry, or ask for more evidence.</p>
      </div>
      <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-paper-raised">
        {disputes.map((d) => {
          const st = status(d);
          return (
            <li key={d.id}>
              <Link href={`/regulator/disputes/${d.id}/`} className={cn("grid items-center gap-x-5 gap-y-1 px-4 py-3 hover:bg-paper-sunk md:grid-cols-[72px_1fr_140px_96px_170px_20px]", d.id === "D-118" && "bg-amber-soft/30")}>
                <span className="t-data font-medium">{d.id}</span>
                <span className="min-w-0">
                  <span className="block truncate">&ldquo;{d.quote}&rdquo;</span>
                  <span className="t-small block text-ink-2">
                    {d.filer} · {d.area} · filed {d.filed}
                  </span>
                </span>
                <span className="flex items-center gap-2 text-[13px] text-ink-2">
                  <Seal letter={d.via} size={20} /> via Inst. {d.via}
                </span>
                <span className="t-data text-ink-2">#{d.entry}</span>
                <span>
                  <StatusChip kind={st.kind} label={st.label} />
                </span>
                <ArrowRight size={16} className="hidden text-ink-3 md:block" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DisputeDetail({ id }: { id: string }) {
  const d = api.dispute(id)!;
  const axis = api.disputes().axis;
  const { s, decide, complete, toast } = useDemo();
  const status = useStatus();
  const dec = s.decisions[id];
  const [choice, setChoice] = useState<"uphold" | "retract" | "evidence">("retract");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState(false);
  const entry = api.registry().entries.find((e) => e.no === d.entry);
  const st = status(d);
  const closed = !!dec || d.status === "upheld";

  const submit = () => {
    if (reason.trim().length < 8) {
      setErr(true);
      return;
    }
    const no = decide(id, choice, reason.trim(), d.entry);
    if (id === "D-118") complete("r-dispute");
    if (choice === "retract") toast(`Retraction #${no} signed by Regulator. Original #${d.entry} kept for audit.`, "success");
    else if (choice === "uphold") toast(`Flag #${d.entry} upheld. The filer is told why.`);
    else toast(`Asked Institution ${d.via} for more evidence. Dispute stays open.`);
  };

  return (
    <div className="space-y-5">
      <Link href="/regulator/disputes/" className="inline-flex items-center gap-1 text-[13px] text-ink-2 hover:text-ink">
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Disputes
      </Link>
      <header className="print relative flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md bg-paper-raised px-5 py-4">
        <div>
          <p className="t-label text-ink-3">
            Dispute {d.id} · against entry #{d.entry} · filed {d.filed}
          </p>
          <h1 className="t-title">
            {d.filer}, {d.area}
          </h1>
        </div>
        <StatusChip kind={st.kind} label={st.label} />
        <div className="absolute right-6 top-1/2 -translate-y-1/2">
          {dec?.decision === "retract" && (
            <Stamp tone="held" size="lg">
              Retracted
            </Stamp>
          )}
          {(dec?.decision === "uphold" || (!dec && d.status === "upheld")) && (
            <Stamp tone="ledger" size="lg" slam={!!dec}>
              Upheld
            </Stamp>
          )}
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <section className="card p-4">
            <Label n="01">The complaint</Label>
            <blockquote className="mt-2 flex gap-3">
              <Quote size={18} className="mt-1 shrink-0 text-ink-3" aria-hidden />
              <p className="font-display text-[20px] leading-[30px]" style={{ fontVariationSettings: '"SOFT" 50, "opsz" 72' }}>
                {d.quote}
              </p>
            </blockquote>
            <p className="t-small mt-2 text-ink-2">Filed through Institution {d.via}. The filer&apos;s identity stays with Institution {d.via}; you see the wallet only as a keyed hash.</p>
          </section>

          <section className="card p-4">
            <Label n="02">Evidence behind the flag</Label>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[13px]">
              <span className="t-data text-ledger">{entry?.subject ?? "hmac:—"}</span>
              <span className="text-ink-2">
                {d.category} · {d.conf} confidence · flagged by
              </span>
              <Seal letter={entry?.by ?? d.via} size={20} />
            </div>
            <ul className="mt-3 space-y-1.5">
              {d.evidence.map((e) => (
                <li key={e} className="flex gap-2 text-[14px]">
                  <span className="text-ink-3" aria-hidden>
                    ▸
                  </span>
                  {e}
                </li>
              ))}
            </ul>
          </section>

          {d.flows && (
            <section className="card p-4">
              <Label n="03">Shop wallet vs a real mule</Label>
              <div className="mt-3">
                <FlowCompare shop={d.flows.shop} mule={d.flows.mule} axis={axis} />
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4">
          <section className="card sticky top-[104px] p-4">
            <Label n={d.flows ? "04" : "03"}>Decision</Label>
            {closed ? (
              <div className="mt-3 space-y-3">
                <p className="font-medium">{dec ? (dec.decision === "retract" ? "Flag retracted" : dec.decision === "uphold" ? "Flag upheld" : "More evidence requested") : "Flag upheld"}</p>
                <p className="t-small text-ink-2">Reason: {dec?.reason ?? d.decision?.reason}</p>
                {dec?.decision === "retract" && dec.entry && (
                  <div className="rounded-md border border-held/40 bg-held-soft p-3">
                    <p className="flex items-center gap-2 text-[14px]">
                      <Seal letter="R" size={22} press /> Retraction <span className="t-data">#{dec.entry}</span> signed by Regulator.
                    </p>
                    <p className="t-small mt-1 text-ink-2">Original #{d.entry} kept for audit, struck through.</p>
                    <Link href={`/console/registry/#entry-${dec.entry}`} className="t-small mt-2 inline-block text-ledger underline">
                      See it in the registry
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <fieldset className="space-y-2">
                  <legend className="sr-only">Decision</legend>
                  {(
                    [
                      ["retract", "Retract flag", "Signs a retraction entry. The original stays, struck through."],
                      ["uphold", "Uphold flag", "The flag stands; the filer is told why."],
                      ["evidence", "Ask for more evidence", "Keeps the dispute open for 7 days."],
                    ] as const
                  ).map(([v, l, help]) => (
                    <label key={v} className={cn("flex cursor-pointer gap-3 rounded-md border p-3", choice === v ? "border-ink bg-paper-raised shadow-[2px_2px_0_var(--ink)]" : "border-line")}>
                      <input type="radio" name="decision" checked={choice === v} onChange={() => setChoice(v)} className="mt-1 accent-[var(--ink)]" />
                      <span>
                        <span className="block font-medium">{l}</span>
                        <span className="t-small block text-ink-2">{help}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <label className="block">
                  <span className="t-label text-ink-2">Reason (required)</span>
                  <textarea
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      setErr(false);
                    }}
                    rows={3}
                    aria-invalid={err}
                    aria-describedby="reason-err"
                    placeholder={d.id === "D-118" ? "e.g. Many small local payments, no quick cash-out. Matches a shop, not a mule." : "Why you decided this"}
                    className={cn("mt-1 w-full rounded-md border bg-paper-sunk px-3 py-2 text-[14px] placeholder:text-ink-3", err ? "border-signal" : "border-line focus:border-ink")}
                  />
                  {err && (
                    <span id="reason-err" className="t-small text-signal">
                      Write a reason of at least a few words. It goes into the audit log.
                    </span>
                  )}
                </label>
                {d.id === "D-118" && !reason && (
                  <button className="t-small text-ledger underline" onClick={() => setReason("Many small local payments through the day and no quick cash-out. This is a shop, not a mule.")}>
                    Use a suggested reason
                  </button>
                )}
                <Button variant="primary" className="w-full" onClick={submit}>
                  Sign decision
                </Button>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
