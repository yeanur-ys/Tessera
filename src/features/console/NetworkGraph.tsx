"use client";
// §3.2 E · Network graph. Local view: each institution's nodes inside its own dashed box.
// Network view: the boxes move apart and fade, the nodes spring into one connected layout,
// and the cross-institution links draw on. Filters fade nodes to 15% so nothing jumps.
import { animate, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Lock, Search } from "lucide-react";
import { api, type GraphNode } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { NodeShape, GraphLegend } from "@/components/viz/CaseGraph";
import { FilterChip, Label, Segmented, StatusChip, Toggle } from "@/components/ui/primitives";
import { useReducedMotion } from "@/motion/hooks";
import { cn } from "@/lib/format";

const KINDS = ["wallet", "device", "agent", "sim"];

export function NetworkGraph() {
  const g = api.graph();
  const { complete } = useDemo();
  const reduced = useReducedMotion();
  const [view, setView] = useState<"local" | "network">("local");
  const [p, setP] = useState(0);
  const [kinds, setKinds] = useState<string[]>(KINDS);
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [depth, setDepth] = useState(1);
  const [sel, setSel] = useState<string>("W-1043");
  const [q, setQ] = useState("");

  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("node");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (n && g.nodes.some((x) => x.id === n)) setSel(n);
  }, [g.nodes]);

  useEffect(() => {
    const to = view === "network" ? 1 : 0;
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setP(to);
      return;
    }
    const ctl = animate(p, to, { type: "spring", stiffness: 90, damping: 18, onUpdate: setP });
    return () => ctl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, reduced]);

  const pos = (n: GraphNode) => ({ x: n.local.x + (n.network.x - n.local.x) * p, y: n.local.y + (n.network.y - n.local.y) * p });
  const byId = useMemo(() => new Map(g.nodes.map((n) => [n.id, n])), [g.nodes]);
  const edges = g.edges.filter((e) => !e.cross || view === "network");

  const within = useMemo(() => {
    const m = new Map<string, number>([[sel, 0]]);
    let frontier = [sel];
    for (let d = 1; d <= depth; d++) {
      const next: string[] = [];
      for (const id of frontier)
        for (const e of edges) {
          const o = e.s === id ? e.t : e.t === id ? e.s : null;
          if (o && !m.has(o)) {
            m.set(o, d);
            next.push(o);
          }
        }
      frontier = next;
    }
    return m;
  }, [sel, depth, edges]);

  const matches = (n: GraphNode) => kinds.includes(n.kind) && (!onlyFlagged || n.flagged) && (!q || n.label.toLowerCase().includes(q.toLowerCase()) || n.id.toLowerCase().includes(q.toLowerCase()));
  const selected = byId.get(sel)!;
  const crossCount = g.edges.filter((e) => e.cross).length;

  const boxShift: Record<string, number> = { A: -80, B: 0, C: 80 };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="t-title">Network graph</h1>
          <p className="t-small text-ink-2">
            {g.nodes.length} nodes across Institutions A, B and C. {view === "local" ? "Each bank alone sees fragments." : `${crossCount} links only the network can see.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="t-label text-ink-3">View</span>
          <Segmented
            label="Graph view"
            value={view}
            onChange={(v) => {
              setView(v);
              if (v === "network") complete("a-network");
            }}
            options={[
              { v: "local", label: "Local view" },
              { v: "network", label: "Network view ⇄" },
            ]}
          />
        </div>
      </div>

      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-md border border-line bg-paper-raised px-3 py-2">
        <label className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find node" aria-label="Find node" className="h-8 w-40 rounded-md border border-line bg-paper-sunk pl-8 pr-2 font-mono text-[12px]" />
        </label>
        <span className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Node types">
          {KINDS.map((k) => (
            <FilterChip key={k} active={kinds.includes(k)} onClick={() => setKinds((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]))}>
              {k === "sim" ? "SIM" : k}
            </FilterChip>
          ))}
        </span>
        <label className="flex items-center gap-2 text-[13px] text-ink-2">
          <Toggle checked={onlyFlagged} onChange={setOnlyFlagged} label="Only flagged" /> Only flagged
        </label>
        <label className="flex items-center gap-2 text-[13px] text-ink-2">
          Hop depth
          <input type="range" min={1} max={3} step={1} value={depth} onChange={(e) => setDepth(+e.target.value)} className="ink-range w-24" aria-valuetext={`${depth} hops`} />
          <span className="t-data w-3">{depth}</span>
        </label>
        <span className="ml-auto">
          <GraphLegend />
        </span>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
        <div className="card overflow-hidden p-2">
          <svg viewBox={`0 0 ${g.width} ${g.height}`} className="w-full" role="img" aria-label={`Network graph, ${view} view. Selected ${selected.label}, ${within.size - 1} nodes within ${depth} hops.`}>
            {/* institution boxes */}
            {Object.entries(g.boxes).map(([id, b]) => (
              <motion.g key={id} style={{ x: boxShift[id] * p, opacity: 1 - p }}>
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={6} fill="var(--paper-sunk)" stroke="var(--ink)" strokeDasharray="5 4" strokeWidth={1} />
                <text x={b.x + 12} y={b.y + 20} fontFamily="var(--font-plex-mono)" fontSize={11} letterSpacing={0.8} fill="var(--ink-2)">
                  {b.label}
                </text>
              </motion.g>
            ))}
            {p > 0.5 && (
              <text x={g.width / 2} y={16} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={11} letterSpacing={1} fill="var(--ink-2)" opacity={(p - 0.5) * 2}>
                NETWORK VIEW · ONE PICTURE
              </text>
            )}

            {/* edges */}
            {edges.map((e, i) => {
              const a = byId.get(e.s)!;
              const b = byId.get(e.t)!;
              const pa = pos(a);
              const pb = pos(b);
              const inRing = within.has(e.s) && within.has(e.t);
              const faded = !(matches(a) && matches(b));
              return (
                <motion.line
                  key={`${e.s}-${e.t}`}
                  x1={pa.x}
                  y1={pa.y}
                  x2={pb.x}
                  y2={pb.y}
                  stroke={e.cross ? "var(--ledger)" : inRing ? "var(--ink)" : "var(--ink-3)"}
                  strokeWidth={inRing ? 1.8 : 1}
                  strokeDasharray={e.cross ? "5 3" : undefined}
                  initial={e.cross && !reduced ? { pathLength: 0 } : false}
                  animate={{ pathLength: 1, opacity: faded ? 0.15 : 1 }}
                  transition={{ pathLength: { duration: 0.6, delay: 0.3 + i * 0.01 }, opacity: { duration: 0.2 } }}
                />
              );
            })}

            {/* hop rings around selected */}
            {[...within.entries()].map(([id, d]) => {
              const n = byId.get(id)!;
              const ps = pos(n);
              return (
                <motion.circle
                  key={`ring-${id}`}
                  cx={ps.x}
                  cy={ps.y}
                  fill="none"
                  stroke="var(--ledger)"
                  strokeWidth={d === 0 ? 2 : 1.25}
                  initial={reduced ? false : { r: 4, opacity: 0 }}
                  animate={{ r: d === 0 ? 20 : 15, opacity: d === 0 ? 1 : 0.85 - d * 0.15 }}
                  transition={{ delay: reduced ? 0 : d * 0.15, duration: 0.25 }}
                />
              );
            })}

            {/* nodes */}
            {g.nodes.map((n) => {
              const ps = pos(n);
              const m = matches(n);
              const isSel = n.id === sel;
              return (
                <g
                  key={n.id}
                  transform={`translate(${ps.x},${ps.y})`}
                  style={{ opacity: m ? 1 : 0.15, transition: "opacity 200ms", cursor: "pointer" }}
                  onClick={() => setSel(n.id)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel(n.id)}
                  tabIndex={m ? 0 : -1}
                  role="button"
                  aria-label={`${n.kind} ${n.label}, institution ${n.inst}${n.flagged ? ", flagged" : ""}`}
                  aria-pressed={isSel}
                >
                  <NodeShape kind={n.kind} r={isSel ? 10 : 8} fill={n.flagged ? "var(--signal)" : "var(--paper-raised)"} stroke={n.flagged ? "var(--signal)" : n.inst === "A" ? "var(--ink)" : "var(--ledger)"} strokeWidth={1.5} />
                  <text y={21} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={11} fill={n.inst === "A" ? "var(--ink-2)" : "var(--ledger)"}>
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="t-small flex items-center gap-2 border-t border-line px-2 pt-2 text-ink-2">
            <Lock size={13} aria-hidden className="text-ledger" />
            Other institutions&apos; nodes appear as keyed hashes. You never see their customers&apos; details.
          </p>
        </div>

        {/* side panel */}
        <aside className="card space-y-4 p-4" aria-live="polite">
          <Label n="01">Selected node</Label>
          <div className="flex items-center gap-3">
            <svg width="30" height="30" viewBox="-15 -15 30 30" aria-hidden>
              <NodeShape kind={selected.kind} r={9} fill={selected.flagged ? "var(--signal)" : "var(--paper-raised)"} stroke={selected.flagged ? "var(--signal)" : "var(--ink)"} />
            </svg>
            <div>
              <p className={cn("t-data text-[15px]", selected.inst !== "A" && "text-ledger")}>{selected.label}</p>
              <p className="t-small text-ink-2">
                {selected.kind === "sim" ? "SIM" : selected.kind} · Institution {selected.inst}
              </p>
            </div>
          </div>
          {selected.flagged ? <StatusChip kind="scam" label="Flagged" /> : <StatusChip kind="safe" label="No flags" />}
          {selected.inst === "A" ? (
            <dl className="space-y-1 text-[13px]">
              {selected.area && (
                <div className="flex justify-between">
                  <dt className="text-ink-2">Area</dt>
                  <dd>{selected.area}</dd>
                </div>
              )}
              {selected.opened && (
                <div className="flex justify-between">
                  <dt className="text-ink-2">Opened</dt>
                  <dd>{selected.opened}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-2">Links ({view})</dt>
                <dd className="num">{edges.filter((e) => e.s === sel || e.t === sel).length}</dd>
              </div>
              {selected.note && <p className="t-small pt-1 text-ink-2">{selected.note}</p>}
            </dl>
          ) : (
            <p className="t-small rounded-md border border-ledger/30 bg-ledger-soft/50 p-2 text-ink-2">Keyed hash only. Institution {selected.inst} holds the customer details and decides what to do with a hold request.</p>
          )}
          <div>
            <Label n="02">Within {depth} hop{depth > 1 ? "s" : ""}</Label>
            <p className="bignum mt-1 text-[28px] leading-none">{within.size - 1}</p>
            <p className="t-small text-ink-2">
              nodes · {[...within.keys()].filter((id) => byId.get(id)?.flagged && id !== sel).length} flagged · {new Set([...within.keys()].map((id) => byId.get(id)?.inst)).size} institution(s)
            </p>
          </div>
          <div>
            <Label n="03">Recent</Label>
            <ol className="mt-2 space-y-1.5 border-l border-ink pl-3 text-[13px]">
              {selected.inst === "A" ? (
                <>
                  <li>
                    <span className="t-data text-ink-2">10:24</span> {selected.flagged ? "Cash-out declined at gate" : "Normal activity"}
                  </li>
                  <li>
                    <span className="t-data text-ink-2">09:12</span> Login from {selected.kind === "wallet" ? "known device" : "—"}
                  </li>
                  {selected.opened && (
                    <li>
                      <span className="t-data text-ink-2">{selected.opened}</span> Opened
                    </li>
                  )}
                </>
              ) : (
                <li>
                  <span className="t-data text-ink-2">10:15</span> Registry match shared by Institution {selected.inst}
                </li>
              )}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
