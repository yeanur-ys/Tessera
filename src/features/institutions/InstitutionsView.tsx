"use client";
import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { SiteNav, SiteFooter } from "@/components/layout/SiteChrome";
import { Button, Label, RegMarks, Stamp } from "@/components/ui/primitives";
import { Bank } from "@/components/ui/Pictograms";
import { useReducedMotion, useSequence } from "@/motion/hooks";
import { PricingCalculator } from "./PricingCalculator";
import { ApiPreview } from "./ApiPreview";
import { cn } from "@/lib/format";

export function InstitutionsView() {
  return (
    <>
      <SiteNav />
      <main id="main" className="mx-auto max-w-[1280px] px-4 md:px-6">
        <Hero />
        <WhatYouGet />
        <Joining />
        <section className="mt-24 grid gap-8 md:grid-cols-12" aria-labelledby="api">
          <div className="md:col-span-4">
            <Label n="03">
              <span id="api">Integration</span>
            </Label>
            <h2 className="t-title mt-2">Three calls from your core system.</h2>
            <p className="mt-3 text-ink-2">Score each event at the gate, publish a confirmed mule, ask the network to hold money. Responses are designed to come back in under 50 ms at the gate.</p>
            <p className="t-small mt-3 text-ink-3">Sample text only. The API is built in the next phase.</p>
          </div>
          <div className="md:col-span-8">
            <ApiPreview />
          </div>
        </section>
        <section className="mt-24" aria-labelledby="price">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <Label n="04">
                <span id="price">Pricing</span>
              </Label>
              <h2 className="t-title mt-2">Priced per protected account.</h2>
              <p className="mt-3 text-ink-2">Change the numbers to match your book. The arithmetic is shown under the result.</p>
            </div>
            <div className="md:col-span-8">
              <PricingCalculator />
            </div>
          </div>
        </section>
        <OtherRevenue />
        <Pilot />
      </main>
      <SiteFooter />
    </>
  );
}

/* Hero mosaic: a new tile slides into the gap, and only then does a red tile elsewhere show. */
function JoinMosaic() {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const step = useSequence([500, 1300], run, !reduced);
  const COLS = 6;
  const ROWS = 4;
  const GAP = 15;
  const RED = 8;
  const S = 22;
  const P = 6;
  return (
    <svg
      viewBox={`0 0 ${COLS * (S + P) + 60} ${ROWS * (S + P)}`}
      className="w-full max-w-[360px]"
      role="img"
      aria-label="A new tile slides into the mosaic; once it joins, a red tile elsewhere becomes visible."
      onMouseEnter={() => step >= 2 && setRun((r) => r + 1)}
    >
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const c = i % COLS;
        const r = Math.floor(i / COLS);
        if (i === GAP) return <rect key={i} x={c * (S + P)} y={r * (S + P)} width={S} height={S} rx={3} fill="none" stroke="var(--ink-3)" strokeDasharray="3 3" />;
        const red = i === RED && step >= 2;
        return (
          <motion.rect
            key={i}
            x={c * (S + P)}
            y={r * (S + P)}
            width={S}
            height={S}
            rx={3}
            fill={red ? "var(--signal)" : "var(--paper-raised)"}
            stroke={red ? "var(--signal)" : "var(--ink)"}
            strokeWidth={1.25}
            animate={red && !reduced ? { scale: [1.35, 1] } : { scale: 1 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            transition={{ duration: 0.18 }}
          />
        );
      })}
      <motion.g initial={false} animate={{ x: step >= 1 ? 0 : 60 + 40, opacity: step >= 1 ? 1 : 0.9 }} transition={{ type: "spring", stiffness: 160, damping: 18 }}>
        <rect x={(GAP % COLS) * (S + P)} y={Math.floor(GAP / COLS) * (S + P)} width={S} height={S} rx={3} fill="var(--ledger-soft)" stroke="var(--ledger)" strokeWidth={1.5} />
        <text x={(GAP % COLS) * (S + P) + S / 2} y={Math.floor(GAP / COLS) * (S + P) + 15} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={10} fontWeight={600} fill="var(--ledger)">
          D
        </text>
      </motion.g>
    </svg>
  );
}

function Hero() {
  return (
    <section className="relative mt-6 grid items-center gap-10 border-y border-ink py-14 md:grid-cols-12">
      <RegMarks />
      <div className="md:col-span-8">
        <p className="t-label text-ink-3">For banks, MFS providers and telcos</p>
        <h1 className="t-display-l mt-3 max-w-[16ch]">Join the network. Keep your data.</h1>
        <p className="mt-5 max-w-[38rem] text-[17px] leading-[28px] text-ink-2">
          Each member runs its own Tessera node inside its own walls. Members share keyed hashes of confirmed mules and model updates, never customers. The more institutions join, the more of each ring becomes visible.
        </p>
      </div>
      <div className="md:col-span-4">
        <JoinMosaic />
        <p className="t-small mt-3 text-ink-2">Institution D joins. A mule that only D had seen now shows up for everyone.</p>
      </div>
    </section>
  );
}

function WhatYouGet() {
  const callouts = [
    { y: 92, title: "Risk engine", text: "Scores every event at five gates: onboard, login, add money, send, cash-out." },
    { y: 182, title: "Shared registry & graph", text: "Confirmed mules as keyed hashes, co-signed by the regulator. Linked wallets across members." },
    { y: 272, title: "Federated model updates", text: "Your model learns from everyone's patterns. Only Δ updates leave the building." },
  ];
  return (
    <section className="mt-24" aria-labelledby="get">
      <Label n="01">
        <span id="get">What you get</span>
      </Label>
      <h2 className="t-title mt-2 max-w-xl">One node, inside your building.</h2>
      <div className="mt-8 overflow-x-auto">
        <svg viewBox="0 0 980 360" className="w-full min-w-[720px]" role="img" aria-label="A Tessera node inside a bank building, with three parts: risk engine, shared registry and graph, federated model updates.">
          <defs>
            <pattern id="roof-h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--ink)" strokeWidth="1" />
            </pattern>
          </defs>
          {/* building */}
          <path d="M40 70 L250 14 L460 70 Z" fill="url(#roof-h)" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="52" y="70" width="396" height="12" fill="none" stroke="var(--ink)" strokeWidth="1.5" />
          {[78, 150, 350, 422].map((x) => (
            <path key={x} d={`M${x} 82 V320`} stroke="var(--ink)" strokeWidth="1.5" />
          ))}
          <path d="M30 320 H470 M20 336 H480" stroke="var(--ink)" strokeWidth="1.5" />
          <rect x="180" y="43" width="140" height="18" fill="var(--paper)" stroke="var(--ink)" />
          <text x="250" y="56" textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize="11" letterSpacing="1.2" fill="var(--ink)">
            YOUR INSTITUTION
          </text>
          {/* node */}
          <rect x="166" y="96" width="168" height="210" rx="6" fill="var(--paper-raised)" stroke="var(--ink)" strokeWidth="1.5" />
          <rect x="166" y="96" width="168" height="210" rx="6" fill="none" stroke="var(--ink-3)" strokeDasharray="3 3" transform="translate(6 6) scale(0.965)" style={{ transformOrigin: "250px 201px" }} />
          <text x="250" y="116" textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize="10" letterSpacing="1" fill="var(--ink-2)">
            TESSERA NODE
          </text>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(184 ${130 + i * 56})`}>
              <rect width="132" height="42" rx="4" fill={i === 1 ? "var(--ledger-soft)" : "var(--paper-sunk)"} stroke={i === 1 ? "var(--ledger)" : "var(--ink)"} />
              <text x="12" y="26" fontFamily="var(--font-plex-mono)" fontSize="11" fill={i === 1 ? "var(--ledger)" : "var(--ink)"}>
                {["risk engine", "registry · graph", "model · Δ"][i]}
              </text>
            </g>
          ))}
          {/* callouts */}
          {callouts.map((c, i) => (
            <g key={c.title}>
              <circle cx="316" cy={151 + i * 56} r="3" fill="var(--ink)" />
              <path d={`M316 ${151 + i * 56} H520 L540 ${c.y}`} fill="none" stroke="var(--ink)" strokeWidth="1" />
              <text x="552" y={c.y - 4} fontFamily="var(--font-plex-sans)" fontSize="16" fontWeight="600" fill="var(--ink)">
                {String(i + 1).padStart(2, "0")} · {c.title}
              </text>
              <foreignObject x="552" y={c.y + 4} width="410" height="60">
                <p className="text-[14px] leading-[20px] text-ink-2">{c.text}</p>
              </foreignObject>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}

function Joining() {
  const steps = [
    ["Sign the consortium agreement", "Data-sharing rules, liability and the regulator's role, in one document."],
    ["Run a Tessera node", "On your servers or your cloud tenancy. Your keys, your logs."],
    ["Connect your event stream", "Send events to the node's /v1/score at each gate."],
    ["30 days in shadow mode, then live", "Scores are logged, not enforced, until you trust the numbers."],
  ];
  return (
    <section className="mt-24" aria-labelledby="join">
      <Label n="02">
        <span id="join">How joining works</span>
      </Label>
      <div className="relative mt-10">
        <svg className="absolute inset-x-0 top-[18px] hidden h-10 w-full md:block" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden>
          <path d="M40 20 C 200 0, 300 40, 400 20 S 650 0, 720 20 S 900 40, 960 20" fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className="relative grid gap-8 md:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="relative flex gap-4 md:block">
              <span className={cn("relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink font-mono text-[14px] font-semibold", i === 3 ? "bg-ink text-paper" : "bg-paper-raised")}>{i + 1}</span>
              <div className="md:mt-4">
                <p className="t-heading">{t}</p>
                <p className="t-small mt-1 max-w-[16rem] text-ink-2">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function OtherRevenue() {
  return (
    <section className="mt-24 grid gap-8 border-t border-line pt-10 md:grid-cols-12" aria-labelledby="other">
      <div className="md:col-span-4">
        <Label n="05">
          <span id="other">Other revenue</span>
        </Label>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 md:col-span-8">
        <div className="flex gap-4">
          <Bank size={36} className="shrink-0 text-ink" />
          <div>
            <p className="t-heading">Telco SIM-misuse intelligence</p>
            <p className="t-small mt-1 text-ink-2">Operators get keyed-hash alerts on SIMs used by mule rings and supply SIM-change signals in return.</p>
          </div>
        </div>
        <div className="flex gap-4">
          <Bank size={36} hatch className="shrink-0 text-ink" />
          <div>
            <p className="t-heading">Regulator and donor-funded pilots</p>
            <p className="t-small mt-1 text-ink-2">A first pilot with three members, funded as financial-inclusion and anti-fraud infrastructure.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pilot() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", org: "", type: "MFS provider", email: "" });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };
  return (
    <section className="mt-24" aria-labelledby="pilot">
      <div className="print relative grid gap-8 rounded-md bg-paper-raised p-6 md:grid-cols-12 md:p-10">
        <div className="md:col-span-5">
          <Label n="06">
            <span id="pilot">Request a pilot</span>
          </Label>
          <h2 className="t-title mt-2">Three institutions are enough to start.</h2>
          <p className="mt-3 text-ink-2">Tell us who you are. This mockup doesn&apos;t send the form anywhere.</p>
        </div>
        <div className="md:col-span-7">
          {sent ? (
            <div className="flex flex-col items-start gap-4 py-6" role="status">
              <Stamp tone="held" size="lg">
                Received
              </Stamp>
              <p className="text-[17px]">Thank you{form.name ? `, ${form.name}` : ""}. In the real product, the team would reply within two working days.</p>
              <p className="t-small text-ink-3">Nothing was sent: this is a static Round 1 mockup.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["name", "Your name", "text"],
                  ["org", "Institution", "text"],
                  ["email", "Work email", "email"],
                ] as const
              ).map(([k, l, t]) => (
                <label key={k} className={cn("block", k === "email" && "sm:col-span-2")}>
                  <span className="t-label text-ink-2">{l}</span>
                  <input
                    required
                    type={t}
                    value={form[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                    className="mt-1 h-10 w-full rounded-md border border-ink bg-paper px-3 text-[15px]"
                  />
                </label>
              ))}
              <label className="block sm:col-span-2">
                <span className="t-label text-ink-2">Type</span>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mt-1 h-10 w-full rounded-md border border-ink bg-paper px-3">
                  {["MFS provider", "Bank", "Telco", "Regulator", "Donor / development partner"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <div className="sm:col-span-2">
                <Button variant="primary" type="submit" icon={Check}>
                  Request a pilot
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
