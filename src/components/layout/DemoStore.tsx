"use client";
// In-browser demo state. Lets an action in one role show up in another
// (analyst confirms → registry entry → regulator co-sign queue). Stored per viewer
// in localStorage purely as a convenience; everything renders without it.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, type AuditEvent, type RegistryEntry } from "@/api";

export type Role = "customer" | "analyst" | "regulator";
export type Task = { id: string; label: string; href: string };

export const TASKS: Record<Role, Task[]> = {
  customer: [
    { id: "c-open", label: "Open the OTP scam from 017•••4821", href: "/app/" },
    { id: "c-report", label: "Block it and send a hashed report", href: "/app/" },
    { id: "c-check", label: "Check the number 017•••4821", href: "/app/check/" },
  ],
  analyst: [
    { id: "a-open", label: "Open the agent-ring alert A-2291", href: "/console/alerts/" },
    { id: "a-spread", label: "Spread risk from W-1043", href: "/console/case/A-2291/" },
    { id: "a-confirm", label: "Confirm W-1043 as a mule", href: "/console/case/A-2291/" },
    { id: "a-hold", label: "Send signed hold requests", href: "/console/case/A-2291/" },
    { id: "a-network", label: "Switch the graph to Network view", href: "/console/graph/" },
  ],
  regulator: [
    { id: "r-dispute", label: "Settle dispute D-118 (shop wallet)", href: "/regulator/disputes/D-118/" },
    { id: "r-cosign", label: "Co-sign a registry entry", href: "/regulator/cosign/" },
    { id: "r-node", label: "Take node B offline, then back on", href: "/regulator/health/" },
  ],
};

export const ROLE_LABEL: Record<Role, string> = { customer: "Customer", analyst: "Bank analyst", regulator: "Regulator" };

type Decision = { decision: "uphold" | "retract" | "evidence"; reason: string; entry?: number };
type Report = { id: string; sender: string; hash: string; category: string; at: string };

type State = {
  tasks: string[];
  confirmed: Record<string, { entry: number; category: string; conf: string; at: string }>;
  dismissed: Record<string, string>;
  holdsSent: Record<string, string>;
  cosigned: number[];
  decisions: Record<string, Decision>;
  reports: Report[];
  safeMarked: string[];
  shareReports: boolean;
  newEntries: RegistryEntry[];
  auditExtra: AuditEvent[];
};

const EMPTY: State = {
  tasks: [],
  confirmed: {},
  dismissed: {},
  holdsSent: {},
  cosigned: [],
  decisions: {},
  reports: [],
  safeMarked: [],
  shareReports: true,
  newEntries: [],
  auditExtra: [],
};

const KEY = "tessera-demo-v1";

export type Toast = { id: number; kind: "info" | "success" | "danger"; text: string; at: string };

type Ctx = {
  s: State;
  done: (id: string) => boolean;
  complete: (id: string) => void;
  toast: (text: string, kind?: Toast["kind"]) => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  confirmCase: (caseId: string, subject: string, category: string, conf: string, publish?: boolean) => number;
  dismissCase: (caseId: string, reason: string) => void;
  sendHold: (holdId: string, caseId: string) => void;
  cosign: (no: number) => void;
  decide: (disputeId: string, d: Decision["decision"], reason: string, originalEntry: number) => number | undefined;
  report: (r: Omit<Report, "at">) => void;
  markSafe: (id: string) => void;
  setShare: (v: boolean) => void;
  reset: () => void;
  registry: () => { height: number; entries: RegistryEntry[] };
  tasksOpen: boolean;
  setTasksOpen: (v: boolean) => void;
};

const DemoCtx = createContext<Ctx | null>(null);

function fnv(str: string, seed = 0x811c9dc5) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
const fullHash = (s: string) => "0x" + fnv(s) + fnv(s, 0x9e3779b9) + fnv(s, 0x85ebca6b) + fnv(s, 0xc2b2ae35);

const nowStamp = () => {
  const d = new Date();
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};
const auditTime = () => {
  const d = new Date();
  return `03 Dec ${d.toLocaleTimeString("en-GB")}`;
};

export function DemoProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [tasksOpen, setTasksOpen] = useState(false);
  const toastId = useRef(1);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setS({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  }, [s, loaded]);

  const toast = useCallback((text: string, kind: Toast["kind"] = "info") => {
    const id = toastId.current++;
    setToasts((t) => [...t.slice(-2), { id, kind, text, at: new Date().toLocaleTimeString("en-GB") }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6000);
  }, []);

  const sRef = useRef<State>(EMPTY);
  const tasksRef = useRef<string[]>([]);
  useLayoutEffect(() => {
    sRef.current = s;
    tasksRef.current = s.tasks;
  }, [s]);
  const complete = useCallback(
    (id: string) => {
      if (tasksRef.current.includes(id)) return;
      tasksRef.current = [...tasksRef.current, id];
      const task = Object.values(TASKS).flat().find((t) => t.id === id);
      if (task) toast(`Task done · ${task.label}`, "success");
      setS((p) => (p.tasks.includes(id) ? p : { ...p, tasks: [...p.tasks, id] }));
    },
    [toast],
  );

  const registry = useCallback(() => {
    const base = api.registry();
    const retractions = s.newEntries.filter((e) => e.retracts);
    const entries = [...s.newEntries, ...base.entries].map((e) => {
      const r = retractions.find((x) => x.retracts === e.no);
      let next = e;
      if (r) next = { ...next, status: "retracted", retractedBy: r.no };
      if (s.cosigned.includes(e.no) && next.status === "awaiting") next = { ...next, status: "active", seals: [...next.seals, "R"] };
      return next;
    });
    return { height: base.height + s.newEntries.length, entries };
  }, [s.newEntries, s.cosigned]);

  const addEntry = (p: State, e: Omit<RegistryEntry, "no" | "prev" | "hash">): [State, number] => {
    const base = api.registry();
    const no = base.height + 1 + p.newEntries.length;
    const prev = p.newEntries[0]?.hash ?? base.entries[0].hash;
    const hash = fullHash(`${no}|${e.subject}|${e.category}|${e.by}|${prev}`);
    const entry: RegistryEntry = { ...e, no, prev, hash };
    return [{ ...p, newEntries: [entry, ...p.newEntries] }, no];
  };
  const addAudit = (p: State, ev: Omit<AuditEvent, "id" | "time">): State => ({
    ...p,
    auditExtra: [{ ...ev, id: `x-${p.auditExtra.length + 1}`, time: auditTime() }, ...p.auditExtra],
  });

  const confirmCase = useCallback(
    (caseId: string, subject: string, category: string, conf: string, publish = true) => {
      let no = 0;
      const base = api.registry();
      setS((p) => {
        if (p.confirmed[caseId]) return p;
        if (!publish)
          return addAudit({ ...p, confirmed: { ...p.confirmed, [caseId]: { entry: 0, category, conf, at: nowStamp() } } }, { actor: "Institution A · analyst ra-07 (you)", action: "label", subject: caseId, detail: `${category} · kept local, not published` });
        const keyed = "hmac:" + fnv("k1" + subject).slice(0, 4) + "…" + fnv("k2" + subject).slice(0, 4);
        const [n0, entryNo] = addEntry(p, { subject: keyed, category, conf, by: "A", time: nowStamp(), seals: ["A"], status: "awaiting" });
        no = entryNo;
        const n = addAudit(n0, { actor: "Institution A · analyst ra-07 (you)", action: "flag", subject: `#${entryNo}`, detail: `${category} · ${conf} · case ${caseId}` });
        return { ...n, confirmed: { ...n.confirmed, [caseId]: { entry: entryNo, category, conf, at: nowStamp() } } };
      });
      // computed outside the updater so StrictMode double-invocation can't skew it
      return no || (publish ? base.height + 1 + sRef.current.newEntries.length : 0);
    },
    [],
  );

  const value: Ctx = {
    s,
    done: (id) => s.tasks.includes(id),
    complete,
    toast,
    toasts,
    dismissToast: (id) => setToasts((t) => t.filter((x) => x.id !== id)),
    confirmCase,
    dismissCase: (caseId, reason) =>
      setS((p) =>
        addAudit({ ...p, dismissed: { ...p.dismissed, [caseId]: reason } }, { actor: "Institution A · analyst ra-07 (you)", action: "label", subject: caseId, detail: `false alarm · ${reason}` }),
      ),
    sendHold: (holdId, caseId) =>
      setS((p) =>
        addAudit({ ...p, holdsSent: { ...p.holdsSent, [holdId]: nowStamp() } }, { actor: "Institution A · analyst ra-07 (you)", action: "hold sent", subject: holdId, detail: `case ${caseId} · signed requests to A, B, C` }),
      ),
    cosign: (no) =>
      setS((p) =>
        p.cosigned.includes(no) ? p : addAudit({ ...p, cosigned: [...p.cosigned, no] }, { actor: "Regulator · officer bb-02 (you)", action: "co-sign", subject: `#${no}`, detail: "regulator seal added" }),
      ),
    decide: (disputeId, decision, reason, originalEntry) => {
      if (sRef.current.decisions[disputeId]) return sRef.current.decisions[disputeId].entry;
      const predicted = decision === "retract" ? api.registry().height + 1 + sRef.current.newEntries.length : undefined;
      let entryNo: number | undefined;
      setS((p) => {
        if (p.decisions[disputeId]) return p;
        let n = p;
        if (decision === "retract") {
          const orig = api.registry().entries.find((e) => e.no === originalEntry);
          [n, entryNo] = addEntry(p, { subject: orig?.subject ?? "hmac:—", category: "retraction", conf: "—", by: "R", time: nowStamp(), seals: ["R"], status: "retraction", retracts: originalEntry });
        }
        n = addAudit(n, {
          actor: "Regulator · officer bb-02 (you)",
          action: decision === "retract" ? "retract" : decision === "uphold" ? "dispute upheld" : "evidence requested",
          subject: decision === "retract" ? `#${originalEntry}` : disputeId,
          detail: decision === "retract" ? `Retraction #${entryNo}: ${reason}` : reason,
        });
        return { ...n, decisions: { ...n.decisions, [disputeId]: { decision, reason, entry: entryNo } } };
      });
      return predicted;
    },
    report: (r) => setS((p) => (p.reports.some((x) => x.id === r.id) ? p : { ...p, reports: [{ ...r, at: nowStamp() }, ...p.reports] })),
    markSafe: (id) => setS((p) => (p.safeMarked.includes(id) ? p : { ...p, safeMarked: [...p.safeMarked, id] })),
    setShare: (v) => setS((p) => ({ ...p, shareReports: v })),
    reset: () => {
      setS(EMPTY);
      toast("Demo reset. All tasks and decisions cleared.");
    },
    registry,
    tasksOpen,
    setTasksOpen,
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const memo = useMemo(() => value, [s, toasts, tasksOpen, registry]);
  return <DemoCtx.Provider value={memo}>{children}</DemoCtx.Provider>;
}

export function useDemo(): Ctx {
  const c = useContext(DemoCtx);
  if (!c) throw new Error("useDemo outside DemoProvider");
  return c;
}

/** Completes a task once when the component mounts (e.g. opening a case). */
export function useCompleteOnMount(id: string, when = true) {
  const { complete } = useDemo();
  useEffect(() => {
    if (when) complete(id);
  }, [id, when, complete]);
}
