"use client";
import { useState } from "react";
import { cn } from "@/lib/format";

const TABS = [
  {
    id: "score",
    label: "POST /v1/score",
    req: `POST /v1/score
{
  "gate": "cash_out",
  "event_id": "ev_9KQ7M2XP",
  "wallet": "W-1043",
  "agent": "AG-Z-221",
  "device": "DV-7Q3",
  "amount": 59000,
  "currency": "BDT",
  "ts": "2026-12-03T10:24:09+06:00"
}`,
    res: `200 OK · 31 ms
{
  "decision": "decline",
  "score": 0.94,
  "parts": { "rules": 0.90, "model": 0.86, "graph": 0.97 },
  "reasons": [
    "agent_cashout_spike",
    "wallet_age_lt_48h",
    "registry_match:#8806"
  ],
  "model_version": "global-v16"
}`,
  },
  {
    id: "registry",
    label: "POST /v1/registry/entries",
    req: `POST /v1/registry/entries
{
  "subject": "hmac:9f3c…a21b",
  "category": "mule_wallet",
  "confidence": "high",
  "case_ref": "A-2291",
  "signature": "ed25519:InstA:…"
}`,
    res: `201 Created
{
  "entry": 8812,
  "prev_hash": "0x7a…",
  "status": "awaiting_cosign",
  "replicas": "4/4"
}`,
  },
  {
    id: "holds",
    label: "POST /v1/holds",
    req: `POST /v1/holds
{
  "case_ref": "A-2291",
  "from": "hmac:9f3c…a21b",
  "targets": ["inst_b", "inst_c"],
  "timebox_minutes": 30,
  "signature": "ed25519:InstA:…"
}`,
    res: `202 Accepted
{
  "hold": "H-314",
  "requests": [
    { "to": "inst_b", "status": "held",   "amount": 185000 },
    { "to": "inst_c", "status": "late",   "amount": 62400  }
  ],
  "expires": "2026-12-03T11:02:00+06:00"
}`,
  },
];

export function ApiPreview() {
  const [tab, setTab] = useState(TABS[0].id);
  const t = TABS.find((x) => x.id === tab)!;
  return (
    <div className="overflow-hidden rounded-md border border-ink bg-paper-raised">
      <div role="tablist" aria-label="API calls" className="flex overflow-x-auto border-b border-ink">
        {TABS.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={tab === x.id}
            onClick={() => setTab(x.id)}
            className={cn("t-data whitespace-nowrap border-r border-line px-4 py-2.5 text-[12.5px]", tab === x.id ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-sunk")}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="grid md:grid-cols-2">
        <div className="border-b border-line p-4 md:border-b-0 md:border-r">
          <p className="t-label mb-2 text-ink-3">Request</p>
          <pre className="t-data overflow-x-auto whitespace-pre text-[12.5px] leading-[20px]">{t.req}</pre>
        </div>
        <div className="bg-paper-sunk/60 p-4">
          <p className="t-label mb-2 text-ink-3">Response</p>
          <pre className="t-data overflow-x-auto whitespace-pre text-[12.5px] leading-[20px]">{t.res}</pre>
        </div>
      </div>
    </div>
  );
}
