"use client";
// §3.2 K · node failure, and §3.2 F · federated learning rounds.
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { line as d3line } from "d3-shape";
import { scaleLinear } from "d3-scale";
import { Lock, Play } from "lucide-react";
import { api } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { Button, Label, RegMarks, Seal, Toggle } from "@/components/ui/primitives";
import { Odometer } from "@/components/ui/Odometer";
import { useInViewOnce, useReducedMotion } from "@/motion/hooks";
import { groupIN, cn } from "@/lib/format";

export function Health() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="t-title">Network health</h1>
        <p className="t-small max-w-2xl text-ink-2">Four nodes keep the registry. Any three can keep writing. Model updates travel between them; customer data never does.</p>
      </div>
      <NodeMap />
      <FedRounds />
    </div>
  );
}

/* ───────── K · node map ───────── */
const ECG = "M0 14 H18 L22 6 L26 22 L30 2 L34 14 H60 L64 8 L68 18 L72 14 H100";

function Heartbeat({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 100 24" className="h-6 w-full overflow-hidden" preserveAspectRatio="none" aria-hidden>
      {on ? (
        <g className="animate-ecg">
          <path d={ECG} fill="none" stroke="var(--held)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d={ECG} transform="translate(100 0)" fill="none" stroke="var(--held)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
      ) : (
        <path d="M0 14 H100" stroke="var(--ink-3)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

function NodeMap() {
  const h = api.health();
  const { registry, complete, toast } = useDemo();
  const height = registry().height;
  const [bOff, setBOff] = useState(false);
  const [bHeight, setBHeight] = useState(height);
  const wentOff = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!bOff) setBHeight(height);
  }, [height, bOff]);

  const toggle = (off: boolean) => {
    setBOff(off);
    if (off) {
      wentOff.current = true;
      setBHeight(h.offlineHeight);
      toast("Node B offline. Writes continue with 3 of 4.", "danger");
    } else {
      setBHeight(h.offlineHeight);
      setTimeout(() => setBHeight(height), 60);
      if (wentOff.current) complete("r-node");
      toast(`Node B back. Catching up #${groupIN(h.offlineHeight)} → #${groupIN(height)}.`, "success");
    }
  };

  // replication diagram positions
  const P: Record<string, [number, number]> = { A: [60, 40], B: [300, 40], C: [60, 150], R: [300, 150] };
  const pairs = [
    ["A", "B"],
    ["A", "C"],
    ["A", "R"],
    ["B", "C"],
    ["B", "R"],
    ["C", "R"],
  ];
  const up = bOff ? 3 : 4;

  return (
    <section className="space-y-4" aria-labelledby="nodes">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Label n="01">
          <span id="nodes">Node map</span>
        </Label>
        <label className="flex items-center gap-3 text-[14px]">
          <Toggle checked={bOff} onChange={toggle} label="Simulate node B offline" />
          Simulate node B offline
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {h.nodes.map((n) => {
          const off = n.id === "B" && bOff;
          return (
            <div
              key={n.id}
              className={cn("relative rounded-md bg-paper-raised p-4 transition-[filter,opacity] duration-300", off ? "border border-dashed border-ink-3 opacity-70 grayscale" : "border border-ink")}
              aria-label={`${n.name}: ${off ? "offline" : "online"}, registry height ${n.id === "B" ? bHeight : height}`}
            >
              <RegMarks />
              <div className="flex items-center gap-2">
                <Seal letter={n.id} size={26} muted={off} />
                <div>
                  <p className="font-medium leading-5">{n.name}</p>
                  <p className="t-label text-ink-3">{n.kind}</p>
                </div>
                <span className={cn("t-label ml-auto rounded-[2px] px-1.5", off ? "bg-paper-sunk text-ink-2" : "bg-held-soft text-held")}>{off ? "offline" : "online"}</span>
              </div>
              <div className="mt-3">
                <Heartbeat on={!off} />
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-y-1 text-[13px]">
                <dt className="text-ink-2">Last sync</dt>
                <dd className="t-data text-right">{off ? "—" : n.sync}</dd>
                <dt className="text-ink-2">Height</dt>
                <dd className="t-data text-right">
                  #<Odometer value={groupIN(n.id === "B" ? bHeight : height)} startOnView={false} />
                </dd>
                <dt className="text-ink-2">Latency</dt>
                <dd className="t-data text-right">{off ? "—" : `${n.latency} ms`}</dd>
              </dl>
            </div>
          );
        })}
      </div>

      <div className="grid items-center gap-4 rounded-md border border-line bg-paper-raised p-4 md:grid-cols-[360px_1fr]">
        <svg viewBox="0 0 360 190" className="w-full max-w-[360px]" role="img" aria-label={`Replication: ${up} of 4 nodes up`}>
          {pairs.map(([a, b]) => {
            const touchesB = a === "B" || b === "B";
            const [x1, y1] = P[a];
            const [x2, y2] = P[b];
            return (
              <motion.line
                key={a + b}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                animate={{ stroke: touchesB && bOff ? "var(--ink-3)" : "var(--ledger)", strokeWidth: touchesB && bOff ? 1 : bOff ? 2.25 : 1.5, opacity: touchesB && bOff ? 0.5 : 1 }}
                strokeDasharray={touchesB && bOff ? "4 4" : undefined}
                transition={{ duration: 0.3 }}
              />
            );
          })}
          {Object.entries(P).map(([id, [x, y]]) => {
            const off = id === "B" && bOff;
            return (
              <g key={id} transform={`translate(${x},${y})`}>
                <rect x={-26} y={-16} width={52} height={32} rx={4} fill="var(--paper-raised)" stroke={off ? "var(--ink-3)" : "var(--ink)"} strokeDasharray={off ? "3 3" : undefined} />
                <text y={5} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={13} fontWeight={600} fill={off ? "var(--ink-3)" : "var(--ink)"}>
                  {id}
                </text>
              </g>
            );
          })}
        </svg>
        <div>
          <p className="t-label text-ink-2">Quorum</p>
          <div className="mt-2 flex gap-1.5" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <motion.span key={i} className="h-5 flex-1 rounded-[2px] border border-ink" animate={{ backgroundColor: i < up ? "var(--held)" : "var(--paper-sunk)" }} transition={{ type: "spring", stiffness: 400, damping: 28 }} />
            ))}
          </div>
          <p className="bignum mt-2 text-[28px] leading-[34px]">
            {up} / 4 <span className="font-sans text-[15px] font-normal text-ink-2">· {bOff ? "writes continue" : "all replicas agree"}</span>
          </p>
          <p className="t-small text-ink-2">Writes need 3 of 4 signatures. A node that comes back replays the entries it missed and checks every hash in the chain.</p>
        </div>
      </div>
    </section>
  );
}

/* ───────── F · federated rounds ───────── */
const VAULTS: Record<string, [number, number]> = { A: [70, 220], B: [200, 220], C: [330, 220] };
const AGG: [number, number] = [200, 50];

function Packet({ from, to, run, delay, label, color }: { from: [number, number]; to: [number, number]; run: number; delay: number; label: string; color: string }) {
  const t = useMotionValue(0);
  const ctrl: [number, number] = [(from[0] + to[0]) / 2 + (from[0] < to[0] ? -40 : from[0] > to[0] ? 40 : 0), (from[1] + to[1]) / 2];
  const bez = (a: number, b: number, c: number, s: number) => (1 - s) * (1 - s) * a + 2 * (1 - s) * s * b + s * s * c;
  const x = useTransform(t, (s) => bez(from[0], ctrl[0], to[0], s));
  const y = useTransform(t, (s) => bez(from[1], ctrl[1], to[1], s));
  const op = useTransform(t, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);
  useEffect(() => {
    if (run === 0) return;
    t.set(0);
    const c = animate(t, 1, { duration: 0.85, delay, ease: [0.2, 0.8, 0.2, 1] });
    return () => c.stop();
  }, [run, delay, t]);
  return (
    <motion.g style={{ x, y, opacity: op }}>
      <rect x={-26} y={-9} width={52} height={18} rx={2} fill="var(--paper-raised)" stroke={color} strokeWidth={1.25} />
      <text y={4} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={9.5} fill={color}>
        {label}
      </text>
    </motion.g>
  );
}

function FedRounds() {
  const { rounds, current: start } = api.rounds();
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(start);
  const [run, setRun] = useState(0);
  const [merging, setMerging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ref, seen] = useInViewOnce<HTMLElement>();
  const ranOnLoad = useRef(false);
  const max = rounds.length;

  const next = () => {
    if (busy || current >= max) return;
    if (reduced) {
      setCurrent((c) => c + 1);
      return;
    }
    setBusy(true);
    setRun((r) => r + 1);
    setTimeout(() => setMerging(true), 900);
    setTimeout(() => setMerging(false), 1450);
    setTimeout(() => {
      setCurrent((c) => Math.min(max, c + 1));
      setBusy(false);
    }, 2400);
  };
  useEffect(() => {
    if (seen && !ranOnLoad.current) {
      ranOnLoad.current = true;
      const t = setTimeout(next, 400);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);

  // chart
  const CW = 460;
  const CH = 240;
  const x = scaleLinear().domain([1, max]).range([36, CW - 14]);
  const y = scaleLinear().domain([0.55, 1]).range([CH - 26, 12]);
  const shown = rounds.slice(0, current);
  const mk = (k: "global" | "A" | "B" | "C") =>
    d3line<(typeof rounds)[number]>()
      .x((r) => x(r.round))
      .y((r) => y(r[k]))(shown) ?? "";
  const last = shown[shown.length - 1];
  const nextVersion = Math.min(max, current + (busy ? 1 : 0));

  return (
    <section ref={ref} className="space-y-3" aria-labelledby="fed">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Label n="02">
          <span id="fed">Federated model rounds</span>
        </Label>
        <div className="flex items-center gap-4">
          <p className="t-data text-ink-2">
            round <span className="bignum text-[22px] text-ink">{current}</span>
          </p>
          <Button variant="secondary" size="sm" icon={Play} onClick={next} disabled={busy || current >= max}>
            Run next round
          </Button>
        </div>
      </div>
      <div className="grid gap-4 rounded-md border border-line bg-paper-raised p-4 lg:grid-cols-2">
        <svg viewBox="0 0 400 270" className="w-full" role="img" aria-label="Each bank's vault sends only a model update to the aggregator, which sends back a global model. The padlocks stay closed.">
          {/* paths */}
          {Object.entries(VAULTS).map(([id, [vx, vy]]) => (
            <path key={id} d={`M${vx},${vy - 30} Q${(vx + AGG[0]) / 2 + (vx < AGG[0] ? -40 : vx > AGG[0] ? 40 : 0)},${(vy + AGG[1]) / 2} ${AGG[0]},${AGG[1] + 26}`} fill="none" stroke="var(--line)" strokeWidth={1.5} strokeDasharray="4 3" />
          ))}
          {/* aggregator */}
          <g transform={`translate(${AGG[0]},${AGG[1]})`}>
            <rect x={-44} y={-26} width={88} height={52} rx={4} fill="var(--paper-raised)" stroke="var(--ink)" strokeWidth={1.5} />
            <motion.g animate={{ rotate: merging ? 90 : 0 }} transition={{ duration: merging ? 0.5 : 0 }} style={{ originX: "0px", originY: "0px" }}>
              {Array.from({ length: 9 }, (_, i) => (
                <rect key={i} x={-13 + (i % 3) * 9} y={-13 + Math.floor(i / 3) * 9} width={7} height={7} rx={1} fill={i === 4 ? "var(--ledger)" : "var(--ink)"} />
              ))}
            </motion.g>
            <text y={42} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={10} fill="var(--ink-2)">
              aggregator · global v{nextVersion}
            </text>
          </g>
          {/* vaults */}
          {Object.entries(VAULTS).map(([id, [vx, vy]]) => (
            <g key={id} transform={`translate(${vx},${vy})`}>
              <rect x={-44} y={-30} width={88} height={56} rx={4} fill="var(--paper-sunk)" stroke="var(--ink)" strokeWidth={1.5} />
              <text x={-36} y={-14} fontFamily="var(--font-plex-mono)" fontSize={10} fontWeight={600} fill="var(--ink)">
                INST. {id}
              </text>
              <g transform="translate(28,-16)" aria-hidden>
                <rect x={-8} y={-2} width={16} height={12} rx={2} fill="var(--paper-raised)" stroke="var(--ink)" strokeWidth={1.25} />
                <path d="M-5 -2 v-4 a5 5 0 0 1 10 0 v4" fill="none" stroke="var(--ink)" strokeWidth={1.25} />
              </g>
              <text x={-36} y={16} fontFamily="var(--font-plex-sans)" fontSize={9} fill="var(--ink-2)">
                raw data stays
              </text>
            </g>
          ))}
          {/* packets */}
          {Object.entries(VAULTS).map(([id, [vx, vy]], i) => (
            <Packet key={`up-${id}`} from={[vx, vy - 30]} to={[AGG[0], AGG[1] + 26]} run={run} delay={i * 0.06} label="Δ update" color="var(--ink)" />
          ))}
          {Object.entries(VAULTS).map(([id, [vx, vy]], i) => (
            <Packet key={`dn-${id}`} from={[AGG[0], AGG[1] + 26]} to={[vx, vy - 30]} run={run} delay={1.45 + i * 0.06} label={`global v${Math.min(max, current + 1)}`} color="var(--ledger)" />
          ))}
        </svg>

        <div>
          <svg viewBox={`0 0 ${CW} ${CH}`} className="w-full" role="img" aria-label={`Detection rate by round. Round ${current}: global ${(last.global * 100).toFixed(1)}%, Institution A alone ${(last.A * 100).toFixed(1)}%, B ${(last.B * 100).toFixed(1)}%, C ${(last.C * 100).toFixed(1)}%.`}>
            {[0.6, 0.7, 0.8, 0.9, 1].map((v) => (
              <g key={v}>
                <line x1={36} x2={CW - 14} y1={y(v)} y2={y(v)} stroke="var(--line)" />
                <text x={30} y={y(v) + 4} textAnchor="end" fontFamily="var(--font-plex-mono)" fontSize={10} fill="var(--ink-2)">
                  {Math.round(v * 100)}%
                </text>
              </g>
            ))}
            <line x1={36} x2={CW - 14} y1={CH - 26} y2={CH - 26} stroke="var(--ink)" />
            {[1, 5, 10, 15, 20, 25].map((r) => (
              <text key={r} x={x(r)} y={CH - 10} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={10} fill="var(--ink-2)">
                {r}
              </text>
            ))}
            {(["A", "B", "C"] as const).map((k, i) => (
              <path key={k} d={mk(k)} fill="none" stroke="var(--ink-3)" strokeWidth={1} strokeDasharray={["", "4 3", "1 3"][i]} />
            ))}
            <path d={mk("global")} fill="none" stroke="var(--ink)" strokeWidth={2.25} />
            {last && <circle cx={x(last.round)} cy={y(last.global)} r={4} fill="var(--ledger)" />}
            {last && (
              <text x={x(last.round) - 6} y={y(last.global) - 10} textAnchor="end" fontFamily="var(--font-plex-mono)" fontSize={11} fill="var(--ink)">
                global {(last.global * 100).toFixed(1)}%
              </text>
            )}
          </svg>
          <div className="mt-1 flex flex-wrap gap-x-4 text-[12px] text-ink-2">
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-[2px] w-5 bg-ink" /> global model
            </span>
            <span>each bank alone: A ─ · B ╌ · C ┈</span>
          </div>
          <p className="t-small mt-2 flex items-start gap-1.5 text-ink-2">
            <Lock size={13} className="mt-0.5 shrink-0" aria-hidden /> Only model updates (Δ) travel. Transactions, customers and messages stay locked in each bank.
          </p>
        </div>
      </div>
    </section>
  );
}
