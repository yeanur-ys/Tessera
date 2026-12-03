"use client";
import { ArrowRight, Play } from "lucide-react";
import { SiteNav, SiteFooter } from "@/components/layout/SiteChrome";
import { MosaicHero } from "@/components/viz/MosaicHero";
import { Odometer } from "@/components/ui/Odometer";
import { Label, RegMarks } from "@/components/ui/primitives";
import { HandUnderline, Phone, Bank, Ledger, SealPic } from "@/components/ui/Pictograms";
import { WipeLink } from "@/components/layout/MosaicWipe";
import { useDemo, TASKS, type Role } from "@/components/layout/DemoStore";
import site from "@/data/site.json";

export function HomeView() {
  return (
    <>
      <SiteNav />
      <main id="main">
        <Hero />
        <Stats />
        <DeskPicker />
        <TilesFit />
      </main>
      <SiteFooter />
    </>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 md:px-6">
      <div className="dashed-inset relative grid items-center gap-10 rounded-md px-6 py-12 md:grid-cols-12 md:px-12 md:py-16">
        <RegMarks />
        <div className="md:col-span-7">
          <h1 className="t-display-xl max-w-[12ch]">
            A scam is a tax on{" "}
            <span className="relative inline-block">
              trust.
              <HandUnderline width={180} />
            </span>
          </h1>
          <p className="mt-8 max-w-[34rem] text-[17px] leading-[28px] text-ink-2">
            Banks and MFS providers stop the same mule wallets together. Customer data never leaves the bank.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <WipeLink href="/console/alerts/" className="pressable inline-flex h-11 items-center gap-2 rounded-md border border-ink bg-ink px-5 font-medium text-paper shadow-[3px_3px_0_var(--ink-3)] active:translate-x-px active:translate-y-px active:shadow-[1px_1px_0_var(--ink-3)]">
              Open the analyst console <ArrowRight size={18} strokeWidth={1.5} aria-hidden />
            </WipeLink>
            <a href={site.videoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-medium text-ink hover:underline">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink">
                <Play size={14} strokeWidth={1.75} aria-hidden />
              </span>
              Watch the 3-min video
            </a>
          </div>
        </div>
        <div className="md:col-span-5">
          <MosaicHero />
        </div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="mx-auto mt-14 max-w-[1280px] px-4 md:px-6" aria-label="Bangladesh fraud in numbers">
      <div className="grid gap-8 border-y border-ink py-8 sm:grid-cols-3">
        {site.stats.map((s) => (
          <div key={s.label}>
            <p className="bignum text-[44px] leading-[48px] md:text-[56px] md:leading-[60px]">
              <Odometer value={s.value} />
            </p>
            <p className="mt-1 max-w-[14rem] text-ink-2">{s.label}</p>
          </div>
        ))}
        <p className="t-label text-ink-2 sm:col-span-3">{site.sources}</p>
      </div>
    </section>
  );
}

/* ───────── 01 · PICK A DESK: three drawn objects on a ruled line ───────── */
function DeskPicker() {
  const { s } = useDemo();
  const desks: { role: Role; href: string; obj: string; title: string; art: React.ReactNode }[] = [
    { role: "customer", href: "/app/", obj: "A phone", title: "Customer", art: <PhoneObject /> },
    { role: "analyst", href: "/console/alerts/", obj: "A case file", title: "Bank analyst", art: <FolderObject /> },
    { role: "regulator", href: "/regulator/disputes/", obj: "A stamped register", title: "Regulator", art: <RegisterObject /> },
  ];
  return (
    <section className="mx-auto mt-20 max-w-[1280px] px-4 md:px-6" aria-labelledby="desk">
      <Label n="01" className="mb-2">
        <span id="desk">Pick a desk</span>
      </Label>
      <p className="max-w-[36rem] text-ink-2">Sign in as one of three people. Each desk has a few real tasks to do with illustrative data.</p>
      <div className="relative mt-10 grid gap-12 md:grid-cols-12 md:items-end md:gap-0">
        <span aria-hidden className="absolute inset-x-0 top-[174px] hidden border-b-2 border-ink md:block" />
        {desks.map((d, i) => {
          const done = TASKS[d.role].filter((t) => s.tasks.includes(t.id)).length;
          return (
            <WipeLink
              key={d.role}
              href={d.href}
              className={`group flex flex-col items-start ${i === 0 ? "md:col-span-3 md:pl-4" : i === 1 ? "md:col-span-5 md:pl-10" : "md:col-span-4 md:pl-6"}`}
              aria-label={`Sign in as ${d.title}`}
            >
              <div className="flex h-[176px] w-full items-end border-b-2 border-ink md:border-b-0">{d.art}</div>
              <p className="t-label mt-3 text-ink-3">{d.obj}</p>
              <p className="t-heading mt-0.5 flex items-center gap-2 group-hover:underline">
                {d.title} <ArrowRight size={16} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" aria-hidden />
              </p>
              <p className="t-data text-ink-2">
                {TASKS[d.role].length} tasks{done > 0 && <span className="text-held"> · {done} done</span>}
              </p>
            </WipeLink>
          );
        })}
      </div>
    </section>
  );
}

function PhoneObject() {
  return (
    <svg width="104" height="168" viewBox="0 0 104 168" className="origin-bottom group-hover:[animation:shake_420ms_ease-in-out]" aria-hidden>
      <rect x="6" y="4" width="90" height="162" rx="14" fill="var(--paper-raised)" stroke="var(--ink)" strokeWidth="1.5" />
      <rect x="14" y="20" width="74" height="128" rx="3" fill="none" stroke="var(--ink)" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M40 11h22" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx="24" cy={36 + i * 26} r="3.5" fill={i === 0 ? "var(--signal)" : "none"} stroke={i === 0 ? "var(--signal)" : "var(--ink)"} strokeWidth="1.2" />
          <path d={`M33 ${33 + i * 26}h44M33 ${40 + i * 26}h${28 - i * 4}`} stroke="var(--ink)" strokeWidth="1.2" />
        </g>
      ))}
      <circle cx="51" cy="157" r="4" fill="none" stroke="var(--ink)" strokeWidth="1.2" />
      <g className="opacity-0 transition-opacity duration-150 group-hover:opacity-100">
        <circle cx="92" cy="8" r="8" fill="var(--signal)" />
        <text x="92" y="11.5" textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize="10" fontWeight="600" fill="var(--paper)">
          1
        </text>
      </g>
    </svg>
  );
}

function FolderObject() {
  return (
    <svg width="250" height="160" viewBox="0 0 250 160" aria-hidden className="overflow-visible">
      {/* back panel with tab */}
      <path d="M6 30h70l10-14h76l8 14h74v128H6z" fill="var(--manila)" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <text x="90" y="27" fontFamily="var(--font-plex-mono)" fontSize="9" fontWeight="600" letterSpacing="0.8" fill="var(--ink)">
        CASE A-2291
      </text>
      {/* paper inside, rises on hover */}
      <g className="transition-transform duration-200 ease-out group-hover:-translate-y-4">
        <rect x="22" y="38" width="200" height="110" fill="var(--paper-raised)" stroke="var(--ink)" strokeWidth="1" />
        <path d="M34 52h90M34 62h120M34 72h70" stroke="var(--ink-3)" strokeWidth="1" />
        <g className="opacity-0 transition-opacity duration-150 group-hover:opacity-100" transform="rotate(-6 180 58)">
          <rect x="150" y="44" width="62" height="24" fill="none" stroke="var(--signal)" strokeWidth="2" rx="2" />
          <text x="181" y="61" textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize="12" fontWeight="600" letterSpacing="1.2" fill="var(--signal)">
            MULE?
          </text>
        </g>
      </g>
      {/* front panel opens a few degrees */}
      <g className="origin-[6px_158px] transition-transform duration-200 ease-out [transform-box:view-box] group-hover:[transform:skewX(-6deg)_scaleY(0.9)]">
        <path d="M6 58h238v100H6z" fill="var(--manila)" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
        <text x="20" y="82" fontFamily="var(--font-plex-mono)" fontSize="10" fontWeight="600" letterSpacing="1" fill="var(--ink)">
          AGENT RING
        </text>
        <path d="M20 96h56M84 96h30M20 108h40M66 108h60" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
        <text x="20" y="142" fontFamily="var(--font-plex-mono)" fontSize="8" fill="var(--ink-2)">
          RISK 0.94 · JATRABARI
        </text>
      </g>
    </svg>
  );
}

function RegisterObject() {
  return (
    <svg width="170" height="164" viewBox="0 0 170 164" aria-hidden>
      <defs>
        <pattern id="spine-h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--ink)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="10" y="20" width="150" height="138" rx="4" fill="var(--paper-sunk)" stroke="var(--ink)" strokeWidth="1.5" />
      <rect x="10" y="20" width="18" height="138" fill="url(#spine-h)" stroke="var(--ink)" strokeWidth="1.5" />
      <path d="M14 158v4h150v-138h-4" fill="none" stroke="var(--ink)" strokeWidth="1.2" />
      <text x="94" y="120" textAnchor="middle" fontFamily="var(--font-plex-mono)" fontSize="10" fontWeight="600" letterSpacing="1.4" fill="var(--ink)">
        REGISTER
      </text>
      <path d="M58 132h28M92 132h28M66 142h56" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <g className="origin-[94px_70px] transition-transform duration-150 ease-out group-hover:translate-y-[2px] group-hover:scale-90">
        <circle cx="94" cy="70" r="26" fill="var(--ledger-soft)" stroke="var(--ledger)" strokeWidth="2" />
        <circle cx="94" cy="70" r="20" fill="none" stroke="var(--ledger)" strokeWidth="1" strokeDasharray="2 2" />
        <text x="94" y="77" textAnchor="middle" fontFamily="var(--font-fraunces)" fontSize="20" fontWeight="600" fill="var(--ledger)">
          R
        </text>
      </g>
    </svg>
  );
}

/* ───────── 02 · HOW THE TILES FIT: one annotated line drawing ───────── */
function TilesFit() {
  const steps = [
    { href: "/app/", art: <Phone size={56} />, title: "On the phone", note: "Shield checks messages on the device. Only a keyed hash leaves, and only with your OK." },
    {
      href: "/console/alerts/",
      art: (
        <span className="flex gap-1">
          <Bank size={44} hatch />
          <Bank size={44} />
          <Bank size={44} />
        </span>
      ),
      title: "In each bank",
      note: "Every institution runs its own node: risk engine at five gates, graph, model. Its data stays inside.",
    },
    { href: "/console/registry/", art: <Ledger size={56} />, title: "Shared registry", note: "Confirmed mules are written as keyed hashes to an append-only, replicated ledger." },
    { href: "/regulator/cosign/", art: <SealPic size={56} />, title: "Regulator seal", note: "High-confidence flags are co-signed. Disputes can retract a flag; nothing is deleted." },
  ];
  return (
    <section className="mx-auto mt-24 max-w-[1280px] px-4 md:px-6" aria-labelledby="fit">
      <Label n="02" className="mb-2">
        <span id="fit">How the tiles fit</span>
      </Label>
      <p className="max-w-[36rem] text-ink-2">One drawing, four places. Each object opens the screen where it lives.</p>
      <ol className="relative mt-10 grid gap-10 md:grid-cols-4 md:gap-0">
        {steps.map((s, i) => (
          <li key={s.title} className="relative md:pr-8">
            {i < steps.length - 1 && <span aria-hidden className="absolute left-[28px] top-[72px] h-[calc(100%-32px)] border-l border-dashed border-ink md:hidden" />}
            <WipeLink href={s.href} className="group block">
              <span className="flex h-16 items-center gap-4">
                <span className="text-ink transition-transform group-hover:-translate-y-0.5">{s.art}</span>
                {i < steps.length - 1 && (
                  <svg aria-hidden className="hidden h-4 min-w-6 flex-1 md:block" preserveAspectRatio="none" viewBox="0 0 100 16">
                    <path d="M0 8 H98" stroke="var(--ink)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    <path d="M93 4 L99 8 L93 12" fill="none" stroke="var(--ink)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
              </span>
              <p className="t-label mt-4 text-ink-3">{String(i + 1).padStart(2, "0")}</p>
              <p className="t-heading group-hover:underline">{s.title}</p>
              <p className="t-small mt-1 max-w-[17rem] text-ink-2">{s.note}</p>
            </WipeLink>
          </li>
        ))}
      </ol>
    </section>
  );
}
