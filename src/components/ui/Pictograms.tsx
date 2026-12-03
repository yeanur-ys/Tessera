"use client";
// §2.6 Ink pictograms: 1.5 px stroke, no fills except hatching.
import { motion } from "framer-motion";
import { useInViewOnce, useReducedMotion } from "@/motion/hooks";

type P = { size?: number; className?: string };
const sw = 1.5;

export function Person({ size = 40, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={sw} aria-hidden>
      <circle cx="20" cy="13" r="6" />
      <path d="M8 34c0-7 5.4-11 12-11s12 4 12 11" strokeLinecap="round" />
    </svg>
  );
}

export function Shop({ size = 40, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={sw} aria-hidden>
      <path d="M4 15l4-7h24l4 7" strokeLinejoin="round" />
      <path d="M4 15c0 2 2 3.5 4 3.5s4-1.5 4-3.5c0 2 2 3.5 4 3.5s4-1.5 4-3.5c0 2 2 3.5 4 3.5s4-1.5 4-3.5c0 2 2 3.5 4 3.5s4-1.5 4-3.5" />
      <path d="M7 19v15h26V19M16 34v-9h8v9" />
    </svg>
  );
}

export function Bank({ size = 40, className, hatch = false }: P & { hatch?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={sw} aria-hidden>
      {hatch && (
        <>
          <defs>
            <pattern id="bank-h" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="0.75" />
            </pattern>
          </defs>
          <path d="M5 13L20 5l15 8z" fill="url(#bank-h)" stroke="none" />
        </>
      )}
      <path d="M5 13L20 5l15 8z" strokeLinejoin="round" />
      <path d="M9 16v13M20 16v13M31 16v13M4 33h32M6 29h28" />
    </svg>
  );
}

export function Phone({ size = 40, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={sw} aria-hidden>
      <rect x="11" y="4" width="18" height="32" rx="3" />
      <path d="M17 8h6M18 32h4" strokeLinecap="round" />
    </svg>
  );
}

export function WalletPic({ size = 40, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={sw} aria-hidden>
      <path d="M6 12h26a2 2 0 012 2v18a2 2 0 01-2 2H8a2 2 0 01-2-2V12zM6 12l20-6v6" strokeLinejoin="round" />
      <rect x="24" y="19" width="10" height="7" rx="1.5" />
      <circle cx="28" cy="22.5" r="1" fill="currentColor" />
    </svg>
  );
}

export function Ledger({ size = 40, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={sw} aria-hidden>
      <rect x="7" y="5" width="26" height="30" rx="2" />
      <path d="M11 5v30M15 12h14M15 17h14M15 22h10M15 27h12" />
    </svg>
  );
}

export function SealPic({ size = 40, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={sw} aria-hidden>
      <circle cx="20" cy="18" r="11" />
      <circle cx="20" cy="18" r="8" strokeDasharray="1.5 1.5" strokeWidth="1" />
      <path d="M14 27l-3 9 5-2 3 4 1-9M26 27l3 9-5-2-3 4" strokeLinejoin="round" />
    </svg>
  );
}

/** Banknote: a rectangle with a circle (the video's style). */
export function Note({ x = 0, y = 0, color = "var(--ink)" }: { x?: number; y?: number; color?: string }) {
  return (
    <g transform={`translate(${x - 9},${y - 5.5})`}>
      <rect width="18" height="11" rx="1.5" fill="var(--paper-raised)" stroke={color} strokeWidth="1.25" />
      <circle cx="9" cy="5.5" r="2.4" fill="none" stroke={color} strokeWidth="1.1" />
    </g>
  );
}

/** §2.4 One wobbly hand-drawn underline, drawn on. Max one per page. */
export function HandUnderline({ width = 200, color = "var(--signal)", delay = 0.6 }: { width?: number; color?: string; delay?: number }) {
  const [ref, seen] = useInViewOnce<SVGSVGElement>();
  const reduced = useReducedMotion();
  const w = width;
  const d = `M2 8 C ${w * 0.18} 3, ${w * 0.32} 11, ${w * 0.5} 6 S ${w * 0.8} 3, ${w - 2} 7`;
  return (
    <svg ref={ref} width={w} height="14" viewBox={`0 0 ${w} 14`} className="pointer-events-none absolute -bottom-2 left-0 w-full" preserveAspectRatio="none" aria-hidden>
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: seen || reduced ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : delay, ease: [0.2, 0.8, 0.2, 1] }}
      />
    </svg>
  );
}

/** Small marker underline used under risky phrases in the customer app. */
export function MarkerLine({ draw, delay = 0 }: { draw: boolean; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <svg className="pointer-events-none absolute -bottom-[3px] left-0 h-[6px] w-full" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden>
      <motion.path
        d="M1 3.5 C 20 1.5, 40 5, 60 3 S 90 2, 99 3.5"
        fill="none"
        stroke="var(--signal)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: draw ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.35, delay: reduced ? 0 : delay }}
      />
    </svg>
  );
}
