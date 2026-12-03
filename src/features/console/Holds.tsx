"use client";
import { useState } from "react";
import { api, type Hold } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { Drawer } from "@/components/ui/Overlay";
import { FlowRace } from "@/components/viz/FlowRace";
import { Label, Seal, StatusChip } from "@/components/ui/primitives";
import { Note } from "@/components/ui/Pictograms";
import { tk, cn } from "@/lib/format";

function MiniTrail({ h }: { h: Hold }) {
  const n = h.branches.length;
  const H = 12 + n * 12;
  return (
    <svg width="150" height={H} viewBox={`0 0 150 ${H}`} aria-hidden className="shrink-0">
      <circle cx="8" cy={H / 2} r="4" fill="var(--signal-soft)" stroke="var(--signal)" />
      {h.branches.map((b, i) => {
        const y = 12 + i * 12;
        const held = b.outcome === "held";
        return (
          <g key={i}>
            <path d={`M12 ${H / 2} C 40 ${H / 2}, 30 ${y}, 60 ${y} L 140 ${y}`} fill="none" stroke="var(--ink)" strokeWidth="1" />
            {held && <rect x="114" y={y - 6} width="3" height="12" fill="var(--held)" />}
            <g transform="scale(0.6)" style={{ transformOrigin: `${held ? 104 : 140}px ${y}px` }}>
              <Note x={held ? 104 : 140} y={y} color={held ? "var(--held)" : "var(--ink-3)"} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export function Holds() {
  const { holds } = api.holds();
  const { s } = useDemo();
  const [open, setOpen] = useState<Hold | null>(null);
  const list = holds.map((h) => (h.status === "draft" ? (s.holdsSent[h.id] ? { ...h, status: "active", sent: s.holdsSent[h.id] } : null) : h)).filter(Boolean) as Hold[];
  const active = list.filter((h) => h.status === "active");
  const past = list.filter((h) => h.status !== "active");
  const heldNow = active.reduce((a, h) => a + h.branches.filter((b) => b.outcome === "held").reduce((x, b) => x + b.amount, 0), 0);

  const rows = (items: Hold[]) => (
    <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-paper-raised">
      {items.map((h) => {
        const held = h.branches.filter((b) => b.outcome === "held").reduce((a, b) => a + b.amount, 0);
        return (
          <li key={h.id}>
            <button onClick={() => setOpen(h)} className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-left hover:bg-paper-sunk">
              <span className="t-data w-14">{h.id}</span>
              <MiniTrail h={h} />
              <span className="min-w-[150px] flex-1">
                <span className="block text-[14px]">
                  from <span className="t-data">{h.from}</span> · case {h.case}
                </span>
                <span className="t-small block text-ink-2">{h.result ?? `sent ${h.sent}`}</span>
              </span>
              <span className="flex items-center gap-1">
                {h.branches.map((b, i) => (
                  <Seal key={i} letter={b.inst} size={20} muted={b.outcome !== "held"} />
                ))}
              </span>
              <span className="t-data w-28 text-right">{tk(held)}</span>
              <StatusChip kind={h.status === "active" ? "held" : h.status === "expired" ? "expired" : "closed"} label={h.status === "active" ? "Holding" : undefined} />
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="t-title">Holds</h1>
          <p className="t-small max-w-2xl text-ink-2">Signed, time-boxed requests to hold money while a case is confirmed. Open one to replay the race.</p>
        </div>
        <div className="text-right">
          <p className="t-label text-ink-3">On hold now</p>
          <p className="bignum text-[32px] leading-none text-held">{tk(heldNow)}</p>
        </div>
      </div>
      <section>
        <Label n="01" className="mb-2">
          Active · {active.length}
        </Label>
        {rows(active)}
      </section>
      <section>
        <Label n="02" className="mb-2">
          Past
        </Label>
        {rows(past)}
      </section>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? `Hold ${open.id}` : ""} label={open ? `CASE ${open.case}` : ""} width={720}>
        {open && (
          <div className={cn(open.result && "space-y-4")}>
            {open.result && <p className="t-small rounded-md border border-line bg-paper-sunk p-3">{open.result}</p>}
            <FlowRace key={open.id} hold={open} sent autoplay />
          </div>
        )}
      </Drawer>
    </div>
  );
}
