"use client";
import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { api } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { FilterChip } from "@/components/ui/primitives";
import { cn } from "@/lib/format";

const ACTIONS = ["all", "flag", "co-sign", "retract", "hold sent", "hold expired", "dispute filed", "model round"];
const ACTORS = ["All", "Institution A", "Institution B", "Institution C", "Regulator", "System"];

const TONE: Record<string, string> = {
  flag: "text-signal",
  retract: "text-held",
  "co-sign": "text-ledger",
  "hold sent": "text-held",
  "hold accepted": "text-held",
  "hold expired": "text-ink-2",
  "hold late": "text-ink-2",
};

export function Audit() {
  const { s } = useDemo();
  const [action, setAction] = useState("all");
  const [actor, setActor] = useState("All");
  const [q, setQ] = useState("");
  const events = useMemo(() => [...s.auditExtra, ...api.audit()], [s.auditExtra]);
  const rows = events.filter(
    (e) => (action === "all" || e.action === action) && (actor === "All" || e.actor.startsWith(actor)) && (!q || `${e.subject} ${e.detail} ${e.actor}`.toLowerCase().includes(q.toLowerCase())),
  );
  const mine = new Set(s.auditExtra.map((e) => e.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="t-title">Audit log</h1>
          <p className="t-small text-ink-2">Who did what, and when. Append-only, like the registry.</p>
        </div>
        <a href="/audit-log.csv" download="tessera-audit-log.csv" className="pressable inline-flex h-10 items-center gap-2 rounded-md border border-ink bg-paper-raised px-4 text-[14px] font-medium shadow-[3px_3px_0_var(--ink)]">
          <Download size={16} strokeWidth={1.5} aria-hidden /> Export CSV
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by action">
        {ACTIONS.map((a) => (
          <FilterChip key={a} active={action === a} onClick={() => setAction(a)}>
            {a === "all" ? "All" : a}
          </FilterChip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[13px] text-ink-2">
        <label className="flex items-center gap-2">
          Actor
          <select value={actor} onChange={(e) => setActor(e.target.value)} className="h-8 rounded-md border border-line bg-paper-raised px-2 text-ink">
            {ACTORS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search subject or detail" aria-label="Search audit log" className="h-8 w-56 rounded-md border border-line bg-paper-sunk pl-8 pr-2 text-[13px]" />
        </label>
        <span className="t-data ml-auto text-ink-3">{rows.length} events</span>
      </div>
      <div className="overflow-x-auto rounded-md border border-line bg-paper-raised">
        <table className="t-data w-full min-w-[760px] text-left text-[12.5px]">
          <thead>
            <tr className="t-label border-b border-ink text-ink-2">
              <th className="px-3 py-2 font-medium">Time</th>
              <th className="px-3 py-2 font-medium">Actor</th>
              <th className="px-3 py-2 font-medium">Action</th>
              <th className="px-3 py-2 font-medium">Subject</th>
              <th className="px-3 py-2 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id} className={cn("border-b border-line last:border-0", mine.has(e.id) && "bg-ledger-soft/40")}>
                <td className="whitespace-nowrap px-3 py-1.5 text-ink-2">{e.time}</td>
                <td className="px-3 py-1.5">{e.actor}</td>
                <td className={cn("px-3 py-1.5", TONE[e.action] ?? "text-ink")}>{e.action}</td>
                <td className="px-3 py-1.5">{e.subject}</td>
                <td className="px-3 py-1.5 font-sans text-[13px] text-ink-2">{e.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="t-small text-ink-3">The CSV export is a fixed sample file. Rows you create in this demo are highlighted and stay in your browser.</p>
    </div>
  );
}
