"use client";
import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { api } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { Button, Label } from "@/components/ui/primitives";
import { useReducedMotion } from "@/motion/hooks";

type Preset = ReturnType<typeof api.numbers>[number];

export function CheckNumber() {
  const presets = api.numbers();
  const { complete } = useDemo();
  const [q, setQ] = useState("");
  const [result, setResult] = useState<{ p: Preset | null; query: string; k: number } | null>(null);

  const run = (value: string) => {
    const digits = value.replace(/\D/g, "");
    const last4 = digits.slice(-4) || value.slice(-4);
    const p = presets.find((x) => x.digits === last4) ?? null;
    setResult({ p, query: p?.number ?? value, k: Date.now() });
    if (p?.digits === "4821") complete("c-check");
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) run(q.trim());
  };

  return (
    <div className="px-4 py-4">
      <Label n="01">Check a number before you pay</Label>
      <form onSubmit={onSubmit} className="mt-3 flex gap-2">
        <label className="sr-only" htmlFor="num">
          Phone number
        </label>
        <input
          id="num"
          inputMode="tel"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="01X XXXX XXXX"
          className="h-10 min-w-0 flex-1 rounded-md border border-ink bg-paper-raised px-3 font-mono text-[14px] placeholder:text-ink-3"
        />
        <Button variant="primary" icon={Search} type="submit" aria-label="Check">
          Check
        </Button>
      </form>
      <p className="t-label mt-4 text-ink-3">Or tap one</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {presets.map((p) => (
          <button key={p.number} onClick={() => run(p.number)} className="pressable rounded-full border border-line bg-paper-raised px-3 py-1 font-mono text-[12px] hover:border-ink">
            {p.number}
          </button>
        ))}
      </div>

      <div className="mt-6" aria-live="polite">
        {result && <Result key={result.k} p={result.p} query={result.query} />}
      </div>

      <p className="t-small mt-8 border-t border-line pt-3 text-ink-3">
        The answer comes from the shared registry as a count. It never says which institutions flagged a number.
      </p>
    </div>
  );
}

function Result({ p, query }: { p: Preset | null; query: string }) {
  const reduced = useReducedMotion();
  const n = p?.institutions ?? 0;
  if (!p || n === 0)
    return (
      <div className="card p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className="mt-0.5 text-held" aria-hidden />
          <div>
            <p className="font-medium">
              No reports for <span className="t-data">{query}</span>
            </p>
            <p className="t-small text-ink-2">That doesn&apos;t prove a number is safe. Never share a code (OTP) or PIN with anyone.</p>
          </div>
        </div>
      </div>
    );
  return (
    <div className="print rounded-md bg-paper-raised p-4">
      <div className="flex items-center gap-4">
        <div className="flex gap-1.5" aria-hidden style={{ perspective: 400 }}>
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="block h-7 w-7 rounded-[4px] border border-ink"
              initial={reduced ? false : { rotateY: 0, backgroundColor: "var(--paper-sunk)" }}
              animate={{ rotateY: i < n ? 180 : 0, backgroundColor: i < n ? "var(--signal)" : "var(--paper-sunk)", borderColor: i < n ? "var(--signal)" : "var(--ink)" }}
              transition={{ delay: 0.15 + i * 0.25, duration: 0.3 }}
            />
          ))}
        </div>
        <p className="t-data text-ink-2">{p.number}</p>
      </div>
      <p className="mt-3 text-[16px] leading-[26px]">
        Flagged by <strong className="text-signal">{n} institution{n > 1 ? "s" : ""}</strong> since <strong>{p.since}</strong> · <em className="not-italic text-ink-2">{p.category}</em>.
      </p>
      <p className="t-small mt-1 text-ink-2">
        {p.reports} people reported it. Don&apos;t send money or share codes with this number.
      </p>
    </div>
  );
}
