"use client";
import { Lock, Send } from "lucide-react";
import { useDemo } from "@/components/layout/DemoStore";
import { Label, Toggle } from "@/components/ui/primitives";

const STAYS = ["Message text", "Your contacts", "Your own number", "Who you send money to", "Your location", "The on-device scam check itself"];
const CAN_LEAVE = ["Keyed hash of a scam sender (e.g. hmac:7e1f…c09a)", "Scam category (e.g. fake customer care)", "Time, rounded to the hour"];

export function Privacy() {
  const { s, setShare, toast } = useDemo();
  return (
    <div className="px-4 py-4">
      <Label n="01">What Shield keeps, what can leave</Label>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-md border border-held/40 bg-held-soft/50 p-3">
          <p className="t-label flex items-center gap-1.5 text-held">
            <Lock size={11} strokeWidth={2} aria-hidden /> Stays on your phone
          </p>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-[18px]">
            {STAYS.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-md border border-ledger/40 bg-ledger-soft/50 p-3">
          <p className="t-label flex items-center gap-1.5 text-ledger">
            <Send size={11} strokeWidth={2} aria-hidden /> Can leave, only with your OK
          </p>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-[18px]">
            {CAN_LEAVE.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card mt-4 flex items-center justify-between gap-3 p-3">
        <div>
          <p className="font-medium" id="share-l">
            Share hashed reports
          </p>
          <p className="t-small text-ink-2">{s.shareReports ? "You'll be asked each time." : "Block & report will only block."}</p>
        </div>
        <Toggle
          id="share"
          label="Share hashed reports"
          checked={s.shareReports}
          onChange={(v) => {
            setShare(v);
            toast(v ? "Hashed reports on. You'll still be asked each time." : "Hashed reports off. Nothing will leave this phone.");
          }}
        />
      </div>

      <div className="mt-6 rounded-md border border-line bg-paper-raised p-3">
        <p lang="bn" className="font-bn-display text-[17px] leading-[28px] text-ink">
          আপনার মেসেজ আপনার ফোনেই থাকে।
        </p>
        <p className="t-small text-ink-2">Your messages stay on your phone.</p>
      </div>
    </div>
  );
}
