"use client";
// §5.4.1 · Side-by-side money flow on one time axis: the shop wallet (many small payments in,
// slow and steady, no quick cash-out) vs a confirmed mule (a few large payments, cashed out in minutes).
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import type { FlowPoint } from "@/api";
import { useInViewOnce, useReducedMotion } from "@/motion/hooks";
import { tk } from "@/lib/format";

const W = 640;
const H = 118;
const PAD = { l: 12, r: 12 };
const MID = 62;

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
}
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function Panel({ label, series, axis, t, max, mule }: { label: string; series: FlowPoint[]; axis: { from: number; to: number }; t: number; max: number; mule: boolean }) {
  const x = (m: number) => PAD.l + ((m - axis.from) / (axis.to - axis.from)) * (W - PAD.l - PAD.r);
  const h = (a: number) => 4 + Math.sqrt(a / max) * 46;
  const ins = series.filter((p) => p.dir === "in");
  const outs = series.filter((p) => p.dir === "out");
  const firstIn = ins[0]?.t ?? 0;
  const firstOut = outs[0]?.t ?? 0;
  const sumIn = ins.reduce((a, p) => a + p.amount, 0);
  const sumOut = outs.reduce((a, p) => a + p.amount, 0);
  const gap = Math.round(firstOut - firstIn);
  const gapTxt = gap >= 90 ? `${Math.floor(gap / 60)} h ${gap % 60} min` : `${gap} min`;
  const stat = `${ins.length} in · median ${tk(median(ins.map((p) => p.amount)))} · ${outs.length} out${outs.length ? `, first ${gapTxt} after the first payment` : ""}`;
  return (
    <figure className="rounded-md border border-line bg-paper-raised p-3">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="t-data font-medium">{label}</span>
        <span className="t-small text-ink-2">{stat}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" aria-hidden>
        <line x1={PAD.l} x2={W - PAD.r} y1={MID} y2={MID} stroke="var(--ink)" strokeWidth={1} />
        {series.map((p, i) => {
          const on = p.t <= t;
          const xx = x(p.t);
          const hh = h(p.amount);
          const out = p.dir === "out";
          return (
            <line
              key={i}
              x1={xx}
              x2={xx}
              y1={MID}
              y2={out ? MID + hh : MID - hh}
              stroke={out ? (mule ? "var(--signal)" : "var(--ink-2)") : "var(--ink)"}
              strokeWidth={out ? 3 : mule ? 3 : 1.2}
              style={{ opacity: on ? 1 : 0, transition: "opacity 120ms" }}
            />
          );
        })}
        <line x1={x(t)} x2={x(t)} y1={6} y2={H - 6} stroke="var(--ledger)" strokeWidth={1} strokeDasharray="3 2" opacity={t < axis.to ? 1 : 0} />
        <text x={PAD.l} y={12} fontFamily="var(--font-plex-mono)" fontSize={9} fill="var(--ink-3)">
          IN · {tk(sumIn)}
        </text>
        <text x={PAD.l} y={H - 4} fontFamily="var(--font-plex-mono)" fontSize={9} fill={mule ? "var(--signal)" : "var(--ink-3)"}>
          OUT · {tk(sumOut)}
        </text>
      </svg>
    </figure>
  );
}

export function FlowCompare({ shop, mule, axis }: { shop: { label: string; series: FlowPoint[] }; mule: { label: string; series: FlowPoint[] }; axis: { from: number; to: number } }) {
  const reduced = useReducedMotion();
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const [t, setT] = useState(reduced ? axis.to : axis.from);
  const [run, setRun] = useState(0);
  const raf = useRef(0);
  const max = Math.max(...shop.series.map((p) => p.amount), ...mule.series.map((p) => p.amount));

  useEffect(() => {
    if (!seen) return;
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setT(axis.to);
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 4500);
      setT(Math.round(axis.from + (axis.to - axis.from) * p));
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [seen, run, reduced, axis]);

  const ticks = [];
  for (let m = axis.from; m <= axis.to; m += 120) ticks.push(m);

  return (
    <div ref={ref} className="space-y-2" aria-describedby="flow-sum">
      <p id="flow-sum" className="sr-only">
        Shop wallet: {shop.series.filter((p) => p.dir === "in").length} small payments in through the day and one transfer out in the evening. Mule wallet: {mule.series.filter((p) => p.dir === "in").length} large payments in between 10:02 and 10:19, then three cash-outs within 22 minutes.
      </p>
      <div className="flex items-center justify-between">
        <p className="t-data text-ink-2">
          Same day, same axis · <span className="text-ledger">{hhmm(t)}</span>
        </p>
        <button onClick={() => setRun((r) => r + 1)} className="inline-flex items-center gap-1 text-[12px] text-ink-2 hover:text-ink">
          <RotateCcw size={12} aria-hidden /> Replay
        </button>
      </div>
      <Panel label={shop.label} series={shop.series} axis={axis} t={t} max={max} mule={false} />
      <Panel label={mule.label} series={mule.series} axis={axis} t={t} max={max} mule />
      <div className="relative mx-3 h-4">
        {ticks.map((m) => (
          <span key={m} className="t-data absolute -translate-x-1/2 text-[11px] text-ink-3" style={{ left: `${((m - axis.from) / (axis.to - axis.from)) * 100}%` }}>
            {hhmm(m)}
          </span>
        ))}
      </div>
      <p className="t-small text-ink-3">Tick height is √amount on a shared scale. Up = money in, down = money out.</p>
    </div>
  );
}
