"use client";
// §3.2 I · Threshold trade-off. Legitimate events (ink outline) and fraud events (red hatched)
// on one 0–1 axis. Dragging a threshold fills caught fraud solid red and stepped-up real
// customers amber; results come from the precomputed lookup in thresholds.json.
import { useState } from "react";
import { scaleLinear } from "d3-scale";
import { RotateCcw, Save } from "lucide-react";
import { api } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { Button, Label, Toggle } from "@/components/ui/primitives";
import { useTween } from "@/motion/hooks";
import { tkShort, cn } from "@/lib/format";

const W = 720;
const H = 250;
const PAD = { l: 36, r: 16, t: 30, b: 34 };

const RULES = [
  { id: "r1", name: "New wallet → large send within 1 h", detail: "wallet < 48 h old, send > Tk 20,000", hits: 412, on: true },
  { id: "r2", name: "Device has > 5 wallets in 24 h", detail: "device fingerprint, any institution via registry", hits: 96, on: true },
  { id: "r3", name: "Cash-out within 10 min of receiving > Tk 50,000", detail: "strictest gate", hits: 271, on: true },
  { id: "r4", name: "SIM changed < 24 h before PIN reset", detail: "operator SIM-change signal", hits: 58, on: true },
  { id: "r5", name: "Agent cash-outs > 3× usual in 1 h", detail: "per-agent baseline, 28 days", hits: 33, on: true },
  { id: "r6", name: "Night send to new payee > Tk 20,000", detail: "00:00–05:00", hits: 1204, on: false },
];

export function Rules() {
  const th = api.thresholds();
  const { toast } = useDemo();
  const [stepUp, setStepUp] = useState(th.draft.stepUp);
  const [decline, setDecline] = useState(th.draft.decline);
  const [rules, setRules] = useState(RULES);
  const [prompt, setPrompt] = useState("আপনাকে কি কেউ এই টাকা পাঠাতে বলছে?");

  const key = (s: number, d: number) => `${s.toFixed(2)}|${d.toFixed(2)}`;
  const res = th.results[key(stepUp, decline)];
  const live = th.results[key(th.live.stepUp, th.live.decline)];
  const fraud = useTween(res.fraudStopped);
  const legit = useTween(res.legitSteppedUp);
  const loss = useTween(res.lossPrevented);
  const delta = Math.round(res.fraudStopped - live.fraudStopped);

  const setS = (v: number) => {
    const x = Math.round(v * 20) / 20;
    setStepUp(x);
    if (x >= decline) setDecline(Math.min(1, Math.round((x + 0.05) * 20) / 20));
  };
  const setD = (v: number) => {
    const x = Math.round(v * 20) / 20;
    setDecline(x);
    if (x <= stepUp) setStepUp(Math.max(0.05, Math.round((x - 0.05) * 20) / 20));
  };

  const x = scaleLinear().domain([0, 1]).range([PAD.l, W - PAD.r]);
  const maxL = Math.max(...th.bins.map((b) => b.legit));
  const maxF = Math.max(...th.bins.map((b) => b.fraud));
  const plotH = H - PAD.t - PAD.b;
  const hL = (v: number) => Math.sqrt(v / maxL) * plotH;
  const hF = (v: number) => Math.sqrt(v / maxF) * plotH;
  const base = H - PAD.b;

  // legit outline as a step path
  const legitPath = th.bins.map((b, i) => `${i === 0 ? `M${x(b.from)},${base}` : ""} L${x(b.from)},${base - hL(b.legit)} L${x(b.to)},${base - hL(b.legit)}`).join(" ") + ` L${x(1)},${base}`;

  const summary = `Step-up at ${stepUp.toFixed(2)}, decline at ${decline.toFixed(2)}. Fraud stopped ${res.fraudStopped}%, real customers stepped up ${res.legitSteppedUp.toFixed(1)}%, loss prevented ${tkShort(res.lossPrevented, 1)}.`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="t-title">Rules &amp; thresholds</h1>
        <p className="t-small max-w-2xl text-ink-2">Where to draw the line between stopping fraud and bothering real customers. Results replay last week&apos;s scored events; nothing is scored in the browser.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <section className="card space-y-5 p-4 xl:col-span-8" aria-describedby="th-sum">
          <p id="th-sum" className="sr-only">
            {summary}
          </p>
          {/* sliders */}
          <div className="space-y-2">
            {(
              [
                ["Step-up", stepUp, setS, "var(--amber)", "text-[#8a5a0a]"],
                ["Decline", decline, setD, "var(--signal)", "text-signal"],
              ] as const
            ).map(([label, v, set, , cls]) => (
              <label key={label} className="grid grid-cols-[80px_1fr_48px] items-center gap-3">
                <span className={cn("t-label", cls)}>{label}</span>
                <input type="range" min={0.05} max={label === "Step-up" ? 0.95 : 1} step={0.05} value={v} onChange={(e) => set(+e.target.value)} className="ink-range w-full" aria-valuetext={v.toFixed(2)} />
                <span className="t-data text-right text-[15px]">{v.toFixed(2)}</span>
              </label>
            ))}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label>Score distribution · {th.window}</Label>
              <span className="flex items-center gap-4 text-[12px] text-ink-2">
                <span className="flex items-center gap-1.5">
                  <i className="inline-block h-3 w-4 border border-ink" /> legitimate
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="hatch inline-block h-3 w-4 border border-signal text-signal" /> fraud
                </span>
              </span>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" aria-hidden>
              <defs>
                <pattern id="fraud-h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="6" stroke="var(--signal)" strokeWidth="1.2" />
                </pattern>
              </defs>
              {/* legit fills: amber when at or above step-up */}
              {th.bins.map((b) => (
                <rect
                  key={`l${b.from}`}
                  x={x(b.from)}
                  y={base - hL(b.legit)}
                  width={x(b.to) - x(b.from)}
                  height={hL(b.legit)}
                  style={{ fill: b.from >= stepUp - 1e-9 ? "var(--amber)" : "transparent", fillOpacity: 0.55, transition: "fill 200ms" }}
                />
              ))}
              <path d={legitPath} fill="none" stroke="var(--ink)" strokeWidth={1.5} strokeLinejoin="miter" />
              {/* fraud: hatched, solid red where caught */}
              {th.bins.map((b) => {
                const caught = b.from >= stepUp - 1e-9;
                return (
                  <g key={`f${b.from}`}>
                    <rect x={x(b.from) + 1} y={base - hF(b.fraud)} width={x(b.to) - x(b.from) - 2} height={hF(b.fraud)} fill="url(#fraud-h)" stroke="var(--signal)" strokeWidth={1} />
                    <rect x={x(b.from) + 1} y={base - hF(b.fraud)} width={x(b.to) - x(b.from) - 2} height={hF(b.fraud)} style={{ fill: "var(--signal)", opacity: caught ? 0.85 : 0, transition: "opacity 200ms" }} />
                  </g>
                );
              })}
              {/* axis */}
              <line x1={x(0)} x2={x(1)} y1={base} y2={base} stroke="var(--ink)" strokeWidth={1.25} />
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <g key={t}>
                  <line x1={x(t)} x2={x(t)} y1={base} y2={base + 5} stroke="var(--ink)" />
                  <text x={x(t)} y={base + 18} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={11} fill="var(--ink-2)">
                    {t.toFixed(t === 0 || t === 1 ? 1 : 2)}
                  </text>
                </g>
              ))}
              {/* thresholds */}
              {(
                [
                  [stepUp, "step-up", "var(--amber)", "4 3"],
                  [decline, "decline", "var(--signal)", undefined],
                ] as const
              ).map(([v, l, c, dash]) => (
                <g key={l} style={{ transform: `translateX(${x(v)}px)`, transition: "transform 120ms ease-out" }}>
                  <line x1={0} x2={0} y1={PAD.t - 12} y2={base} stroke={c} strokeWidth={2} strokeDasharray={dash} />
                  <text x={4} y={PAD.t - 16} fontFamily="var(--font-plex-mono)" fontSize={11} fill={c}>
                    {l}
                  </text>
                </g>
              ))}
            </svg>
            <p className="t-small text-ink-3">Bar height is √count, each group scaled to its own peak, so the thin tails stay visible. {groupTotals(th.totals)}</p>
          </div>

          {/* results */}
          <div className="border-t border-ink pt-4">
            <Label>If these settings had run last week</Label>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="bignum text-[36px] leading-[40px] text-signal">
                  {fraud.toFixed(0)}%{" "}
                  <span className={cn("t-data align-middle text-[13px]", delta > 0 ? "text-held" : delta < 0 ? "text-signal" : "text-ink-3")}>
                    {delta > 0 ? `▲${delta}` : delta < 0 ? `▼${-delta}` : "±0"}
                  </span>
                </p>
                <p className="t-small text-ink-2">fraud stopped (vs live)</p>
              </div>
              <div>
                <p className="bignum text-[36px] leading-[40px] text-[#8a5a0a]">{legit.toFixed(1)}%</p>
                <p className="t-small text-ink-2">real customers stepped up</p>
              </div>
              <div>
                <p className="bignum text-[36px] leading-[40px] text-held">{tkShort(loss, 1)}</p>
                <p className="t-small text-ink-2">loss prevented</p>
              </div>
            </div>
            <p className="t-small mt-3 text-ink-2">
              Declined outright: {res.fraudDeclined}% of fraud · {res.legitDeclined}% of real customers. Live settings: step-up {th.live.stepUp.toFixed(2)}, decline {th.live.decline.toFixed(2)}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="primary" icon={Save} onClick={() => toast("Draft saved. It goes live after a second analyst approves, then 7 days in shadow mode.", "success")}>
                Save as draft
              </Button>
              <Button
                variant="ghost"
                icon={RotateCcw}
                onClick={() => {
                  setStepUp(th.live.stepUp);
                  setDecline(th.live.decline);
                }}
              >
                Reset to live
              </Button>
            </div>
          </div>
        </section>

        <div className="space-y-5 xl:col-span-4">
          <section className="card p-4">
            <Label n="02">Step-up message · Bangla, editable</Label>
            <div className="mx-auto mt-4 w-[230px] rounded-[26px] border-[1.5px] border-ink bg-paper-raised p-2 shadow-[3px_3px_0_var(--ink)]">
              <div className="dashed-inset rounded-[20px] bg-paper px-3 pb-4 pt-6">
                <p className="t-label text-center text-[9px] text-ink-3">Send Tk 47,250 · step-up</p>
                <textarea
                  lang="bn"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={3}
                  aria-label="Step-up question in Bangla"
                  className="mt-2 w-full resize-none rounded-md border border-transparent bg-transparent text-center font-bn-display text-[18px] leading-[28px] hover:border-line focus:border-ink"
                />
                <div className="mt-2 grid gap-1.5">
                  <span lang="bn" className="rounded-md border border-ink bg-paper-raised py-1.5 text-center font-bn text-[13px]">
                    হ্যাঁ, কেউ বলছে
                  </span>
                  <span lang="bn" className="rounded-md bg-ink py-1.5 text-center font-bn text-[13px] text-paper">
                    না, আমি নিজেই পাঠাচ্ছি
                  </span>
                </div>
              </div>
            </div>
            <p className="t-small mt-3 text-center text-ink-2">&ldquo;Is someone asking you to send this money?&rdquo; · Yes, someone is · No, I&apos;m sending it myself</p>
          </section>

          <section className="card p-4">
            <Label n="03">Named rules</Label>
            <ul className="mt-2 divide-y divide-line">
              {rules.map((r) => (
                <li key={r.id} className="flex items-start gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-[14px] leading-[20px]", !r.on && "text-ink-3")}>{r.name}</p>
                    <p className="t-small text-ink-3">
                      {r.detail} · <span className="num">{r.hits}</span> hits / 7 d
                    </p>
                  </div>
                  <Toggle checked={r.on} label={r.name} onChange={(v) => setRules((x) => x.map((y) => (y.id === r.id ? { ...y, on: v } : y)))} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function groupTotals(t: { legit: number; fraud: number }) {
  return `${t.legit.toLocaleString("en-IN")} legitimate and ${t.fraud.toLocaleString("en-IN")} confirmed-fraud events.`;
}
