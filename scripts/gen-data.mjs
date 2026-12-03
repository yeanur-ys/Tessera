// Generates the larger mock-data files in src/data/ deterministically.
// Run: node scripts/gen-data.mjs
// Nothing here is a model or a score: it lays out fixed, fictional data once,
// and the site only replays it.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (name, data) => {
  const p = join(root, "src/data", name);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(data, null, 2) + "\n");
  console.log("wrote", name);
};

// ---------- helpers ----------
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fnv(str, seed = 0x811c9dc5) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  // murmur3 fmix32 so similar inputs give unrelated-looking hashes
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}
const hex = (n, len) => n.toString(16).padStart(8, "0").slice(0, len);
const fullHash = (s) => hex(fnv(s), 8) + hex(fnv(s, 0x9e3779b9), 8) + hex(fnv(s, 0x85ebca6b), 8) + hex(fnv(s, 0xc2b2ae35), 8);
const hmac = (s) => `hmac:${hex(fnv("k1" + s), 4)}…${hex(fnv("k2" + s), 4)}`;

// ---------- hero.json (animation A) ----------
{
  const rand = mulberry32(7);
  const T = 12, G = 3, GROUP_GAP = 30;
  const groups = [
    { id: "A", label: "INSTITUTION A", cols: 5, rows: 6 },
    { id: "B", label: "INSTITUTION B", cols: 4, rows: 6 },
    { id: "C", label: "INSTITUTION C", cols: 5, rows: 6 },
  ];
  const tiles = [];
  let x0 = 0;
  const boxes = [];
  for (const g of groups) {
    const w = g.cols * (T + G) - G;
    const h = g.rows * (T + G) - G;
    boxes.push({ id: g.id, label: g.label, x: x0 - 7, y: -7, w: w + 14, h: h + 14 });
    for (let r = 0; r < g.rows; r++)
      for (let c = 0; c < g.cols; c++)
        tiles.push({
          i: tiles.length,
          g: g.id,
          x: x0 + c * (T + G) + Math.round((rand() - 0.5) * 2),
          y: r * (T + G) + Math.round((rand() - 0.5) * 2),
          d: +(rand() * 0.15).toFixed(3),
        });
    x0 += w + GROUP_GAP;
  }
  const at = (g, c, r) => {
    const gi = groups.findIndex((x) => x.id === g);
    const offset = groups.slice(0, gi).reduce((s, x) => s + x.cols * x.rows, 0);
    return offset + r * groups[gi].cols + c;
  };
  const origin = at("A", 2, 3);
  const links = [
    { from: origin, to: at("A", 3, 1), hop: 1 },
    { from: origin, to: at("B", 1, 2), hop: 1 },
    { from: origin, to: at("B", 0, 4), hop: 1 },
    { from: at("B", 1, 2), to: at("C", 2, 1), hop: 2 },
    { from: at("B", 0, 4), to: at("C", 1, 4), hop: 2 },
    { from: at("A", 3, 1), to: at("B", 3, 0), hop: 2 },
    { from: at("C", 2, 1), to: at("C", 4, 2), hop: 3 },
  ];
  out("hero.json", {
    tile: T,
    width: x0 - GROUP_GAP,
    height: 6 * (T + G) - G,
    origin,
    decay: [1, 0.6, 0.36, 0.22],
    boxes,
    tiles,
    links,
  });
}

// ---------- thresholds.json (animation I) ----------
{
  const legitTotal = 8_64_000; // events in 7 days scored by the engine (illustrative)
  const legitPct = [6.0, 14.5, 19.0, 17.5, 13.0, 9.6, 7.0, 5.2, 3.6, 2.4, 1.4, 0.3, 0.18, 0.12, 0.08, 0.05, 0.035, 0.02, 0.01, 0.005];
  const legit = legitPct.map((p) => Math.round((legitTotal * p) / 100));
  const fraud = [2, 3, 4, 5, 6, 8, 10, 12, 15, 19, 24, 36, 52, 70, 96, 128, 162, 196, 214, 136];
  const L = legit.reduce((a, b) => a + b, 0);
  const F = fraud.reduce((a, b) => a + b, 0);
  const AVG_LOSS = 11000;
  const sumFrom = (arr, i) => arr.slice(i).reduce((a, b) => a + b, 0);
  const results = {};
  for (let s = 1; s <= 19; s++) {
    for (let d = s + 1; d <= 20; d++) {
      const fraudStopped = sumFrom(fraud, s) / F;
      const legitTouched = sumFrom(legit, s) / L;
      const legitDeclined = d >= 20 ? 0 : sumFrom(legit, d) / L;
      const fraudDeclined = d >= 20 ? 0 : sumFrom(fraud, d) / F;
      results[`${(s / 20).toFixed(2)}|${(d / 20).toFixed(2)}`] = {
        fraudStopped: +(fraudStopped * 100).toFixed(1),
        legitSteppedUp: +((legitTouched - legitDeclined) * 100).toFixed(2),
        legitDeclined: +(legitDeclined * 100).toFixed(3),
        fraudDeclined: +(fraudDeclined * 100).toFixed(1),
        lossPrevented: Math.round(sumFrom(fraud, s) * AVG_LOSS),
      };
    }
  }
  out("thresholds.json", {
    window: "last 7 days",
    step: 0.05,
    live: { stepUp: 0.6, decline: 0.85 },
    draft: { stepUp: 0.55, decline: 0.85 },
    avgLoss: AVG_LOSS,
    totals: { legit: L, fraud: F },
    bins: legit.map((l, i) => ({ from: +(i / 20).toFixed(2), to: +((i + 1) / 20).toFixed(2), legit: l, fraud: fraud[i] })),
    results,
  });
}

// ---------- graph.json (animation E) ----------
{
  const rand = mulberry32(42);
  const W = 1120, H = 620;
  const boxes = {
    A: { x: 20, y: 40, w: 400, h: 560, label: "INSTITUTION A (MFS) · YOU" },
    B: { x: 460, y: 40, w: 300, h: 560, label: "INSTITUTION B (BANK)" },
    C: { x: 800, y: 40, w: 300, h: 560, label: "INSTITUTION C (MFS)" },
  };
  const N = [];
  const add = (id, kind, inst, flagged = false, meta = {}) => {
    const label = inst === "A" ? id : hmac(inst + id).replace(/^hmac:(\w{4})…\w{4}$/, `${inst}·hmac:$1…`);
    N.push({ id, kind, inst, label, flagged, ...meta });
  };
  // Institution A: the ring around agent AG-Z-221 plus ordinary customers
  add("W-1043", "wallet", "A", true, { area: "Jatrabari", opened: "29 Nov", note: "Flagged by Institution B (#8806)" });
  add("W-1077", "wallet", "A", true, { area: "Jatrabari", opened: "1 Dec" });
  add("W-1102", "wallet", "A", true, { area: "Jatrabari", opened: "2 Dec" });
  add("W-1118", "wallet", "A", true, { area: "Demra", opened: "2 Dec" });
  add("W-1125", "wallet", "A", false, { area: "Jatrabari", opened: "2 Dec" });
  add("W-1131", "wallet", "A", false, { area: "Sayedabad", opened: "14 Mar" });
  add("W-2207", "wallet", "A", false, { area: "Mirpur", opened: "8 Feb 2023" });
  add("W-2290", "wallet", "A", false, { area: "Mirpur", opened: "21 Jul 2024" });
  add("W-3015", "wallet", "A", false, { area: "Gazipur", opened: "3 Jan" });
  add("W-3022", "wallet", "A", false, { area: "Gazipur", opened: "11 Sep 2024" });
  add("AG-Z-221", "agent", "A", true, { area: "Jatrabari", note: "41 cash-outs in 3 h (usual: 4)" });
  add("AG-M-104", "agent", "A", false, { area: "Mirpur 10" });
  add("DV-7Q3", "device", "A", true, { note: "12 wallets in 24 h" });
  add("DV-2K9", "device", "A", false, {});
  add("SIM-88K", "sim", "A", true, { note: "New SIM, 6 days old" });
  // Institution B (bank): seen only as keyed hashes
  for (const [id, kind, fl] of [
    ["b-acct-1", "wallet", true], ["b-acct-2", "wallet", true], ["b-acct-3", "wallet", true],
    ["b-acct-4", "wallet", false], ["b-acct-5", "wallet", false], ["b-acct-6", "wallet", false],
    ["b-acct-7", "wallet", false], ["b-dev-1", "device", true], ["b-dev-2", "device", false],
    ["b-sim-1", "sim", true], ["b-sim-2", "sim", false], ["b-acct-8", "wallet", false],
  ]) add(id, kind, "B", fl);
  // Institution C (MFS)
  for (const [id, kind, fl] of [
    ["c-w-1", "wallet", true], ["c-w-2", "wallet", true], ["c-w-3", "wallet", false],
    ["c-w-4", "wallet", false], ["c-w-5", "wallet", false], ["c-w-6", "wallet", false],
    ["c-w-7", "wallet", false], ["c-ag-1", "agent", true], ["c-ag-2", "agent", false],
    ["c-dev-1", "device", false], ["c-sim-1", "sim", false], ["c-w-8", "wallet", false],
  ]) add(id, kind, "C", fl);

  const E = [];
  const e = (a, b, kind = "transfer") => E.push({ s: a, t: b, kind });
  // A internal
  for (const w of ["W-1043", "W-1077", "W-1102", "W-1118", "W-1125"]) e(w, "AG-Z-221", "cash-out");
  for (const w of ["W-1043", "W-1077", "W-1125"]) e(w, "DV-7Q3", "device");
  e("W-1102", "SIM-88K", "sim"); e("W-1118", "SIM-88K", "sim");
  e("W-1131", "AG-Z-221", "cash-out");
  e("W-2207", "AG-M-104", "cash-out"); e("W-2290", "AG-M-104", "cash-out");
  e("W-2207", "W-2290"); e("W-2290", "DV-2K9", "device"); e("W-3015", "W-3022");
  e("W-3015", "DV-2K9", "device"); e("W-1131", "W-2207");
  // B internal
  for (const a of ["b-acct-1", "b-acct-2", "b-acct-3"]) e(a, "b-dev-1", "device");
  e("b-acct-1", "b-sim-1", "sim"); e("b-acct-3", "b-sim-1", "sim");
  e("b-acct-4", "b-dev-2", "device"); e("b-acct-5", "b-dev-2", "device");
  e("b-acct-6", "b-acct-7"); e("b-acct-4", "b-acct-5"); e("b-acct-7", "b-sim-2", "sim");
  e("b-acct-8", "b-acct-6"); e("b-acct-2", "b-acct-4");
  // C internal
  e("c-w-1", "c-ag-1", "cash-out"); e("c-w-2", "c-ag-1", "cash-out"); e("c-w-3", "c-ag-1", "cash-out");
  e("c-w-4", "c-ag-2", "cash-out"); e("c-w-5", "c-ag-2", "cash-out"); e("c-w-6", "c-w-7");
  e("c-w-4", "c-dev-1", "device"); e("c-w-6", "c-dev-1", "device"); e("c-w-7", "c-sim-1", "sim");
  e("c-w-8", "c-w-5"); e("c-w-2", "c-w-3");
  // Cross-institution links: only visible in the network view
  const cross = [
    ["W-1043", "b-acct-1", "transfer"], ["W-1077", "b-acct-2", "transfer"],
    ["DV-7Q3", "b-dev-1", "same device"], ["SIM-88K", "b-sim-1", "same SIM"],
    ["b-acct-3", "c-w-1", "transfer"], ["b-acct-2", "c-w-2", "transfer"],
    ["W-1102", "c-w-1", "transfer"], ["AG-Z-221", "c-ag-1", "same agent"],
    ["W-1118", "c-w-2", "transfer"], ["W-2207", "b-acct-6", "transfer"],
    ["W-3022", "c-w-6", "transfer"],
  ];
  for (const [a, b, k] of cross) E.push({ s: a, t: b, kind: k, cross: true });

  // tiny deterministic force layout
  function layout(nodes, edges, bounds, iters = 600) {
    const P = new Map(nodes.map((n) => [n.id, { x: bounds.x + 30 + rand() * (bounds.w - 60), y: bounds.y + 40 + rand() * (bounds.h - 80) }]));
    const k = Math.sqrt((bounds.w * bounds.h) / nodes.length) * 0.52;
    const cx = bounds.x + bounds.w / 2, cy = bounds.y + bounds.h / 2;
    for (let it = 0; it < iters; it++) {
      const temp = 18 * (1 - it / iters) + 0.5;
      const D = new Map(nodes.map((n) => [n.id, { x: 0, y: 0 }]));
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) {
          const a = P.get(nodes[i].id), b = P.get(nodes[j].id);
          let dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.max(1, Math.hypot(dx, dy));
          const f = (k * k) / d;
          dx /= d; dy /= d;
          D.get(nodes[i].id).x += dx * f; D.get(nodes[i].id).y += dy * f;
          D.get(nodes[j].id).x -= dx * f; D.get(nodes[j].id).y -= dy * f;
        }
      for (const ed of edges) {
        const a = P.get(ed.s), b = P.get(ed.t);
        if (!a || !b) continue;
        let dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const f = (d * d) / k;
        dx /= d; dy /= d;
        D.get(ed.s).x -= dx * f; D.get(ed.s).y -= dy * f;
        D.get(ed.t).x += dx * f; D.get(ed.t).y += dy * f;
      }
      for (const n of nodes) {
        const p = P.get(n.id), d = D.get(n.id);
        d.x += (cx - p.x) * 2.2; d.y += (cy - p.y) * 2.2;
        const m = Math.max(1, Math.hypot(d.x, d.y));
        p.x += (d.x / m) * Math.min(m, temp);
        p.y += (d.y / m) * Math.min(m, temp);
        p.x = Math.min(bounds.x + bounds.w - 28, Math.max(bounds.x + 28, p.x));
        p.y = Math.min(bounds.y + bounds.h - 28, Math.max(bounds.y + 40, p.y));
      }
    }
    // rescale to fill the bounds (leaving room for labels)
    const xs = [...P.values()].map((p) => p.x), ys = [...P.values()].map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const pad = { l: 40, r: 40, t: 50, b: 36 };
    for (const p of P.values()) {
      p.x = bounds.x + pad.l + ((p.x - x0) / Math.max(1, x1 - x0)) * (bounds.w - pad.l - pad.r);
      p.y = bounds.y + pad.t + ((p.y - y0) / Math.max(1, y1 - y0)) * (bounds.h - pad.t - pad.b);
    }
    return P;
  }
  const local = new Map();
  for (const inst of ["A", "B", "C"]) {
    const nodes = N.filter((n) => n.inst === inst);
    const ids = new Set(nodes.map((n) => n.id));
    const P = layout(nodes, E.filter((x) => !x.cross && ids.has(x.s) && ids.has(x.t)), boxes[inst]);
    for (const [id, p] of P) local.set(id, p);
  }
  const net = layout(N, E, { x: 60, y: 30, w: 1000, h: 570 }, 1200);
  out("graph.json", {
    width: W,
    height: H,
    boxes,
    nodes: N.map((n) => ({
      ...n,
      local: { x: Math.round(local.get(n.id).x), y: Math.round(local.get(n.id).y) },
      network: { x: Math.round(net.get(n.id).x), y: Math.round(net.get(n.id).y) },
    })),
    edges: E,
  });
}

// ---------- registry.json ----------
{
  const rows = [
    // no, category, conf, by, time, status, extra
    [8787, "mule wallet", "high", "A", "27 Nov", "active", true],
    [8788, "fake care no.", "high", "B", "27 Nov", "active", true],
    [8789, "prize-lure sender", "med", "C", "28 Nov", "active", false],
    [8790, "fake care no.", "high", "B", "28 Nov", "retracted", true],
    [8791, "device farm", "high", "C", "28 Nov", "active", true],
    [8792, "mule wallet", "med", "A", "29 Nov", "active", false],
    [8793, "SIM-swap number", "high", "B", "29 Nov", "active", true],
    [8794, "mule wallet", "high", "C", "29 Nov", "active", true],
    [8795, "agent ring", "high", "A", "30 Nov", "active", true],
    [8796, "mule wallet", "med", "C", "30 Nov", "active", false],
    [8797, "prize-lure sender", "high", "A", "30 Nov", "active", true],
    [8798, "job-lure sender", "med", "B", "1 Dec", "active", false],
    [8799, "mule wallet", "high", "B", "1 Dec", "active", true],
    [8800, "device farm", "med", "A", "1 Dec", "active", false],
    [8801, "retraction", "—", "R", "1 Dec", "retraction", true],
    [8802, "fake care no.", "high", "C", "1 Dec", "active", true],
    [8803, "mule wallet", "high", "A", "2 Dec", "active", true],
    [8804, "parcel-fee sender", "med", "B", "2 Dec", "active", false],
    [8805, "SIM-swap number", "high", "C", "2 Dec", "active", true],
    [8806, "mule wallet", "high", "B", "Yest.", "awaiting", false],
    [8807, "account takeover", "med", "A", "Yest.", "active", false],
    [8808, "prize-lure sender", "high", "C", "Yest.", "active", true],
    [8809, "mule wallet", "high", "B", "08:47", "awaiting", false],
    [8810, "fake care no.", "high", "A", "09:12", "awaiting", false],
    [8811, "device farm", "med", "C", "09:58", "awaiting", false],
  ];
  let prev = "0x" + fullHash("genesis-8786");
  const entries = rows.map(([no, category, conf, by, time, status, cosigned]) => {
    const subject = no === 8796 ? "hmac:d41c…3a07" : hmac("subject" + no);
    const hash = "0x" + fullHash(`${no}|${subject}|${category}|${by}|${prev}`);
    const seals = by === "R" ? ["R"] : cosigned ? [by, "R"] : [by];
    const e = { no, subject, category, conf, by, time, seals, status, prev, hash };
    if (no === 8790) e.retractedBy = 8801;
    if (no === 8801) e.retracts = 8790;
    if (no === 8806) e.subject = hmac("W-1043@B");
    prev = hash;
    return e;
  });
  out("registry.json", { height: 8811, entries: entries.reverse() });
}

// ---------- rounds.json (animation F) ----------
{
  const rand = mulberry32(11);
  const rounds = [];
  for (let r = 1; r <= 26; r++) {
    const g = 0.7 + 0.24 * (1 - Math.exp(-r / 9)) + (rand() - 0.5) * 0.006;
    const l = (base, slope) => base + slope * (1 - Math.exp(-r / 14)) + (rand() - 0.5) * 0.01;
    rounds.push({
      round: r,
      global: +g.toFixed(3),
      A: +l(0.66, 0.1).toFixed(3),
      B: +l(0.61, 0.09).toFixed(3),
      C: +l(0.64, 0.08).toFixed(3),
      updates: { A: Math.round(9000 + rand() * 3000), B: Math.round(6000 + rand() * 2500), C: Math.round(8000 + rand() * 2500) },
    });
  }
  out("rounds.json", { current: 16, rounds });
}

// ---------- disputes.json (flow series for D-118) ----------
{
  const rand = mulberry32(118);
  const shopIn = [];
  let t = 8 * 60 + 34;
  while (t < 19 * 60 + 40) {
    const amt = [40, 60, 85, 120, 150, 180, 220, 260, 340, 410, 480, 560, 640][Math.floor(rand() * 13)] + Math.floor(rand() * 4) * 5;
    shopIn.push({ t, amount: amt, dir: "in" });
    t += 4 + Math.floor(rand() * 14);
  }
  const shopOut = [{ t: 18 * 60 + 12, amount: 9800, dir: "out", note: "to wholesaler (Kawran Bazar)" }];
  const muleIn = [
    { t: 10 * 60 + 2, amount: 25000, dir: "in" }, { t: 10 * 60 + 4, amount: 49500, dir: "in" },
    { t: 10 * 60 + 6, amount: 18750, dir: "in" }, { t: 10 * 60 + 11, amount: 32400, dir: "in" },
    { t: 10 * 60 + 14, amount: 41200, dir: "in" }, { t: 10 * 60 + 19, amount: 18150, dir: "in" },
  ];
  const muleOut = [
    { t: 10 * 60 + 9, amount: 74000, dir: "out", note: "cash-out AG-Z-221" },
    { t: 10 * 60 + 17, amount: 50000, dir: "out", note: "cash-out AG-Z-221" },
    { t: 10 * 60 + 24, amount: 59000, dir: "out", note: "cash-out AG-Z-221" },
  ];
  const disputes = [
    {
      id: "D-118", entry: 8796, status: "open", filed: "2 Dec, 16:40", via: "C", area: "Mirpur 11",
      filer: "Shop owner (grocery)", category: "mule wallet", conf: "med",
      quote: "My shop wallet was flagged. I sell groceries; many customers pay me every day.",
      evidence: [
        "Flagged by Institution C on 30 Nov for 'many senders in one day'",
        "Wallet age: 3 years 4 months",
        "Senders in 7 days: 412, median Tk 180, 96% within 3 km of Mirpur 11",
        "Largest single payment: Tk 640",
        "No cash-out within 1 h of receiving money in 30 days",
      ],
      flows: {
        shop: { label: "D-118 · shop wallet", series: [...shopIn, ...shopOut].sort((a, b) => a.t - b.t) },
        mule: { label: "W-1043 · confirmed mule (A-2291)", series: [...muleIn, ...muleOut].sort((a, b) => a.t - b.t) },
      },
    },
    {
      id: "D-119", entry: 8803, status: "new", filed: "Today, 09:05", via: "A", area: "Jatrabari",
      filer: "Student", category: "mule wallet", conf: "high",
      quote: "Someone asked to use my wallet for a scholarship payment. I didn't know it was a scam.",
      evidence: ["Received Tk 48,200 from 3 senders in 12 min", "Cashed out Tk 47,000 at AG-Z-221 within 20 min", "Wallet opened 26 days ago"],
    },
    {
      id: "D-116", entry: 8800, status: "evidence", filed: "1 Dec, 12:18", via: "A", area: "Gazipur",
      filer: "Garment-factory supervisor", category: "device farm", conf: "med",
      quote: "Our office phone pays salary advances to 14 workers. That's why many wallets use it.",
      evidence: ["14 wallets on one device in 24 h", "All wallets are 6+ months old", "Payments go out, not in"],
    },
    {
      id: "D-112", entry: 8792, status: "upheld", filed: "29 Nov, 18:30", via: "A", area: "Narayanganj",
      filer: "Wallet holder", category: "mule wallet", conf: "med",
      quote: "I only received money from my cousin.",
      evidence: ["9 senders, none in contacts", "Cash-out within 8 min, 6 times in 2 days"],
      decision: { by: "Regulator", reason: "Pattern matches mule behaviour; no supporting documents provided." },
    },
  ];
  out("disputes.json", { axis: { from: 8 * 60, to: 20 * 60 }, disputes });
}

// ---------- audit.json ----------
{
  const ev = [
    ["03 Dec 10:31:07", "Institution A · analyst ra-07", "hold expired", "H-306", "Time-box ended; Tk 22,900 released"],
    ["03 Dec 09:58:44", "Institution C · analyst cs-02", "flag", "#8811", "device farm · med"],
    ["03 Dec 09:40:12", "System", "model round", "round 16", "3 of 3 updates aggregated · global v16"],
    ["03 Dec 09:12:30", "Institution A · analyst ra-03", "flag", "#8810", "fake care no. · high"],
    ["03 Dec 09:05:51", "Institution A · support", "dispute filed", "D-119", "against #8803"],
    ["03 Dec 08:47:19", "Institution B · analyst bk-11", "flag", "#8809", "mule wallet · high"],
    ["03 Dec 08:20:02", "Institution B · analyst bk-11", "hold sent", "H-312", "Tk 2,49,750 · to C"],
    ["03 Dec 08:19:58", "Institution C · system", "hold accepted", "H-312", "held before cash-out"],
    ["03 Dec 07:55:40", "Institution C · analyst cs-02", "hold sent", "H-309", "Tk 47,550 · to A"],
    ["03 Dec 07:55:43", "Institution A · system", "hold accepted", "H-309", "held"],
    ["02 Dec 22:14:09", "Regulator · officer bb-02", "co-sign", "#8808", "prize-lure sender"],
    ["02 Dec 21:40:31", "Institution C · analyst cs-05", "flag", "#8808", "prize-lure sender · high"],
    ["02 Dec 20:03:12", "Institution A · analyst ra-07", "flag", "#8807", "account takeover · med"],
    ["02 Dec 18:27:44", "Institution B · analyst bk-04", "flag", "#8806", "mule wallet · high"],
    ["02 Dec 16:40:15", "Institution C · support", "dispute filed", "D-118", "against #8796"],
    ["02 Dec 15:10:02", "System", "model round", "round 15", "3 of 3 updates aggregated · global v15"],
    ["02 Dec 14:52:37", "Regulator · officer bb-05", "co-sign", "#8805", "SIM-swap number"],
    ["02 Dec 14:31:20", "Institution C · analyst cs-05", "flag", "#8805", "SIM-swap number · high"],
    ["02 Dec 12:08:56", "Institution B · analyst bk-04", "flag", "#8804", "parcel-fee sender · med"],
    ["02 Dec 11:46:03", "Regulator · officer bb-02", "co-sign", "#8803", "mule wallet"],
    ["02 Dec 11:02:41", "Institution A · analyst ra-03", "flag", "#8803", "mule wallet · high"],
    ["02 Dec 10:12:18", "Institution A · analyst ra-03", "hold expired", "H-301", "Time-box ended; Tk 38,600 released"],
    ["02 Dec 09:47:55", "Regulator · officer bb-02", "co-sign", "#8802", "fake care no."],
    ["01 Dec 23:19:30", "Institution C · analyst cs-02", "flag", "#8802", "fake care no. · high"],
    ["01 Dec 19:44:12", "Regulator · officer bb-05", "retract", "#8790", "Retraction #8801: number reassigned by operator"],
    ["01 Dec 15:30:00", "System", "model round", "round 14", "3 of 3 updates aggregated · global v14"],
    ["01 Dec 14:15:27", "Institution A · analyst ra-07", "flag", "#8800", "device farm · med"],
    ["01 Dec 12:18:40", "Institution A · support", "dispute filed", "D-116", "against #8800"],
    ["01 Dec 11:02:33", "Regulator · officer bb-02", "co-sign", "#8799", "mule wallet"],
    ["01 Dec 10:41:05", "Institution B · analyst bk-11", "flag", "#8799", "mule wallet · high"],
    ["01 Dec 09:20:44", "Institution B · analyst bk-04", "flag", "#8798", "job-lure sender · med"],
    ["30 Nov 21:17:09", "Regulator · officer bb-05", "co-sign", "#8797", "prize-lure sender"],
    ["30 Nov 20:55:12", "Institution A · analyst ra-03", "flag", "#8797", "prize-lure sender · high"],
    ["30 Nov 17:31:58", "Institution C · analyst cs-05", "flag", "#8796", "mule wallet · med"],
    ["30 Nov 13:04:26", "Regulator · officer bb-02", "co-sign", "#8795", "agent ring"],
    ["30 Nov 12:40:01", "Institution A · analyst ra-07", "flag", "#8795", "agent ring · high"],
    ["30 Nov 12:41:15", "Institution A · analyst ra-07", "hold sent", "H-298", "Tk 1,12,400 · to B, C"],
    ["30 Nov 12:41:19", "Institution B · system", "hold accepted", "H-298", "held"],
    ["30 Nov 12:43:02", "Institution C · system", "hold late", "H-298", "Tk 31,700 cashed out before hold"],
    ["29 Nov 18:30:22", "Institution A · support", "dispute filed", "D-112", "against #8792"],
    ["29 Nov 22:02:47", "Regulator · officer bb-05", "dispute upheld", "D-112", "Pattern matches mule behaviour"],
  ];
  const events = ev.map(([time, actor, action, subject, detail], i) => ({ id: `ev-${ev.length - i}`, time, actor, action, subject, detail }));
  out("audit.json", { events });
  const csv = ["time,actor,action,subject,detail", ...events.map((e) => [e.time, e.actor, e.action, e.subject, e.detail].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
  writeFileSync(join(root, "public/audit-log.csv"), "# ILLUSTRATIVE DATA · Tessera Round 1 mockup · no real customers\n" + csv + "\n");
  console.log("wrote public/audit-log.csv");
}
