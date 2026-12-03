"use client";
// §3.2 L · Pricing calculator. Two bars on a ruled baseline (cost in ink, prevented loss in green)
// that spring as inputs change; the return multiple rolls.
import { motion } from "framer-motion";
import { useState } from "react";
import { Odometer } from "@/components/ui/Odometer";
import { RegMarks } from "@/components/ui/primitives";
import { groupIN, tk, tkShort } from "@/lib/format";
import { motionTokens } from "@/motion/tokens";

function NumField({ label, value, onChange, prefix, note, decimals = false }: { label: string; value: number; onChange: (v: number) => void; prefix?: string; note?: string; decimals?: boolean }) {
  const [text, setText] = useState(decimals ? value.toFixed(2) : groupIN(value));
  return (
    <label className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[1fr_200px_110px]">
      <span className="text-[14px]">{label}</span>
      <span className="flex h-10 items-center rounded-md border border-ink bg-paper px-3 focus-within:outline-2 focus-within:outline-ledger">
        {prefix && <span className="t-data mr-1 text-ink-2">{prefix}</span>}
        <input
          inputMode="decimal"
          value={text}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d.]/g, "");
            setText(e.target.value);
            const v = parseFloat(raw);
            if (!isNaN(v)) onChange(v);
          }}
          onBlur={() => setText(decimals ? value.toFixed(2) : groupIN(value))}
          className="t-data w-full bg-transparent text-[15px] outline-none"
        />
      </span>
      <span className="t-label text-ink-3">{note}</span>
    </label>
  );
}

export function PricingCalculator() {
  const [accounts, setAccounts] = useState(5000000);
  const [price, setPrice] = useState(0.5);
  const [cases, setCases] = useState(6);
  const [loss, setLoss] = useState(11000);
  const [uplift, setUplift] = useState(40);

  const cost = accounts * price;
  const prevented = (accounts / 10000) * cases * loss * (uplift / 100);
  const ret = cost > 0 ? prevented / cost : 0;
  const max = Math.max(cost, prevented, 1);

  return (
    <div className="relative rounded-md border border-ink bg-paper-raised p-5 md:p-6">
      <RegMarks />
      <div className="space-y-3">
        <NumField label="Protected accounts" value={accounts} onChange={setAccounts} />
        <NumField label="Price per account / month" value={price} onChange={setPrice} prefix="Tk" decimals note="placeholder" />
        <NumField label="Fraud cases per 10k accounts / month" value={cases} onChange={setCases} note="placeholder" />
        <NumField label="Average loss per case" value={loss} onChange={setLoss} prefix="Tk" />
        <label className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[1fr_200px_110px]">
          <span className="text-[14px]">Detection uplift</span>
          <span className="flex items-center gap-3">
            <input type="range" min={5} max={80} step={5} value={uplift} onChange={(e) => setUplift(+e.target.value)} className="ink-range flex-1" aria-valuetext={`${uplift}%`} />
            <span className="t-data w-10 text-right">{uplift}%</span>
          </span>
          <span className="t-label text-ink-3">placeholder</span>
        </label>
      </div>

      <div className="mt-6 border-t border-ink pt-5" aria-live="polite">
        <div className="ruled space-y-3 py-1">
          {(
            [
              ["Monthly Tessera cost", cost, "var(--ink)"],
              ["Est. monthly loss prevented", prevented, "var(--held)"],
            ] as const
          ).map(([l, v, c]) => (
            <div key={l} className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[220px_130px_1fr]">
              <span className="text-[14px] text-ink-2">{l}</span>
              <span className="t-data text-[15px] font-medium">{tkShort(v)}</span>
              <span className="relative h-5 border-l border-ink">
                <motion.span className="absolute inset-y-0 left-0 w-full origin-left" style={{ background: c }} initial={false} animate={{ scaleX: v / max }} transition={motionTokens.softSpring} />
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-baseline gap-4">
          <span className="text-[14px] text-ink-2">Return</span>
          <span className="bignum text-[44px] leading-none">
            ~<Odometer value={ret.toFixed(1)} startOnView={false} />×
          </span>
        </div>
        <details className="mt-4 rounded-md border border-line bg-paper px-3 py-2">
          <summary className="cursor-pointer text-[14px] font-medium">How we calculate</summary>
          <div className="t-data mt-2 space-y-1 text-[12.5px] text-ink-2">
            <p>
              cost = {groupIN(accounts)} accounts × {tk(price, 2)} = {tk(cost)}
            </p>
            <p>
              prevented = {groupIN(accounts)} ÷ 10,000 × {cases} cases × {tk(loss)} × {uplift}% = {tk(Math.round(prevented))}
            </p>
            <p>return = prevented ÷ cost = {ret.toFixed(2)}×</p>
            <p className="pt-1 font-sans text-[12.5px]">Tk 11,000 ≈ Tk 92.60 crore reported lost ÷ 81,423 cases (Bangladesh Bank, 2025). The other defaults are placeholders.</p>
          </div>
        </details>
        <p className="t-small mt-3 text-ink-3">Illustrative assumptions. Pricing will be validated in institution interviews.</p>
      </div>
    </div>
  );
}
