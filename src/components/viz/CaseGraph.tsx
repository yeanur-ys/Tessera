"use client";
// §3.2 D · Case graph. Nodes spring out from the centre, edges draw on.
// "Spread risk": the confirmed node pulses red, a red dash travels each edge (500 ms per hop),
// and each next node fills red at reduced strength with a hop badge (hop 1 · 0.6).
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { CaseNode } from "@/api";
import { useReducedMotion } from "@/motion/hooks";

export const DECAY = [1, 0.6, 0.36, 0.22];
const W = 600;
const H = 360;

export function NodeShape({ kind, r = 9, fill, stroke, strokeWidth = 1.5 }: { kind: string; r?: number; fill: string; stroke: string; strokeWidth?: number }) {
  const common = { fill, stroke, strokeWidth };
  if (kind === "device") return <rect x={-r} y={-r} width={r * 2} height={r * 2} transform="rotate(45)" rx={1.5} {...common} />;
  if (kind === "agent") return <path d={`M0 ${-r * 1.2} L${r * 1.1} ${r * 0.8} L${-r * 1.1} ${r * 0.8} Z`} strokeLinejoin="round" {...common} />;
  if (kind === "sim") return <rect x={-r * 0.85} y={-r * 0.85} width={r * 1.7} height={r * 1.7} rx={1.5} {...common} />;
  return <circle r={r} {...common} />;
}

export function GraphLegend() {
  const items = [
    ["wallet", "wallet"],
    ["device", "device"],
    ["agent", "agent"],
    ["sim", "SIM"],
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-2">
      {items.map(([k, l]) => (
        <li key={k} className="flex items-center gap-1.5">
          <svg width="16" height="16" viewBox="-9 -9 18 18" aria-hidden>
            <NodeShape kind={k} r={5.5} fill="var(--paper-raised)" stroke="var(--ink)" strokeWidth={1.25} />
          </svg>
          {l}
        </li>
      ))}
    </ul>
  );
}

export function CaseGraph({
  nodes,
  edges,
  target,
  spreadKey,
  confirmed,
  onSpreadDone,
}: {
  nodes: CaseNode[];
  edges: string[][];
  target: string;
  spreadKey: number;
  confirmed: boolean;
  onSpreadDone?: () => void;
}) {
  const reduced = useReducedMotion();
  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const hops = useMemo(() => {
    const m = new Map<string, number>([[target, 0]]);
    let frontier = [target];
    let h = 0;
    while (frontier.length) {
      h++;
      const next: string[] = [];
      for (const id of frontier)
        for (const [a, b] of edges) {
          const o = a === id ? b : b === id ? a : null;
          if (o && !m.has(o)) {
            m.set(o, h);
            next.push(o);
          }
        }
      frontier = next;
    }
    return m;
  }, [edges, target]);
  const maxHop = Math.max(...hops.values());

  // spread state: highest hop reached so far (−1 = not spread)
  const [reached, setReached] = useState(-1);
  const [pulsing, setPulsing] = useState(-1);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    if (spreadKey === 0) return;
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReached(maxHop);
      onSpreadDone?.();
      return;
    }
    setReached(0);
    setPulsing(-1);
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let h = 1; h <= maxHop; h++) {
      timers.push(setTimeout(() => setPulsing(h), 250 + (h - 1) * 650));
      timers.push(setTimeout(() => setReached(h), 250 + (h - 1) * 650 + 500));
    }
    timers.push(setTimeout(() => { setPulsing(-1); onSpreadDone?.(); }, 250 + maxHop * 650 + 100));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spreadKey]);

  const neighbours = useMemo(() => {
    if (!hover) return null;
    const s = new Set([hover]);
    for (const [a, b] of edges) {
      if (a === hover) s.add(b);
      if (b === hover) s.add(a);
    }
    return s;
  }, [hover, edges]);

  const done = reached >= maxHop;
  const nodeRisk = (id: string) => {
    const h = hops.get(id);
    if (h === undefined || h > reached) return 0;
    return DECAY[Math.min(h, DECAY.length - 1)];
  };

  const summary = `Link graph with ${nodes.length} nodes. ${target} is the confirmed node. Risk spreads to ${[...hops.entries()]
    .filter(([, h]) => h > 0)
    .map(([id, h]) => `${byId.get(id)?.label} at hop ${h} (${DECAY[Math.min(h, 3)]})`)
    .join(", ")}.`;

  return (
    <div className="relative">
      <p id="graph-sum" className="sr-only">
        {summary}
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-describedby="graph-sum">
        {/* edges */}
        {edges.map(([a, b], i) => {
          const na = byId.get(a)!;
          const nb = byId.get(b)!;
          const hb = Math.max(hops.get(a) ?? 0, hops.get(b) ?? 0);
          const risk = done && reached >= 0 ? DECAY[Math.min(hb, 3)] : 0;
          const dim = neighbours && !(neighbours.has(a) && neighbours.has(b));
          const ha = hops.get(a) ?? 0;
          const hbb = hops.get(b) ?? 0;
          const from = ha <= hbb ? na : nb;
          const to = ha <= hbb ? nb : na;
          const cross = na.inst || nb.inst;
          return (
            <g key={i} style={{ opacity: dim ? 0.15 : 1, transition: "opacity 200ms" }}>
              <motion.line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={risk ? "var(--signal)" : cross ? "var(--ledger)" : "var(--ink)"}
                strokeOpacity={risk ? 0.35 + risk * 0.6 : 0.9}
                strokeDasharray={cross && !risk ? "4 3" : undefined}
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1, strokeWidth: risk ? 1 + risk * 3 : 1.2 }}
                transition={{ pathLength: { delay: 0.55 + i * 0.03, duration: 0.5 }, strokeWidth: { duration: 0.3 } }}
              />
              {pulsing === hb && pulsing > 0 && (
                <motion.line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  pathLength={1}
                  stroke="var(--signal)"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeDasharray="0.14 1"
                  initial={{ strokeDashoffset: 0.14 }}
                  animate={{ strokeDashoffset: -0.98 }}
                  transition={{ duration: 0.5, ease: "linear" }}
                />
              )}
            </g>
          );
        })}

        {/* nodes */}
        {nodes.map((n) => {
          const risk = nodeRisk(n.id);
          const h = hops.get(n.id) ?? 0;
          const isTarget = n.id === target;
          const lit = risk > 0 || (isTarget && confirmed);
          const dim = neighbours && !neighbours.has(n.id);
          return (
            <motion.g
              key={n.id}
              initial={reduced ? false : { x: W / 2 - n.x, y: H / 2 - n.y, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: dim ? 0.2 : 1 }}
              transition={{ type: "spring", stiffness: 140, damping: 18, opacity: { duration: 0.2 } }}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(n.id)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${n.kind} ${n.label}${lit ? `, risk ${risk || 1}` : ""}`}
              style={{ cursor: "default", outline: "none" }}
            >
              <g transform={`translate(${n.x},${n.y})`}>
                {isTarget && reached === 0 && !reduced && (
                  <motion.circle r={12} fill="none" stroke="var(--signal)" strokeWidth={2} initial={{ scale: 1, opacity: 0.9 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: 0.6, repeat: 1 }} />
                )}
                <motion.g animate={isTarget && reached === 0 && !reduced ? { scale: [1.35, 1] } : { scale: 1 }} transition={{ duration: 0.18 }}>
                  <NodeShape
                    kind={n.kind}
                    r={isTarget ? 11 : 9}
                    fill={lit ? "var(--signal)" : "var(--paper-raised)"}
                    stroke={lit ? "var(--signal)" : n.inst ? "var(--ledger)" : "var(--ink)"}
                    strokeWidth={isTarget ? 2 : 1.5}
                  />
                  {lit && risk < 1 && <NodeShape kind={n.kind} r={isTarget ? 11 : 9} fill="var(--paper-raised)" stroke="none" strokeWidth={0} />}
                  {lit && risk < 1 && <g opacity={risk}><NodeShape kind={n.kind} r={isTarget ? 11 : 9} fill="var(--signal)" stroke="var(--signal)" /></g>}
                </motion.g>
                <text y={n.kind === "agent" ? 24 : 23} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={10.5} fill={n.inst ? "var(--ledger)" : "var(--ink)"} fontWeight={isTarget ? 600 : 400}>
                  {n.label}
                </text>
                {n.note && (
                  <text y={35} textAnchor="middle" fontFamily="var(--font-plex-sans)" fontSize={9.5} fill="var(--ink-2)">
                    {n.note}
                  </text>
                )}
                <AnimatePresence>
                  {risk > 0 && h > 0 && (
                    <motion.g initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      <rect x={12} y={-24} width={58} height={14} rx={2} fill="var(--paper-raised)" stroke="var(--signal)" strokeWidth={0.75} />
                      <text x={41} y={-14} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={9} fill="var(--signal)">
                        hop {h} · {DECAY[Math.min(h, 3)]}
                      </text>
                    </motion.g>
                  )}
                </AnimatePresence>
              </g>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
