"use client";
/* eslint-disable react-hooks/refs -- SVG path geometry is read from refs on every animation frame, by design */
// §3.2 G · Hold race. Banknotes move along the money trail A → B → C; signed hold
// requests (ledger blue, with a seal) race faster. Where a request arrives first a
// barrier drops and the note stops (HELD). One branch arrives too late (Cashed out).
// Each request has a 30-minute time-box ring, shown at DEMO SPEED ×60.
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Send, RotateCcw } from "lucide-react";
import type { Hold } from "@/api";
import { Note } from "@/components/ui/Pictograms";
import { Button, Seal, Stamp, StatusChip } from "@/components/ui/primitives";
import { useReducedMotion } from "@/motion/hooks";
import { tk } from "@/lib/format";

const W = 640;
const ROW = 64;
const SRC_X = 56;
const END_X = 592;
const BARRIER = 0.8;
const NOTE_START = 0.12;

function TimeboxRing({ running, seconds = 30, size = 28 }: { running: boolean; seconds?: number; size?: number }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const t = setInterval(() => {
      const l = Math.max(0, seconds - (performance.now() - start) / 1000);
      setLeft(l);
      if (l <= 0) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, [running, seconds]);
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const frac = left / seconds;
  const demoMin = Math.floor(left); // 1 real second = 1 demo minute
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={3} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={left > 0 ? "var(--held)" : "var(--ink-3)"}
          strokeWidth={3}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 250ms linear" }}
        />
      </svg>
      <span className="t-data text-[12px] text-ink-2">{left > 0 ? `${String(demoMin).padStart(2, "0")}:00 left` : "time-box ended"}</span>
    </span>
  );
}

export function FlowRace({ hold, sent, onSend, autoplay = false }: { hold: Hold; sent: boolean; onSend?: () => void; autoplay?: boolean }) {
  const reduced = useReducedMotion();
  const n = hold.branches.length;
  const H = Math.max(2, n) * ROW + 40;
  const cy = H / 2;
  const rowY = (i: number) => cy + (i - (n - 1) / 2) * ROW;
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const [t, setT] = useState(sent && !autoplay ? 99 : 0);
  const [running, setRunning] = useState(false);
  const [, force] = useState(0);
  const rafRef = useRef(0);

  useEffect(() => {
    // paths are measured after mount, so render once more
    // eslint-disable-next-line react-hooks/set-state-in-effect
    force(1);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const start = () => {
    if (reduced) {
      setT(99);
      setRunning(true);
      return;
    }
    setT(0);
    setRunning(true);
    const t0 = performance.now();
    cancelAnimationFrame(rafRef.current);
    const step = (now: number) => {
      const s = (now - t0) / 1000;
      setT(s);
      if (s < 3.2) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (autoplay) start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay]);

  const playing = running || (sent && !autoplay);
  const state = hold.branches.map((b) => {
    const pktP = playing ? Math.min(1, t * b.pkt) : 0;
    const pktAt = BARRIER / b.pkt; // time packet reaches barrier
    const noteAtBarrier = (BARRIER - 0.03 - NOTE_START) / b.note;
    const held = b.outcome === "held";
    let noteP = playing ? NOTE_START + t * b.note : NOTE_START;
    if (held) noteP = Math.min(noteP, BARRIER - 0.03);
    noteP = Math.min(noteP, 1);
    const barrierDown = playing && t >= pktAt;
    const resolved = playing && (held ? t >= Math.max(pktAt, 0) : t >= pktAt);
    return { pktP: Math.min(pktP, BARRIER), noteP, barrierDown, resolved, held, cashedEarly: !held && t >= noteAtBarrier };
  });

  const pointAt = (i: number, p: number) => {
    const el = paths.current[i];
    if (!el) return { x: SRC_X, y: cy };
    const L = el.getTotalLength();
    const pt = el.getPointAtLength(L * Math.max(0, Math.min(1, p)));
    return { x: pt.x, y: pt.y };
  };

  const heldTotal = hold.branches.filter((b) => b.outcome === "held").reduce((s, b) => s + b.amount, 0);
  const total = hold.branches.reduce((s, b) => s + b.amount, 0);
  const allResolved = state.every((s) => s.resolved);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="t-label text-ink-2">
          Money trail from <span className="text-ink">{hold.from}</span>
        </p>
        <span className="t-label rounded-[2px] border border-ink-3 px-1.5 text-ink-2">Demo speed ×60</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label={`Hold race for ${hold.id}: ${hold.branches.map((b) => `${b.inst} ${tk(b.amount)} ${b.outcome === "held" ? "held" : "cashed out before the hold arrived"}`).join("; ")}`}>
        {/* source */}
        <g>
          <circle cx={SRC_X - 24} cy={cy} r={14} fill="var(--signal-soft)" stroke="var(--signal)" strokeWidth={1.5} />
          <text x={SRC_X - 24} y={cy + 30} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={10} fill="var(--ink)">
            {hold.from}
          </text>
        </g>
        {hold.branches.map((b, i) => {
          const y = rowY(i);
          const d = `M${SRC_X - 10},${cy} C${SRC_X + 60},${cy} ${SRC_X + 50},${y} ${SRC_X + 130},${y} L${END_X},${y}`;
          const st = state[i];
          const note = pointAt(i, st.noteP);
          const pkt = pointAt(i, st.pktP);
          const bar = pointAt(i, BARRIER);
          return (
            <g key={i}>
              <path ref={(el) => { paths.current[i] = el; }} d={d} fill="none" stroke="var(--ink)" strokeWidth={1.25} />
              {/* institution label */}
              <g transform={`translate(${SRC_X + 140},${y - 20})`}>
                <text fontFamily="var(--font-plex-mono)" fontSize={10} fill={b.inst === "A" ? "var(--ink-2)" : "var(--ledger)"}>
                  INST. {b.inst} · {b.to}
                </text>
              </g>
              {/* cash-out end */}
              <g transform={`translate(${END_X + 14},${y})`}>
                <rect x={-8} y={-8} width={16} height={16} rx={2} fill="var(--paper-sunk)" stroke="var(--ink)" strokeWidth={1} />
                <text y={4} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={9} fill="var(--ink)">
                  Tk
                </text>
              </g>
              {/* barrier */}
              {st.barrierDown && (
                <motion.g initial={reduced ? false : { scale: 1.35, rotate: -10, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ duration: 0.18 }} style={{ transformOrigin: `${bar.x}px ${bar.y}px` }}>
                  <rect x={bar.x - 3} y={bar.y - 14} width={6} height={28} rx={1} fill={st.held ? "var(--held)" : "var(--ink-3)"} />
                </motion.g>
              )}
              {/* note */}
              <g opacity={!st.held && st.noteP >= 1 ? 0.35 : 1}>
                <Note x={note.x} y={note.y} color={st.held && st.resolved ? "var(--held)" : "var(--ink)"} />
              </g>
              {/* packet */}
              {playing && st.pktP > 0 && !(st.barrierDown) && (
                <g transform={`translate(${pkt.x},${pkt.y - 12})`}>
                  <rect x={-14} y={-6} width={28} height={12} rx={2} fill="var(--ledger-soft)" stroke="var(--ledger)" strokeWidth={1} />
                  <circle cx={-7} cy={0} r={3} fill="none" stroke="var(--ledger)" strokeWidth={1} />
                  <text x={4} y={3} textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize={7} fill="var(--ledger)">
                    hold
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* rows */}
      <ul className="mt-3 divide-y divide-line rounded-md border border-line">
        {hold.branches.map((b, i) => {
          const st = state[i];
          return (
            <li key={i} className={`flex flex-wrap items-center gap-3 px-3 py-2 transition-colors duration-300 ${st.resolved && st.held ? "bg-held-soft" : st.resolved ? "bg-paper-sunk" : ""}`}>
              <Seal letter={b.inst} size={22} muted={st.resolved && !st.held} />
              <span className="t-data min-w-0 flex-1 truncate">{b.to}</span>
              <span className="t-data">{tk(b.amount)}</span>
              {!playing ? (
                <StatusChip kind="draft" label="In transit" />
              ) : !st.resolved ? (
                <StatusChip kind="signed" label="Request racing" />
              ) : st.held ? (
                <>
                  <StatusChip kind="held" label={`Held · ${tk(b.amount)}`} />
                  <TimeboxRing running={st.resolved && !reduced} />
                </>
              ) : (
                <StatusChip kind="cashed" label="Cashed out" />
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!playing && onSend ? (
          <Button
            variant="primary"
            icon={Send}
            onClick={() => {
              onSend();
              start();
            }}
          >
            Send signed hold requests
          </Button>
        ) : (
          <Button variant="secondary" icon={RotateCcw} size="sm" onClick={() => start()}>
            Replay
          </Button>
        )}
        {playing && allResolved && (
          <>
            <Stamp tone="held" size="sm">
              Held
            </Stamp>
            <p className="t-small text-ink-2">
              Held <strong className="text-held">{tk(heldTotal)}</strong> of {tk(total)}. {hold.branches.some((b) => b.outcome !== "held") && "One branch cashed out before the request arrived."}
            </p>
          </>
        )}
      </div>
      <p className="t-small mt-3 text-ink-3">Holds are signed, time-boxed requests (30 min), not freezes. The receiving institution decides; if no one confirms, the money is released.</p>
    </div>
  );
}
