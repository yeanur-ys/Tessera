// Writes alerts.json, cases.json and holds.json. Hand-authored mock data; the
// script only lays out circle positions and keeps IDs consistent across files.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (name, data) => {
  writeFileSync(join(root, "src/data", name), JSON.stringify(data, null, 2) + "\n");
  console.log("wrote", name);
};

// ---------- alerts ----------
const A = (id, risk, type, subject, links, source, ageMin, status, area, caseId = null) => ({ id, risk, type, subject, links, source, ageMin, status, area, caseId });
const alerts = [
  A("A-2291", 0.94, "Agent ring", "AG-Z-221", "41 wallets", "Network", 6, "new", "Jatrabari", "A-2291"),
  A("A-2288", 0.88, "Device farm", "DV-7Q3", "12 wallets", "Local", 14, "new", "Jatrabari", "A-2288"),
  A("A-2285", 0.81, "SIM swap", "019•••7316", "new SIM, 1 acct", "Local", 22, "review", "Gazipur", "A-2285"),
  A("A-2283", 0.67, "Mule wallet", "W-1043", "flagged by B", "Registry", 61, "review", "Jatrabari", "A-2291"),
  A("A-2280", 0.79, "Account takeover", "W-2290", "new device + PIN reset", "Local", 74, "new", "Mirpur"),
  A("A-2279", 0.74, "Agent ring", "AG-N-077", "17 wallets", "Network", 118, "review", "Narayanganj"),
  A("A-2276", 0.72, "Device farm", "DV-3R1", "8 wallets", "Local", 131, "review", "Gazipur"),
  A("A-2274", 0.69, "SIM swap", "018•••5502", "new SIM, 2 accts", "Network", 170, "review", "Mirpur"),
  A("A-2270", 0.66, "Mule wallet", "W-1988", "flagged by C", "Registry", 196, "review", "Narayanganj"),
  A("A-2268", 0.63, "Account takeover", "W-0751", "3 devices in 1 h", "Local", 242, "review", "Jatrabari"),
  A("A-2265", 0.61, "Agent ring", "AG-M-310", "9 wallets", "Local", 301, "review", "Mirpur"),
  A("A-2261", 0.58, "Device farm", "DV-8T6", "6 wallets", "Local", 356, "review", "Gazipur"),
  A("A-2259", 0.57, "SIM swap", "017•••1190", "new SIM, 1 acct", "Local", 412, "held", "Narayanganj"),
  A("A-2255", 0.55, "Mule wallet", "W-2731", "flagged by B", "Registry", 488, "held", "Mirpur"),
  A("A-2252", 0.53, "Account takeover", "W-3360", "PIN reset abroad", "Local", 547, "review", "Gazipur"),
  A("A-2249", 0.52, "Agent ring", "AG-G-019", "6 wallets", "Network", 603, "review", "Gazipur"),
  A("A-2246", 0.51, "Device farm", "DV-1J2", "5 wallets", "Local", 668, "review", "Jatrabari"),
  A("A-2243", 0.5, "SIM swap", "019•••4402", "new SIM, 1 acct", "Local", 721, "review", "Mirpur"),
];
const incoming = [
  A("A-2292", 0.83, "Agent ring", "AG-Z-221", "+6 wallets", "Network", 0, "new", "Jatrabari", "A-2291"),
  A("A-2293", 0.71, "SIM swap", "017•••6635", "new SIM, 1 acct", "Local", 0, "new", "Mirpur"),
  A("A-2294", 0.76, "Mule wallet", "W-1131", "flagged by C", "Registry", 0, "new", "Sayedabad"),
  A("A-2295", 0.64, "Account takeover", "W-3022", "new device + PIN reset", "Local", 0, "new", "Gazipur"),
];
out("alerts.json", {
  kpis: {
    events: { value: 1240000, spark: [9.1, 9.8, 10.4, 9.9, 11.2, 11.8, 12.4] },
    steppedUp: { value: 3912, spark: [3120, 3380, 3290, 3610, 3540, 3780, 3912] },
    declined: { value: 611, spark: [402, 455, 438, 521, 498, 566, 611] },
    openAlerts: { value: 18, delta: 5, spark: [9, 11, 10, 14, 12, 13, 18] },
    onHold: { value: 482300, holds: 3, spark: [120000, 95000, 210500, 188000, 301000, 266400, 482300] },
  },
  alerts,
  incoming,
});

// ---------- cases ----------
const ring = (cx, cy, rx, ry, n, start = -Math.PI / 2) =>
  Array.from({ length: n }, (_, i) => {
    const a = start + (i / n) * Math.PI * 2;
    return { x: Math.round(cx + rx * Math.cos(a)), y: Math.round(cy + ry * Math.sin(a)) };
  });

const farmWallets = ["W-1043", "W-1077", "W-1125", "W-1209", "W-1211", "W-1214", "W-1220", "W-1226", "W-1231", "W-1237", "W-1240", "W-1246"];
const farmPos = ring(300, 185, 230, 140, farmWallets.length);

const cases = [
  {
    id: "A-2291",
    type: "AGENT RING",
    risk: 0.94,
    subject: "AG-Z-221",
    place: "Agent: Jatrabari",
    opened: "Today 10:31",
    source: "Network",
    target: "W-1043",
    confirmLabel: "Confirm mule",
    stamp: "CONFIRMED MULE",
    categories: ["mule wallet", "agent ring", "device farm"],
    why: [
      { text: "41 wallets cashed out at one agent in 3 h", detail: "usual: 4" },
      { text: "29 wallets are less than 48 h old", detail: "opened in Jatrabari and Demra" },
      { text: "W-1043 already flagged by Institution B", detail: "registry #8806 · keyed hash match", network: true },
      { text: "6 wallets share device DV-7Q3", detail: "see case A-2288" },
    ],
    graph: {
      nodes: [
        { id: "W-1043", kind: "wallet", x: 90, y: 75, label: "W-1043", note: "flagged by B" },
        { id: "W-1077", kind: "wallet", x: 90, y: 155, label: "W-1077" },
        { id: "W-1102", kind: "wallet", x: 90, y: 235, label: "W-1102" },
        { id: "W-1118", kind: "wallet", x: 90, y: 310, label: "W-1118" },
        { id: "AG-Z-221", kind: "agent", x: 290, y: 195, label: "AG-Z-221" },
        { id: "DV-7Q3", kind: "device", x: 300, y: 70, label: "DV-7Q3" },
        { id: "W-1125", kind: "wallet", x: 480, y: 50, label: "W-1125" },
        { id: "SIM-88K", kind: "sim", x: 280, y: 320, label: "SIM-88K" },
        { id: "B-acct", kind: "wallet", x: 470, y: 130, label: "hmac:3fa9…(B)", inst: "B" },
        { id: "C-wallet", kind: "wallet", x: 490, y: 270, label: "hmac:6b2e…(C)", inst: "C" },
      ],
      edges: [
        ["W-1043", "AG-Z-221"], ["W-1077", "AG-Z-221"], ["W-1102", "AG-Z-221"], ["W-1118", "AG-Z-221"],
        ["W-1043", "DV-7Q3"], ["W-1077", "DV-7Q3"], ["W-1125", "DV-7Q3"],
        ["W-1102", "SIM-88K"], ["W-1118", "SIM-88K"],
        ["W-1043", "B-acct"], ["AG-Z-221", "C-wallet"],
      ],
    },
    timeline: [
      { t: "10:02", text: "W-1043 receives Tk 1,85,000 from 6 senders" },
      { t: "10:09", text: "First cash-out at AG-Z-221: Tk 74,000" },
      { t: "10:15", text: "Registry match: W-1043 = entry #8806 (Institution B)" },
      { t: "10:21", text: "12 more wallets cash out at AG-Z-221" },
      { t: "10:24", text: "Engine declines Tk 59,000 cash-out from W-1043" },
      { t: "10:31", text: "Alert raised · risk 0.94" },
    ],
    transactions: [
      { t: "10:02:14", from: "hmac:a3c0…(B)", to: "W-1043", amount: 25000, kind: "Send", decision: "passed" },
      { t: "10:04:40", from: "hmac:5e1d…(B)", to: "W-1043", amount: 49500, kind: "Send", decision: "passed" },
      { t: "10:06:02", from: "hmac:0b7f…(C)", to: "W-1043", amount: 18750, kind: "Send", decision: "passed" },
      { t: "10:09:31", from: "W-1043", to: "AG-Z-221", amount: 74000, kind: "Cash-out", decision: "stepped up" },
      { t: "10:11:48", from: "017•••0932", to: "W-1043", amount: 32400, kind: "Send", decision: "passed" },
      { t: "10:14:20", from: "hmac:5e1d…(B)", to: "W-1043", amount: 41200, kind: "Send", decision: "passed" },
      { t: "10:17:02", from: "W-1043", to: "AG-Z-221", amount: 50000, kind: "Cash-out", decision: "stepped up" },
      { t: "10:19:37", from: "019•••5518", to: "W-1043", amount: 18150, kind: "Send", decision: "passed" },
      { t: "10:24:09", from: "W-1043", to: "AG-Z-221", amount: 59000, kind: "Cash-out", decision: "declined" },
    ],
    scores: { rules: 0.9, model: 0.86, graph: 0.97, combined: 0.94 },
    hold: "H-314",
  },
  {
    id: "A-2288",
    type: "DEVICE FARM",
    risk: 0.88,
    subject: "DV-7Q3",
    place: "Device seen in: Jatrabari",
    opened: "Today 10:23",
    source: "Local",
    target: "DV-7Q3",
    confirmLabel: "Confirm device farm",
    stamp: "CONFIRMED FARM",
    categories: ["device farm", "mule wallet"],
    why: [
      { text: "12 wallets logged in from one device in 24 h", detail: "usual: 1–2" },
      { text: "Device reports a cloned app and root access" },
      { text: "9 of 12 wallets opened within 3 days", detail: "same agent onboarded 7" },
      { text: "3 of these wallets are in case A-2291", detail: "W-1043, W-1077, W-1125" },
    ],
    graph: {
      nodes: [
        { id: "DV-7Q3", kind: "device", x: 300, y: 185, label: "DV-7Q3" },
        ...farmWallets.map((w, i) => ({ id: w, kind: "wallet", x: farmPos[i].x, y: farmPos[i].y, label: w })),
        { id: "SIM-88K", kind: "sim", x: 190, y: 185, label: "SIM-88K" },
        { id: "SIM-90D", kind: "sim", x: 410, y: 185, label: "SIM-90D" },
      ],
      edges: [
        ...farmWallets.map((w) => ["DV-7Q3", w]),
        ["DV-7Q3", "SIM-88K"], ["DV-7Q3", "SIM-90D"],
      ],
    },
    timeline: [
      { t: "Yest. 21:40", text: "DV-7Q3 first seen; logs into W-1043" },
      { t: "Yest. 23:55", text: "5 more wallets log in from DV-7Q3" },
      { t: "06:12", text: "SIM-90D inserted; 6 more wallets log in" },
      { t: "09:48", text: "Cloned-app signal on DV-7Q3" },
      { t: "10:23", text: "Alert raised · risk 0.88" },
    ],
    transactions: [
      { t: "09:51:02", from: "W-1209", to: "W-1043", amount: 9800, kind: "Send", decision: "passed" },
      { t: "09:53:40", from: "W-1211", to: "W-1043", amount: 9850, kind: "Send", decision: "passed" },
      { t: "09:58:11", from: "W-1214", to: "W-1077", amount: 9900, kind: "Send", decision: "stepped up" },
      { t: "10:04:27", from: "W-1220", to: "W-1077", amount: 9750, kind: "Send", decision: "passed" },
      { t: "10:12:09", from: "W-1226", to: "W-1125", amount: 9950, kind: "Send", decision: "declined" },
    ],
    scores: { rules: 0.84, model: 0.91, graph: 0.82, combined: 0.88 },
    hold: null,
  },
  {
    id: "A-2285",
    type: "SIM SWAP",
    risk: 0.81,
    subject: "019•••7316",
    place: "Customer area: Gazipur",
    opened: "Today 10:15",
    source: "Local",
    target: "SIM-41P",
    confirmLabel: "Confirm SIM swap",
    stamp: "CONFIRMED SWAP",
    categories: ["SIM-swap number", "account takeover"],
    why: [
      { text: "SIM replaced 52 minutes before login", detail: "operator signal" },
      { text: "Login from new device DV-9P1 in a different district" },
      { text: "PIN reset, then Tk 47,250 send to a 2-day-old wallet" },
    ],
    graph: {
      nodes: [
        { id: "019•••7316", kind: "sim", x: 80, y: 180, label: "019•••7316" },
        { id: "SIM-41P", kind: "sim", x: 210, y: 90, label: "SIM-41P (new)" },
        { id: "W-3015", kind: "wallet", x: 230, y: 230, label: "W-3015" },
        { id: "DV-9P1", kind: "device", x: 380, y: 110, label: "DV-9P1 (new)" },
        { id: "W-3301", kind: "wallet", x: 400, y: 260, label: "W-3301" },
        { id: "C-w", kind: "wallet", x: 530, y: 190, label: "hmac:91c4…(C)", inst: "C" },
      ],
      edges: [
        ["019•••7316", "SIM-41P"], ["019•••7316", "W-3015"], ["SIM-41P", "DV-9P1"],
        ["DV-9P1", "W-3015"], ["W-3015", "W-3301"], ["W-3301", "C-w"],
      ],
    },
    timeline: [
      { t: "09:23", text: "Operator: SIM replaced for 019•••7316" },
      { t: "10:11", text: "Login to W-3015 from DV-9P1 (Uttara)" },
      { t: "10:12", text: "PIN reset via OTP to the new SIM" },
      { t: "10:14", text: "Send Tk 47,250 to W-3301 · stepped up, no answer" },
      { t: "10:15", text: "Alert raised · risk 0.81" },
    ],
    transactions: [
      { t: "10:14:03", from: "W-3015", to: "W-3301", amount: 47250, kind: "Send", decision: "stepped up" },
      { t: "10:16:40", from: "W-3015", to: "W-3301", amount: 18400, kind: "Send", decision: "declined" },
    ],
    scores: { rules: 0.88, model: 0.79, graph: 0.71, combined: 0.81 },
    hold: null,
  },
];
out("cases.json", { cases });

// ---------- holds ----------
const holds = [
  {
    id: "H-314", case: "A-2291", status: "draft", sent: null, from: "W-1043",
    branches: [
      { inst: "A", to: "W-1077 → AG-Z-221", amount: 47250, outcome: "held", note: 0.42, pkt: 1.9 },
      { inst: "B", to: "hmac:3fa9…(B)", amount: 185000, outcome: "held", note: 0.38, pkt: 1.6 },
      { inst: "C", to: "hmac:6b2e…(C) → cash-out", amount: 62400, outcome: "cashed", note: 0.95, pkt: 0.5 },
    ],
  },
  {
    id: "H-312", case: "A-2279", status: "active", sent: "08:20", from: "W-1988",
    branches: [
      { inst: "B", to: "hmac:77ac…(B)", amount: 154750, outcome: "held", note: 0.4, pkt: 1.7 },
      { inst: "C", to: "hmac:e902…(C)", amount: 95000, outcome: "held", note: 0.35, pkt: 1.5 },
    ],
  },
  {
    id: "H-311", case: "A-2283", status: "active", sent: "08:02", from: "W-2731",
    branches: [
      { inst: "A", to: "W-2731 → AG-M-310", amount: 185000, outcome: "held", note: 0.45, pkt: 2.0 },
    ],
  },
  {
    id: "H-309", case: "A-2259", status: "active", sent: "07:55", from: "017•••1190",
    branches: [
      { inst: "C", to: "hmac:10fe…(C)", amount: 47550, outcome: "held", note: 0.3, pkt: 1.6 },
      { inst: "B", to: "hmac:aa41…(B) → ATM", amount: 22100, outcome: "cashed", note: 0.9, pkt: 0.45 },
    ],
  },
  {
    id: "H-306", case: "A-2249", status: "expired", sent: "Yest. 22:31", from: "W-1650",
    branches: [{ inst: "A", to: "W-1650 → AG-G-019", amount: 22900, outcome: "held", note: 0.35, pkt: 1.7 }],
    result: "Time-box ended without confirmation · Tk 22,900 released",
  },
  {
    id: "H-298", case: "A-2210", status: "closed", sent: "30 Nov 12:41", from: "W-0912",
    branches: [
      { inst: "B", to: "hmac:5c3b…(B)", amount: 80700, outcome: "held", note: 0.4, pkt: 1.7 },
      { inst: "C", to: "hmac:c7d0…(C) → cash-out", amount: 31700, outcome: "cashed", note: 0.92, pkt: 0.5 },
    ],
    result: "Confirmed mule · Tk 80,700 returned to 4 victims",
  },
];
out("holds.json", { timeboxMinutes: 30, demoSpeed: 60, holds });
