"use client";
// §3.2 B · The gate river: events flow left → right through five gates.
// Most pass (ink), ~3% pause amber for 400 ms (step-up), ~0.5% drop out in red (declined).
// Canvas + requestAnimationFrame; pauses when off-screen or the tab is hidden.
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { api } from "@/api";
import { useActive, useReducedMotion } from "@/motion/hooks";
import { C } from "@/motion/tokens";
import { Odometer } from "@/components/ui/Odometer";
import { groupIN, cn } from "@/lib/format";

type Dot = { u: number; v: number; sp: number; next: number; state: 0 | 1 | 2; until: number; tint: 0 | 1 | 2; tintUntil: number; vy: number; a: number };
type Counts = { passed: number; stepped: number; declined: number }[];

export function GateRiver() {
  const cfg = api.stream();
  const gates = cfg.gates;
  const reduced = useReducedMotion();
  const [wrapRef, active] = useActive<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [vertical, setVertical] = useState(false);
  const live = useRef<Counts>(gates.map(() => ({ passed: 0, stepped: 0, declined: 0 })));
  const [counts, setCounts] = useState<Counts>(() => gates.map(() => ({ passed: 0, stepped: 0, declined: 0 })));

  // orientation by container width
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVertical(el.clientWidth < 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, [wrapRef]);

  // sync counters to React 2×/s (odometers roll)
  useEffect(() => {
    if (reduced || paused || !active) return;
    const t = setInterval(() => setCounts(live.current.map((c) => ({ ...c }))), 600);
    return () => clearInterval(t);
  }, [reduced, paused, active]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 0;
    let H = 0;
    let redraw = () => {};
    const resize = () => {
      const r = cv.getBoundingClientRect();
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw(); // resizing clears the canvas; repaint the current frame
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    // flow length L along u, band width B along v
    const L = () => (vertical ? H : W);
    const B = () => (vertical ? W : H);
    const band = { from: 0.18, to: 0.72 };
    const toXY = (u: number, v: number): [number, number] => (vertical ? [v, u] : [u, v]);

    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const rand = reduced ? rnd : Math.random;
    const dots: Dot[] = [];
    const spawn = (u = 0) =>
      dots.push({
        u,
        v: B() * (band.from + rand() * (band.to - band.from)),
        sp: cfg.speed[0] + rand() * (cfg.speed[1] - cfg.speed[0]),
        next: gates.findIndex((g) => g.at * L() > u),
        state: 0,
        until: 0,
        tint: 0,
        tintUntil: 0,
        vy: 0,
        a: 1,
      });

    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H);
      const l = L();
      const b = B();
      // river band
      ctx.fillStyle = C.paperSunk;
      const [bx, by] = toXY(0, b * band.from - 4);
      const [bw, bh] = vertical ? [b * (band.to - band.from) + 8, l] : [l, b * (band.to - band.from) + 8];
      ctx.fillRect(bx, by, bw, bh);
      // gates
      gates.forEach((g) => {
        const u = g.at * l;
        if (g.strict) {
          // hatched thick gate
          const w = 10;
          ctx.save();
          ctx.beginPath();
          if (vertical) ctx.rect(0, u - w / 2, b, w);
          else ctx.rect(u - w / 2, 0, w, b);
          ctx.clip();
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = 1;
          for (let k = -b; k < b + w * 2; k += 5) {
            ctx.beginPath();
            if (vertical) {
              ctx.moveTo(k, u - w / 2);
              ctx.lineTo(k + w, u + w / 2);
            } else {
              ctx.moveTo(u - w / 2, k);
              ctx.lineTo(u + w / 2, k + w);
            }
            ctx.stroke();
          }
          ctx.restore();
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = 1.5;
          if (vertical) ctx.strokeRect(0.75, u - w / 2, b - 1.5, w);
          else ctx.strokeRect(u - w / 2, 0.75, w, b - 1.5);
        } else {
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = 1;
          ctx.beginPath();
          const [x1, y1] = toXY(u, 0);
          const [x2, y2] = toXY(u, b);
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      });
      // dots
      for (const d of dots) {
        const [x, y] = toXY(d.u, d.v);
        ctx.globalAlpha = d.a;
        ctx.fillStyle = d.tint === 2 ? C.signal : d.tint === 1 && now < d.tintUntil ? C.amber : C.ink;
        ctx.beginPath();
        ctx.arc(x, y, d.tint ? 2.8 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    redraw = () => draw(performance.now());

    // reduced motion: static frame with a few dots
    if (reduced) {
      for (let i = 0; i < 70; i++) spawn(rand() * L());
      draw(0);
      return () => ro.disconnect();
    }

    // pre-fill so the river isn't empty on load
    for (let i = 0; i < 60; i++) spawn(rand() * L() * 0.98);

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const running = active && !paused;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const l = L();
      acc += cfg.spawnPerSecond * dt * (l / 900);
      while (acc >= 1) {
        spawn();
        acc -= 1;
      }
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        if (d.state === 1) {
          if (now >= d.until) d.state = 0;
        } else if (d.state === 2) {
          d.vy += 260 * dt;
          d.v += d.vy * dt;
          d.u += d.sp * 0.25 * dt;
          d.a -= dt * 1.1;
          if (d.a <= 0) dots.splice(i, 1);
          continue;
        } else {
          d.u += d.sp * dt;
          if (d.next >= 0 && d.next < gates.length && d.u >= gates[d.next].at * l) {
            const g = gates[d.next];
            const c = live.current[d.next];
            const r = Math.random();
            if (r < g.decline) {
              d.state = 2;
              d.tint = 2;
              d.vy = 20;
              c.declined++;
            } else if (r < g.decline + g.stepUp) {
              d.state = 1;
              d.until = now + 400;
              d.tint = 1;
              d.tintUntil = now + 1000;
              c.stepped++;
            } else c.passed++;
            d.next++;
          }
          if (d.u > l + 4) dots.splice(i, 1);
        }
      }
      draw(now);
      raf = requestAnimationFrame(step);
    };
    if (running) raf = requestAnimationFrame(step);
    else draw(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [active, paused, reduced, vertical, cfg, gates]);

  const total = (i: number, k: "passed" | "stepped" | "declined") => gates[i].base[k] + counts[i][k];
  const summary = `Events flowing through five gates. Cash-out is strictest. Today: ${gates.map((g, i) => `${g.label} ${groupIN(total(i, "passed"))} passed, ${groupIN(total(i, "stepped"))} stepped up, ${groupIN(total(i, "declined"))} declined`).join("; ")}.`;

  return (
    <section ref={wrapRef} className="relative overflow-hidden rounded-md border border-ink bg-paper-raised" aria-label="Gate river: events through the risk engine" aria-describedby="river-sum">
      <p id="river-sum" className="sr-only">
        {summary}
      </p>
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
        <p className="t-label text-ink-2">
          <span className="text-ink-3">00 · </span>Risk engine · live gates
        </p>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-3 text-[11px] text-ink-2 sm:flex">
            <span className="flex items-center gap-1">
              <i className="inline-block h-2 w-2 rounded-full bg-ink" /> passed
            </span>
            <span className="flex items-center gap-1">
              <i className="inline-block h-2 w-2 rounded-full bg-amber" /> stepped up
            </span>
            <span className="flex items-center gap-1">
              <i className="inline-block h-2 w-2 rounded-full bg-signal" /> declined
            </span>
          </span>
          {!reduced && (
            <button onClick={() => setPaused((p) => !p)} className="flex items-center gap-1 rounded-[4px] border border-line px-1.5 py-0.5 text-[11px] text-ink-2 hover:border-ink" aria-pressed={paused}>
              {paused ? <Play size={12} aria-hidden /> : <Pause size={12} aria-hidden />}
              {paused ? "Play" : "Pause"}
            </button>
          )}
        </div>
      </div>

      {vertical ? (
        <div className="relative flex" style={{ height: 380 }}>
          <canvas ref={canvasRef} className="h-full w-24 shrink-0" aria-hidden />
          <div className="relative flex-1">
            {gates.map((g, i) => (
              <div key={g.id} className="absolute left-3 right-2 -translate-y-1/2" style={{ top: `${g.at * 100}%` }}>
                <p className={cn("t-label", g.strict ? "text-ink" : "text-ink-2")}>
                  {g.label}
                  {g.strict && <span className="ml-1 rounded-[2px] bg-ink px-1 text-paper">strictest</span>}
                </p>
                <p className="t-data text-[11px] text-ink-2">
                  <Odometer value={groupIN(total(i, "passed"))} startOnView={false} /> · <span className="text-[#8a5a0a]">{groupIN(total(i, "stepped"))}</span> · <span className="text-signal">{groupIN(total(i, "declined"))}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="relative h-6">
            {gates.map((g) => (
              <p key={g.id} className={cn("t-label absolute top-1.5 -translate-x-1/2 whitespace-nowrap text-[10px]", g.strict ? "text-ink" : "text-ink-2")} style={{ left: `${g.at * 100}%` }}>
                {g.label}
                {g.strict && <span className="ml-1 rounded-[2px] bg-ink px-1 text-[9px] text-paper">strictest</span>}
              </p>
            ))}
          </div>
          <canvas ref={canvasRef} className="block h-[72px] w-full" aria-hidden />
          <div className="relative h-[62px] border-t border-line">
            {gates.map((g, i) => (
              <div key={g.id} className="t-data absolute top-1 -translate-x-1/2 text-right text-[12px] leading-[18px]" style={{ left: `${g.at * 100}%` }}>
                <p className="text-ink">
                  <Odometer value={groupIN(total(i, "passed"))} startOnView={false} />
                </p>
                <p className="text-[#8a5a0a]">
                  <Odometer value={groupIN(total(i, "stepped"))} startOnView={false} />
                </p>
                <p className="text-signal">
                  <Odometer value={groupIN(total(i, "declined"))} startOnView={false} />
                </p>
              </div>
            ))}
            <div className="t-label absolute right-3 top-1 text-[10px] leading-[18px] text-ink-3">
              <p>passed</p>
              <p>stepped up</p>
              <p>declined</p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
