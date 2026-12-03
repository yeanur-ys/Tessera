"use client";
// §3.2 C · sparkline draws left → right (800 ms), then the last point pulses.
import { line as d3line, area as d3area, curveMonotoneX } from "d3-shape";
import { scaleLinear } from "d3-scale";
import { motion } from "framer-motion";
import { useId, type ReactNode } from "react";
import { useInViewOnce, useReducedMotion } from "@/motion/hooks";
import { Odometer } from "./Odometer";
import { RegMarks } from "./primitives";
import { cn } from "@/lib/format";

export function Sparkline({
  data,
  width = 120,
  height = 28,
  tone = "var(--ink)",
  hatched = false,
}: {
  data: number[];
  width?: number;
  height?: number;
  tone?: string;
  hatched?: boolean;
}) {
  const [ref, seen] = useInViewOnce<SVGSVGElement>();
  const reduced = useReducedMotion();
  const pid = useId().replace(/:/g, "");
  const x = scaleLinear().domain([0, data.length - 1]).range([2, width - 4]);
  const min = Math.min(...data);
  const max = Math.max(...data);
  const y = scaleLinear().domain([min, max === min ? min + 1 : max]).range([height - 3, 3]);
  const d = d3line<number>()
    .x((_, i) => x(i))
    .y((v) => y(v))
    .curve(curveMonotoneX)(data)!;
  const a = d3area<number>()
    .x((_, i) => x(i))
    .y0(height)
    .y1((v) => y(v))
    .curve(curveMonotoneX)(data)!;
  const last = data.length - 1;
  const on = seen || reduced;
  return (
    <svg ref={ref} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="overflow-visible">
      {hatched && (
        <>
          <defs>
            <pattern id={`h-${pid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke={tone} strokeWidth="1" opacity="0.35" />
            </pattern>
          </defs>
          <motion.path d={a} fill={`url(#h-${pid})`} initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: 0.6, duration: 0.3 }} />
        </>
      )}
      <motion.path
        d={d}
        fill="none"
        stroke={tone}
        strokeWidth={1.5}
        strokeLinecap="round"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: on ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.8, ease: [0.2, 0.8, 0.2, 1] }}
      />
      {on && (
        <>
          <circle cx={x(last)} cy={y(data[last])} r={2.5} fill={tone} />
          {!reduced && <circle cx={x(last)} cy={y(data[last])} r={2.5} fill="none" stroke={tone} className="animate-dot-pulse" style={{ animationDelay: "0.8s" }} />}
        </>
      )}
    </svg>
  );
}

export function KpiTile({
  label,
  value,
  sub,
  spark,
  tone,
  marks = true,
  className,
  children,
}: {
  label: ReactNode;
  value: string;
  sub?: ReactNode;
  spark?: number[];
  tone?: string;
  marks?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("relative bg-paper-raised px-4 py-3", className)}>
      {marks && <RegMarks />}
      <p className="t-label text-ink-2">{label}</p>
      <p className="bignum mt-1 text-[28px] leading-[34px] text-ink">
        <Odometer value={value} />
      </p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <span className="t-small text-ink-2">{sub}</span>
        {spark && <Sparkline data={spark} tone={tone} width={84} height={22} />}
      </div>
      {children}
    </div>
  );
}
