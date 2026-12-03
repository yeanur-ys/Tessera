"use client";
import { AnimatePresence, motion } from "framer-motion";
import { PenLine } from "lucide-react";
import { useDemo } from "@/components/layout/DemoStore";
import { Button, Label, Seal, Stamp, StatusChip } from "@/components/ui/primitives";
import { MosaicEmpty } from "@/components/ui/Logo";

const EVIDENCE: Record<number, string[]> = {
  8806: ["6 senders in 20 min, cash-out at an agent within 9 min", "Same keyed hash appears in Institution A case A-2291"],
  8809: ["Received money from 11 wallets reported by customers in 2 days", "Opened 5 days ago with a reused NID photo pattern"],
  8810: ["214 hashed customer reports in 3 weeks", "Calls itself 'customer care' in Bangla and English"],
  8811: ["9 wallets on one device in 24 h, Narayanganj", "Medium confidence: no cash-out yet"],
};

export function CoSign() {
  const { registry, s, cosign, complete, toast } = useDemo();
  const reg = registry();
  const queue = reg.entries.filter((e) => (e.status === "awaiting" || s.cosigned.includes(e.no)) && e.by !== "R");
  const newNos = new Set(s.newEntries.map((e) => e.no));
  const pending = queue.filter((e) => !s.cosigned.includes(e.no)).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="t-title">Co-sign queue</h1>
          <p className="t-small max-w-2xl text-ink-2">Entries waiting for the regulator&apos;s seal. A co-signed flag carries more weight at every institution&apos;s gates.</p>
        </div>
        <p className="t-data text-ink-2">{pending} waiting</p>
      </div>
      {queue.length === 0 ? (
        <MosaicEmpty text="Nothing waiting for your seal." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {queue.map((e) => {
              const signed = s.cosigned.includes(e.no);
              const evidence =
                EVIDENCE[e.no] ??
                (newNos.has(e.no) ? ["Confirmed by Institution A analyst in case A-2291", "Agent ring: 41 wallets cashed out at one agent in 3 h", "Already flagged by Institution B (#8806)"] : ["Evidence summary from the flagging institution"]);
              return (
                <motion.li key={e.no} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`relative rounded-md border bg-paper-raised p-4 ${signed ? "border-held/50" : "border-ink shadow-[3px_3px_0_var(--ink)]"}`}>
                  {newNos.has(e.no) && !signed && <span className="t-label absolute -top-2.5 left-3 rounded-[2px] bg-ink px-1.5 text-paper">new · from your demo</span>}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="t-label text-ink-3">
                        Entry #{e.no} · {e.time}
                      </p>
                      <p className="t-data text-[15px] text-ledger">{e.subject}</p>
                      <p className="text-[14px]">
                        {e.category} · <span className="text-ink-2">{e.conf} confidence</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {e.seals.map((x) => (
                        <Seal key={x} letter={x} size={26} press={x === "R"} />
                      ))}
                    </div>
                  </div>
                  <Label className="mt-3">Evidence summary</Label>
                  <ul className="mt-1 space-y-1 text-[13px] text-ink-2">
                    {evidence.map((x) => (
                      <li key={x}>▸ {x}</li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center gap-3">
                    {signed ? (
                      <>
                        <Stamp tone="ledger">Signed</Stamp>
                        <StatusChip kind="active" />
                      </>
                    ) : (
                      <>
                        <Button
                          variant="primary"
                          icon={PenLine}
                          onClick={() => {
                            cosign(e.no);
                            complete("r-cosign");
                            toast(`Entry #${e.no} co-signed. Seal R added; all four nodes will have it within seconds.`, "success");
                          }}
                        >
                          Co-sign
                        </Button>
                        <span className="t-small text-ink-3">Flagged by Institution {e.by}</span>
                      </>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
