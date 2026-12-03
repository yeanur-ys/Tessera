"use client";
// §3.2 A · "the network sees the ring". Tiles fall into three institutions' grids,
// one tile turns red, red spreads along hidden links into B and C (100% → 60% → 36%),
// then the boxes fade so the fragments read as one picture.
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/api";
import { useReducedMotion, useSequence } from "@/motion/hooks";

const STEPS = [650, 950, 1550, 2150, 2750, 3300];
const LABEL = "ONE RING · THREE INSTITUTIONS";

export function MosaicHero() {
  const h = api.hero();
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const p = useSequence(STEPS, run, !reduced);
  const done = p >= STEPS.length;

  const hopOf = useMemo(() => {
    const m = new Map<number, number>([[h.origin, 0]]);
    for (const l of h.links) if (!m.has(l.to)) m.set(l.to, l.hop);
    return m;
  }, [h]);
  const center = (i: number) => ({ x: h.tiles[i].x + h.tile / 2, y: h.tiles[i].y + h.tile / 2 });

  // typed label
  const [typed, setTyped] = useState(reduced ? LABEL.length : 0);
  useEffect(() => {
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTyped(LABEL.length);
      return;
    }
    if (p < 6) {
      setTyped(0);
      return;
    }
    let i = 0;
    const t = setInterval(() => {
      i++;
      setTyped(i);
      if (i >= LABEL.length) clearInterval(t);
    }, 28);
    return () => clearInterval(t);
  }, [p, reduced]);

  const pad = 12;
  const vb = `${-pad} ${-30} ${h.width + pad * 2} ${h.height + 30 + 34}`;

  return (
    <figure
      className="relative w-full"
      onMouseEnter={() => {
        if (done && !reduced) setRun((r) => r + 1);
      }}
    >
      <svg viewBox={vb} className="w-full" role="img" aria-label="Animation: one tile in Institution A turns red; the red spreads along links into Institutions B and C. No single bank sees the ring; together they do.">
        {/* institution boxes */}
        {h.boxes.map((b) => (
          <motion.g key={b.id} initial={{ opacity: 0 }} animate={{ opacity: p >= 1 && p < 6 ? 1 : 0 }} transition={{ duration: 0.4 }}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke="var(--ink-3)" strokeWidth={0.8} strokeDasharray="3 2.5" rx={2} />
            <text x={b.x} y={b.y - 6} fontFamily="var(--font-plex-mono)" fontSize={6.5} letterSpacing={0.6} fill="var(--ink-2)">
              {b.label}
            </text>
          </motion.g>
        ))}

        {/* links (hidden until red travels along them) */}
        {h.links.map((l, i) => {
          const a = center(l.from);
          const b = center(l.to);
          const mx = (a.x + b.x) / 2;
          const my = Math.min(a.y, b.y) - 14 - (i % 3) * 5;
          const on = p >= 2 + l.hop;
          return (
            <motion.path
              key={i}
              d={`M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`}
              fill="none"
              stroke="var(--signal)"
              strokeWidth={1}
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: on ? 1 : 0, opacity: on ? h.decay[l.hop - 1] : 0 }}
              transition={{ duration: reduced ? 0 : 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            />
          );
        })}

        {/* tiles */}
        {h.tiles.map((t) => {
          const hop = hopOf.get(t.i);
          const red = hop !== undefined && p >= 2 + hop;
          const isOrigin = t.i === h.origin;
          return (
            <motion.rect
              key={t.i}
              x={t.x}
              y={t.y}
              width={h.tile}
              height={h.tile}
              rx={2}
              initial={reduced ? false : { opacity: 0, y: -26 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: red && isOrigin && !reduced ? [1.35, 1] : 1,
              }}
              transition={{
                opacity: { duration: 0.25, delay: t.d + (t.i / h.tiles.length) * 0.35 },
                y: { duration: 0.35, delay: t.d + (t.i / h.tiles.length) * 0.35, ease: [0.2, 0.8, 0.2, 1] },
                scale: { duration: 0.18 },
              }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              fill={red ? "var(--signal)" : "var(--paper-raised)"}
              fillOpacity={red ? h.decay[hop!] : 1}
              stroke={red ? "var(--signal)" : "var(--ink)"}
              strokeWidth={0.9}
            />
          );
        })}

        {/* typed label */}
        <text x={h.width / 2} y={h.height + 26} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontWeight={500} fontSize={8} letterSpacing={1.2} fill="var(--ink)">
          {LABEL.slice(0, typed)}
          {typed > 0 && typed < LABEL.length && <tspan fill="var(--signal)">▍</tspan>}
        </text>
      </svg>
      <figcaption className="sr-only">One ring across three institutions. Hover to replay.</figcaption>
    </figure>
  );
}
