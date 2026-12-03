"use client";
// Shared shell for the analyst and regulator consoles: 240 px sidebar + fluid main.
// On phones the sidebar becomes a bottom tab bar.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import {
  Bell,
  Network,
  BookLock,
  SlidersHorizontal,
  Lock,
  FileText,
  Scale,
  PenLine,
  Activity,
  ScrollText,
  Search,
  type LucideIcon,
} from "lucide-react";
import { Lockup } from "@/components/ui/Logo";
import { Seal } from "@/components/ui/primitives";
import { WipeLink } from "./MosaicWipe";
import { useDemo } from "./DemoStore";
import { api } from "@/api";
import { cn } from "@/lib/format";

type Item = { href: string; label: string; icon: LucideIcon; badge?: number; disabled?: boolean };

const norm = (p: string) => p.replace(/\/+$/, "");

function HeartbeatDot({ tone = "var(--held)" }: { tone?: string }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
      <circle cx="5" cy="5" r="3" fill={tone} />
      <circle cx="5" cy="5" r="3" fill="none" stroke={tone} className="animate-dot-pulse" />
    </svg>
  );
}

function SyncStatus() {
  const [s, setS] = useState(4);
  useEffect(() => {
    const t = setInterval(() => setS((x) => (x >= 9 ? 1 : x + 1)), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-ink-2" aria-live="off">
      <HeartbeatDot />
      <span>
        Registry synced <span className="num">{s}s</span> ago
      </span>
    </span>
  );
}

function ConsoleSearch() {
  const router = useRouter();
  const { toast } = useDemo();
  const [q, setQ] = useState("");
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const v = q.trim().toUpperCase();
    if (!v) return;
    const c = api.cases().find((x) => x.id === v || x.subject.toUpperCase() === v || x.graph.nodes.some((n) => n.id.toUpperCase() === v && x.target.toUpperCase() === v));
    if (c) return router.push(`/console/case/${c.id}/`);
    const n = api.graph().nodes.find((x) => x.inst === "A" && x.id.toUpperCase() === v);
    if (n) return router.push(`/console/graph/?node=${encodeURIComponent(n.id)}`);
    toast(`No match for “${q}” in this mockup. Try W-1043, DV-7Q3 or AG-Z-221.`);
  };
  return (
    <form onSubmit={onSubmit} role="search" className="relative hidden w-72 md:block">
      <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Wallet, device or agent ID"
        aria-label="Search wallet, device or agent ID"
        className="h-9 w-full rounded-md border border-line bg-paper-sunk pl-9 pr-3 font-mono text-[13px] placeholder:font-sans placeholder:text-ink-3 focus:border-ink"
      />
    </form>
  );
}

export function ConsoleShell({ kind, children }: { kind: "analyst" | "regulator"; children: ReactNode }) {
  const path = norm(usePathname());
  const { s } = useDemo();
  const awaitingNew = s.newEntries.filter((e) => e.status === "awaiting" && !s.cosigned.includes(e.no)).length;
  const items: Item[] =
    kind === "analyst"
      ? [
          { href: "/console/alerts/", label: "Alerts", icon: Bell, badge: 18 },
          { href: "/console/graph/", label: "Network graph", icon: Network },
          { href: "/console/registry/", label: "Registry", icon: BookLock },
          { href: "/console/rules/", label: "Rules & thresholds", icon: SlidersHorizontal },
          { href: "/console/holds/", label: "Holds", icon: Lock },
          { href: "#", label: "Reports", icon: FileText, disabled: true },
        ]
      : [
          { href: "/regulator/disputes/", label: "Disputes", icon: Scale, badge: Object.keys(s.decisions).includes("D-118") ? 1 : 2 },
          { href: "/regulator/cosign/", label: "Co-sign queue", icon: PenLine, badge: Math.max(0, 4 + awaitingNew - s.cosigned.length) },
          { href: "/regulator/health/", label: "Network health", icon: Activity },
          { href: "/regulator/audit/", label: "Audit log", icon: ScrollText },
        ];
  const isOn = (href: string) => href !== "#" && (path === norm(href) || (norm(href) === "/console/alerts" && path.startsWith("/console/case")) || (norm(href) === "/regulator/disputes" && path.startsWith("/regulator/disputes")));

  return (
    <div className="min-h-[calc(100vh-32px)] lg:grid lg:grid-cols-[240px_1fr]">
      {/* Sidebar */}
      <aside className="sticky top-8 hidden h-[calc(100vh-32px)] flex-col border-r border-line bg-paper lg:flex">
        <div className="px-5 pb-4 pt-5">
          <WipeLink href="/" aria-label="Tessera home">
            <Lockup tag={false} size="sm" />
          </WipeLink>
          <p className="t-label mt-2 text-ink-3">{kind === "analyst" ? "Analyst console" : "Regulator console"}</p>
        </div>
        <nav aria-label="Console" className="flex-1 px-3">
          <ul className="space-y-0.5">
            {items.map((it) => {
              const on = isOn(it.href);
              const Icon = it.icon;
              if (it.disabled)
                return (
                  <li key={it.label}>
                    <span className="hatch-ink flex items-center gap-3 rounded-md px-3 py-2 text-[14px] text-ink-3" aria-disabled="true">
                      <Icon size={18} strokeWidth={1.5} aria-hidden />
                      <span className="flex-1">{it.label}</span>
                      <span className="t-label rounded-[2px] border border-ink-3 bg-paper px-1 text-[9px] text-ink-2">Build phase</span>
                    </span>
                  </li>
                );
              return (
                <li key={it.label}>
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md border px-3 py-2 text-[14px]",
                      on ? "border-ink bg-paper-raised font-medium text-ink shadow-[2px_2px_0_var(--ink)]" : "border-transparent text-ink-2 hover:bg-paper-sunk hover:text-ink",
                    )}
                  >
                    <Icon size={18} strokeWidth={1.5} aria-hidden />
                    <span className="flex-1">{it.label}</span>
                    {it.badge !== undefined && it.badge > 0 && <span className="num rounded-full bg-ink px-1.5 font-mono text-[11px] text-paper">{it.badge}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t border-line px-5 py-4">
          <p className="t-label text-ink-3">Signed in</p>
          <p className="t-data text-ink-2">{kind === "analyst" ? "analyst ra-07 · Inst. A" : "officer bb-02 · Regulator"}</p>
        </div>
      </aside>

      {/* Main */}
      <div className="min-w-0 pb-20 lg:pb-0">
        <header className="sticky top-8 z-30 flex h-14 items-center gap-4 border-b border-line bg-paper/95 px-4 md:px-6">
          <div className="lg:hidden">
            <WipeLink href="/" aria-label="Tessera home">
              <Lockup tag={false} size="sm" />
            </WipeLink>
          </div>
          {kind === "analyst" ? (
            <p className="hidden font-medium sm:block">
              Institution A <span className="text-ink-3">·</span> <span className="t-label text-ink-2">MFS</span>
            </p>
          ) : (
            <p className="hidden items-center gap-2 font-medium sm:flex">
              <Seal letter="R" size={22} /> Regulator node
            </p>
          )}
          <span className="hidden md:inline">
            <SyncStatus />
          </span>
          <div className="ml-auto">{kind === "analyst" && <ConsoleSearch />}</div>
        </header>
        <main id="main" className="px-4 py-5 md:px-6 md:py-6">
          {children}
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav aria-label="Console" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-ink bg-paper-raised lg:hidden">
        {items
          .filter((i) => !i.disabled)
          .map((it) => {
            const Icon = it.icon;
            const on = isOn(it.href);
            return (
              <Link key={it.label} href={it.href} aria-current={on ? "page" : undefined} className={cn("flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px]", on ? "text-ink" : "text-ink-3")}>
                <Icon size={20} strokeWidth={on ? 2 : 1.5} aria-hidden />
                <span className="truncate px-1">{it.label.split(" ")[0]}</span>
              </Link>
            );
          })}
      </nav>
    </div>
  );
}
