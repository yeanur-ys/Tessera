// Screens read data only through these functions. Today they return fixed JSON;
// in the build phase they call FastAPI and no screen changes (§9).
import hero from "@/data/hero.json";
import stream from "@/data/stream.json";
import messages from "@/data/messages.json";
import numbers from "@/data/numbers.json";
import alerts from "@/data/alerts.json";
import cases from "@/data/cases.json";
import graph from "@/data/graph.json";
import registry from "@/data/registry.json";
import thresholds from "@/data/thresholds.json";
import holds from "@/data/holds.json";
import disputes from "@/data/disputes.json";
import rounds from "@/data/rounds.json";
import health from "@/data/health.json";
import audit from "@/data/audit.json";

export type Verdict = "scam" | "risky" | "safe";
export type Message = {
  id: string;
  sender: string;
  time: string;
  lang: string;
  verdict: Verdict;
  text: string;
  category: string;
  reasons: string[];
  highlights: string[];
  hash?: string;
};

export type Alert = {
  id: string;
  risk: number;
  type: string;
  subject: string;
  links: string;
  source: "Local" | "Network" | "Registry" | string;
  ageMin: number;
  status: "new" | "review" | "held" | string;
  area: string;
  caseId: string | null;
};

export type NodeKind = "wallet" | "device" | "agent" | "sim";
export type CaseNode = { id: string; kind: NodeKind | string; x: number; y: number; label: string; inst?: string; note?: string };
export type CaseFile = {
  id: string;
  type: string;
  risk: number;
  subject: string;
  place: string;
  opened: string;
  source: string;
  target: string;
  confirmLabel: string;
  stamp: string;
  categories: string[];
  why: { text: string; detail?: string; network?: boolean }[];
  graph: { nodes: CaseNode[]; edges: string[][] };
  timeline: { t: string; text: string }[];
  transactions: { t: string; from: string; to: string; amount: number; kind: string; decision: string }[];
  scores: { rules: number; model: number; graph: number; combined: number };
  hold: string | null;
};

export type GraphNode = {
  id: string;
  kind: string;
  inst: string;
  label: string;
  flagged: boolean;
  area?: string;
  opened?: string;
  note?: string;
  local: { x: number; y: number };
  network: { x: number; y: number };
};
export type GraphEdge = { s: string; t: string; kind: string; cross?: boolean };

export type RegistryEntry = {
  no: number;
  subject: string;
  category: string;
  conf: string;
  by: string;
  time: string;
  seals: string[];
  status: "active" | "awaiting" | "retracted" | "retraction" | string;
  prev: string;
  hash: string;
  retractedBy?: number;
  retracts?: number;
};

export type HoldBranch = { inst: string; to: string; amount: number; outcome: "held" | "cashed" | string; note: number; pkt: number };
export type Hold = { id: string; case: string; status: string; sent: string | null; from: string; branches: HoldBranch[]; result?: string };

export type FlowPoint = { t: number; amount: number; dir: "in" | "out" | string; note?: string };
export type Dispute = {
  id: string;
  entry: number;
  status: string;
  filed: string;
  via: string;
  area: string;
  filer: string;
  category: string;
  conf: string;
  quote: string;
  evidence: string[];
  flows?: { shop: { label: string; series: FlowPoint[] }; mule: { label: string; series: FlowPoint[] } };
  decision?: { by: string; reason: string };
};

export type Round = { round: number; global: number; A: number; B: number; C: number; updates: Record<string, number> };
export type AuditEvent = { id: string; time: string; actor: string; action: string; subject: string; detail: string };

export const api = {
  hero: () => hero,
  stream: () => stream,
  messages: () => messages as Message[],
  message: (id: string) => (messages as Message[]).find((m) => m.id === id),
  numbers: () => numbers.presets,
  alerts: () => ({ ...alerts, alerts: alerts.alerts as Alert[], incoming: alerts.incoming as Alert[] }),
  cases: () => cases.cases as CaseFile[],
  caseFile: (id: string) => (cases.cases as CaseFile[]).find((c) => c.id === id),
  graph: () => ({ ...graph, nodes: graph.nodes as GraphNode[], edges: graph.edges as GraphEdge[] }),
  registry: () => ({ height: registry.height, entries: registry.entries as RegistryEntry[] }),
  thresholds: () => thresholds as typeof thresholds & { results: Record<string, ThresholdResult> },
  holds: () => ({ ...holds, holds: holds.holds as Hold[] }),
  hold: (id: string) => (holds.holds as Hold[]).find((h) => h.id === id),
  disputes: () => ({ axis: disputes.axis, disputes: disputes.disputes as Dispute[] }),
  dispute: (id: string) => (disputes.disputes as Dispute[]).find((d) => d.id === id),
  rounds: () => ({ current: rounds.current, rounds: rounds.rounds as Round[] }),
  health: () => health,
  audit: () => audit.events as AuditEvent[],
};

export type ThresholdResult = {
  fraudStopped: number;
  legitSteppedUp: number;
  legitDeclined: number;
  fraudDeclined: number;
  lossPrevented: number;
};
