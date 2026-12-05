"use client";
import Link from "next/link";
import { Lockup } from "@/components/ui/Logo";
import { WipeLink } from "./MosaicWipe";
import site from "@/data/site.json";

export function SiteNav() {
  return (
    <header className="mx-auto flex max-w-[1280px] items-center gap-6 px-4 py-5 md:px-6">
      <WipeLink href="/" aria-label="Tessera home">
        <Lockup />
      </WipeLink>
      <nav aria-label="Site" className="ml-auto flex items-center gap-4 text-[14px] text-ink-2 md:gap-6">
        <WipeLink href="/institutions/" className="hover:text-ink">
          Institutions
        </WipeLink>
        <a href={site.videoUrl} className="hidden hover:text-ink sm:inline" target="_blank" rel="noreferrer">
          Video
        </a>
        <Link href="/#team" className="hidden hover:text-ink sm:inline">
          Team
        </Link>
        <a href={site.repoUrl} className="hover:text-ink" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </nav>
    </header>
  );
}

function SdgStamp({ code, text }: { code: string; text: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="stamp shrink-0 text-[15px] text-ledger">SDG {code}</span>
      <p className="t-small max-w-[16rem] text-ink-2">{text}</p>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer id="team" className="mt-24 border-t border-ink bg-paper">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 md:grid-cols-12 md:px-6">
        <div className="space-y-6 md:col-span-5">
          <p className="t-label text-ink-3">Why it matters</p>
          <SdgStamp code="8.10" text="People can use mobile money and banks without fearing they will be robbed through them." />
          <SdgStamp code="16.4" text="Fewer stolen taka flow out through mule wallets and agent rings." />
        </div>
        <div className="md:col-span-7">
          <p className="t-label mb-3 text-ink-3">Team</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {site.team.map((m) => (
              <li key={m.name}>
                <p className="font-medium">{m.name}</p>
                <p className="t-data text-[12px] text-ink-2">{m.uni}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-ink-2">
            <a className="hover:text-ink" href={site.repoUrl} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="hover:text-ink" href={`${site.repoUrl.replace(/\/$/, "")}#ai-tools-used`} target="_blank" rel="noreferrer">
              AI tools used
            </a>
            <span>MIT license</span>
            <span className="t-label rounded-[2px] border border-ink px-2 py-[2px] text-ink">UI mockup · Round 1</span>
          </div>
          <p className="t-small mt-4 text-ink-3">All customers, wallets, numbers and messages in the demo are illustrative. Institutions A, B and C are fictional.</p>
        </div>
      </div>
    </footer>
  );
}
