"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, ViewTransition, type KeyboardEvent } from "react";
import { ChevronRight } from "lucide-react";
import { api, type Alert } from "@/api";
import { useDemo } from "@/components/layout/DemoStore";
import { GateRiver } from "@/components/viz/GateRiver";
import { KpiTile } from "@/components/ui/Sparkline";
import { FilterChip, RiskBar, StatusChip } from "@/components/ui/primitives";
import { ageLabel, groupIN, lakhCrore, tk, cn } from "@/lib/format";
import { useReducedMotion } from "@/motion/hooks";

const TYPES = ["All", "Agent ring", "Device farm", "SIM swap", "Account takeover", "Mule wallet"];
const SOURCES = ["Local", "Network", "Registry"];

type Row = Alert & { fresh?: boolean };

export function Alerts() {
  const data = api.alerts();
  const { s, complete } = useDemo();
  const router = useRouter();
  const reduced = useReducedMotion();
  const [type, setType] = useState("All");
  const [sev, setSev] = useState("all");
  const [srcs, setSrcs] = useState<string[]>(SOURCES);
  const [sort, setSort] = useState<"risk" | "age">("risk");
  const [incoming, setIncoming] = useState<Row[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const tableRef = useRef<HTMLTableSectionElement>(null);

  // new alerts slide in every 20–40 s
  useEffect(() => {
    if (incoming.length >= data.incoming.length) return;
    const t = setTimeout(() => setIncoming((x) => [{ ...data.incoming[x.length], fresh: true }, ...x.map((r) => ({ ...r, fresh: false }))]), 20000 + Math.random() * 20000);
    return () => clearTimeout(t);
  }, [incoming, data.incoming]);

  const rows = useMemo(() => {
    let r: Row[] = [...incoming, ...data.alerts];
    if (type !== "All") r = r.filter((a) => a.type === type);
    if (sev === "high") r = r.filter((a) => a.risk >= 0.8);
    if (sev === "med") r = r.filter((a) => a.risk >= 0.6 && a.risk < 0.8);
    if (sev === "low") r = r.filter((a) => a.risk < 0.6);
    r = r.filter((a) => srcs.includes(a.source));
    if (sort === "risk") r = [...r.filter((a) => a.fresh), ...r.filter((a) => !a.fresh).sort((a, b) => b.risk - a.risk)];
    else r = [...r].sort((a, b) => a.ageMin - b.ageMin);
    return r;
  }, [incoming, data.alerts, type, sev, srcs, sort]);

  const statusOf = (a: Row) => {
    if (a.caseId && s.confirmed[a.caseId]) return { kind: "signed", label: "Confirmed" };
    if (a.caseId && s.dismissed[a.caseId]) return { kind: "closed", label: "False alarm" };
    return { kind: a.status, label: undefined };
  };

  const holdExtra = s.holdsSent["H-314"] ? 47250 + 185000 : 0;
  const k = data.kpis;

  const open = (a: Row) => {
    if (a.caseId) {
      if (a.caseId === "A-2291") complete("a-open");
      router.push(`/console/case/${a.caseId}/`);
    } else setExpanded((e) => (e === a.id ? null : a.id));
  };
  const onKey = (e: KeyboardEvent<HTMLTableRowElement>, a: Row) => {
    const rowsEls = Array.from(tableRef.current?.querySelectorAll<HTMLTableRowElement>("tr[data-row]") ?? []);
    const i = rowsEls.indexOf(e.currentTarget);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      rowsEls[i + 1]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      rowsEls[i - 1]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open(a);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="t-title">Alerts</h1>
        <p className="t-data text-ink-3">Tue 3 Dec · 10:37</p>
      </div>

      <GateRiver />

      {/* KPI strip */}
      <section aria-label="Today" className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-5">
        <KpiTile marks={false} label="Events today" value={lakhCrore(k.events.value, 1)} sub="events scored" spark={k.events.spark} />
        <KpiTile marks={false} label="Stepped-up" value={groupIN(k.steppedUp.value)} sub="asked to confirm" spark={k.steppedUp.spark} tone="var(--amber)" />
        <KpiTile marks={false} label="Declined" value={groupIN(k.declined.value)} sub="blocked at a gate" spark={k.declined.spark} tone="var(--signal)" />
        <KpiTile marks={false} label="Open alerts" value={String(k.openAlerts.value + incoming.length)} sub={`+${k.openAlerts.delta + incoming.length} since 08:00`} spark={k.openAlerts.spark} />
        <KpiTile
          marks={false}
          className="col-span-2 md:col-span-1"
          label="Money on hold"
          value={tk(k.onHold.value + holdExtra)}
          sub={`${k.onHold.holds + (holdExtra ? 1 : 0)} holds`}
          spark={[...k.onHold.spark.slice(0, -1), k.onHold.value + holdExtra]}
          tone="var(--held)"
        />
      </section>

      {/* filters */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by type">
          {TYPES.map((t) => (
            <FilterChip key={t} active={type === t} onClick={() => setType(t)}>
              {t}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-2">
          <label className="flex items-center gap-2">
            Severity
            <select value={sev} onChange={(e) => setSev(e.target.value)} className="h-8 rounded-md border border-line bg-paper-raised px-2 text-ink">
              <option value="all">All</option>
              <option value="high">High (≥ 0.80)</option>
              <option value="med">Medium (0.60–0.79)</option>
              <option value="low">Low (&lt; 0.60)</option>
            </select>
          </label>
          <span className="flex items-center gap-2" role="group" aria-label="Source">
            Source
            {SOURCES.map((src) => (
              <FilterChip key={src} active={srcs.includes(src)} onClick={() => setSrcs((x) => (x.includes(src) ? x.filter((y) => y !== src) : [...x, src]))}>
                {src}
              </FilterChip>
            ))}
          </span>
          <label className="flex items-center gap-2">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as "risk" | "age")} className="h-8 rounded-md border border-line bg-paper-raised px-2 text-ink">
              <option value="risk">Risk</option>
              <option value="age">Newest</option>
            </select>
          </label>
          <span className="t-data ml-auto text-ink-3">{rows.length} shown</span>
        </div>
      </div>

      {/* table (desktop) */}
      <div className="hidden overflow-hidden rounded-md border border-line bg-paper-raised md:block">
        <table className="w-full text-left text-[14px]">
          <thead className="border-b border-ink">
            <tr className="t-label text-ink-2">
              {["Risk", "Type", "Subject", "Links", "Source", "Age", "Status", ""].map((h) => (
                <th key={h} className="px-3 py-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody ref={tableRef}>
            <AnimatePresence initial={false}>
              {rows.map((a) => {
                const st = statusOf(a);
                const isCaseRow = a.caseId === a.id;
                return [
                  <motion.tr
                    key={a.id}
                    data-row
                    tabIndex={0}
                    layout={!reduced ? "position" : false}
                    initial={a.fresh ? { opacity: 0, y: -12 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => open(a)}
                    onKeyDown={(e) => onKey(e, a)}
                    aria-label={`${a.type} alert ${a.subject}, risk ${a.risk.toFixed(2)}`}
                    className="cursor-pointer border-b border-line last:border-0 hover:bg-paper-sunk focus-visible:bg-paper-sunk focus-visible:outline-offset-[-2px]"
                  >
                    <td className="px-3 py-2.5">
                      <RiskBar value={a.risk} flash={a.fresh} />
                    </td>
                    <td className="px-3">{a.type}</td>
                    <td className="t-data px-3">
                      {isCaseRow ? (
                        <ViewTransition name={`case-${a.id}`} share="morph" default="none">
                          <span className="inline-block">{a.subject}</span>
                        </ViewTransition>
                      ) : (
                        a.subject
                      )}
                      <span className="block font-sans text-[11px] text-ink-3">{a.area}</span>
                    </td>
                    <td className="px-3 text-ink-2">{a.links}</td>
                    <td className="px-3">
                      <StatusChip kind={a.source.toLowerCase()} />
                    </td>
                    <td className="t-data px-3 text-ink-2">{a.fresh || a.ageMin === 0 ? "now" : ageLabel(a.ageMin)}</td>
                    <td className="px-3">
                      <StatusChip kind={st.kind} label={st.label} />
                    </td>
                    <td className="px-2 text-ink-3">
                      <ChevronRight size={16} aria-hidden className={cn(expanded === a.id && "rotate-90")} />
                    </td>
                  </motion.tr>,
                  expanded === a.id && (
                    <tr key={a.id + "-x"} className="border-b border-line bg-paper-sunk">
                      <td colSpan={8} className="px-4 py-3">
                        <PreviewNote a={a} />
                      </td>
                    </tr>
                  ),
                ];
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* cards (mobile) */}
      <ul className="space-y-2 md:hidden">
        {rows.map((a) => {
          const st = statusOf(a);
          return (
            <li key={a.id}>
              <button onClick={() => open(a)} className="card w-full p-3 text-left">
                <div className="flex items-center justify-between">
                  <RiskBar value={a.risk} flash={a.fresh} />
                  <StatusChip kind={st.kind} label={st.label} />
                </div>
                <p className="mt-2 font-medium">
                  {a.type} · <span className="t-data">{a.subject}</span>
                </p>
                <p className="t-small text-ink-2">
                  {a.links} · {a.area} · {a.fresh ? "now" : ageLabel(a.ageMin)}
                </p>
                <div className="mt-2">
                  <StatusChip kind={a.source.toLowerCase()} />
                </div>
                {expanded === a.id && (
                  <div className="mt-3 border-t border-line pt-3">
                    <PreviewNote a={a} />
                  </div>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PreviewNote({ a }: { a: Alert }) {
  return (
    <div className="t-small text-ink-2">
      <p>
        <span className="font-medium text-ink">{a.id}</span> · {a.type} at {a.area} · {a.links}. Only three case files are filled in for this mockup:
      </p>
      <p className="mt-1 flex flex-wrap gap-3">
        {["A-2291", "A-2288", "A-2285"].map((c) => (
          <a key={c} href={`/console/case/${c}/`} className="t-data text-ledger underline">
            {c}
          </a>
        ))}
      </p>
    </div>
  );
}
