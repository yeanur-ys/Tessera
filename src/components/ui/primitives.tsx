"use client";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  OctagonX,
  Lock,
  Stamp as StampIcon,
  Link2,
  Clock,
  CircleDot,
  Check,
  X,
  Banknote,
  type LucideIcon,
} from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/format";
import { motionTokens } from "@/motion/tokens";

/* ───────────── Button ───────────── */
type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
const btnBase =
  "pressable inline-flex items-center justify-center gap-2 rounded-md font-medium text-[14px] leading-none whitespace-nowrap select-none disabled:opacity-50 disabled:cursor-not-allowed";
const btnVar: Record<BtnVariant, string> = {
  primary: "bg-ink text-paper border border-ink shadow-[3px_3px_0_var(--ink-3)] active:shadow-[1px_1px_0_var(--ink-3)]",
  secondary: "bg-paper-raised text-ink border border-ink shadow-[3px_3px_0_var(--ink)] hover:bg-paper",
  ghost: "text-ink hover:bg-paper-sunk border border-transparent",
  danger: "bg-paper-raised text-signal border border-signal shadow-[3px_3px_0_var(--signal)] active:shadow-[1px_1px_0_var(--signal)]",
};
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant;
  size?: "md" | "sm";
  href?: string;
  icon?: LucideIcon;
};
export function Button({ variant = "secondary", size = "md", href, icon: Icon, className, children, ...rest }: ButtonProps) {
  const cls = cn(btnBase, btnVar[variant], size === "md" ? "h-10 px-4" : "h-8 px-3 text-[13px]", className);
  const inner = (
    <>
      {Icon && <Icon size={size === "md" ? 18 : 16} strokeWidth={1.5} aria-hidden />}
      {children}
    </>
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  return (
    <button className={cls} {...rest}>
      {inner}
    </button>
  );
}

/* ───────────── StatusChip: icon + text + color ───────────── */
type ChipKind =
  | "scam"
  | "risky"
  | "safe"
  | "new"
  | "review"
  | "held"
  | "expired"
  | "signed"
  | "network"
  | "registry"
  | "local"
  | "awaiting"
  | "active"
  | "retracted"
  | "retraction"
  | "passed"
  | "stepped up"
  | "declined"
  | "cashed"
  | "draft"
  | "closed"
  | "upheld"
  | "evidence"
  | "open";

const CHIP: Record<ChipKind, { icon: LucideIcon; label: string; cls: string }> = {
  scam: { icon: OctagonX, label: "Scam", cls: "bg-signal-soft text-signal border-signal/40" },
  risky: { icon: ShieldAlert, label: "Risky", cls: "bg-amber-soft text-[#8a5a0a] border-amber/40" },
  safe: { icon: ShieldCheck, label: "Safe", cls: "bg-transparent text-held border-held/30" },
  new: { icon: CircleDot, label: "New", cls: "bg-signal-soft text-signal border-signal/40" },
  review: { icon: ShieldAlert, label: "Review", cls: "bg-amber-soft text-[#8a5a0a] border-amber/40" },
  held: { icon: Lock, label: "Held", cls: "bg-held-soft text-held border-held/40" },
  expired: { icon: Clock, label: "Expired", cls: "bg-paper-sunk text-ink-2 border-line" },
  signed: { icon: StampIcon, label: "Signed", cls: "bg-ledger-soft text-ledger border-ledger/40" },
  network: { icon: Link2, label: "Network", cls: "bg-ledger-soft text-ledger border-ledger/40" },
  registry: { icon: Link2, label: "Registry", cls: "bg-ledger-soft text-ledger border-ledger/40" },
  local: { icon: CircleDot, label: "Local", cls: "bg-paper-raised text-ink-2 border-line" },
  awaiting: { icon: Clock, label: "Awaiting co-sign", cls: "bg-amber-soft text-[#8a5a0a] border-amber/40" },
  active: { icon: ShieldCheck, label: "Active", cls: "bg-held-soft text-held border-held/40" },
  retracted: { icon: X, label: "Retracted", cls: "bg-paper-sunk text-ink-2 border-line" },
  retraction: { icon: StampIcon, label: "Retraction", cls: "bg-ledger-soft text-ledger border-ledger/40" },
  passed: { icon: Check, label: "Passed", cls: "bg-transparent text-ink-2 border-line" },
  "stepped up": { icon: ShieldAlert, label: "Stepped up", cls: "bg-amber-soft text-[#8a5a0a] border-amber/40" },
  declined: { icon: OctagonX, label: "Declined", cls: "bg-signal-soft text-signal border-signal/40" },
  cashed: { icon: Banknote, label: "Cashed out", cls: "bg-paper-sunk text-ink-2 border-line" },
  draft: { icon: Clock, label: "Not sent", cls: "bg-paper-sunk text-ink-2 border-line" },
  closed: { icon: Check, label: "Closed", cls: "bg-paper-sunk text-ink-2 border-line" },
  upheld: { icon: StampIcon, label: "Upheld", cls: "bg-ledger-soft text-ledger border-ledger/40" },
  evidence: { icon: Clock, label: "Awaiting evidence", cls: "bg-amber-soft text-[#8a5a0a] border-amber/40" },
  open: { icon: CircleDot, label: "Open", cls: "bg-amber-soft text-[#8a5a0a] border-amber/40" },
};

export function StatusChip({ kind, label, className }: { kind: ChipKind | string; label?: string; className?: string }) {
  const c = CHIP[(kind as ChipKind) in CHIP ? (kind as ChipKind) : "local"];
  const Icon = c.icon;
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={kind + (label ?? "")}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={motionTokens.spring}
        className={cn(
          "inline-flex items-center gap-1 rounded-full border px-2 py-[2px] font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.06em] whitespace-nowrap",
          c.cls,
          className,
        )}
      >
        <Icon size={12} strokeWidth={2} aria-hidden />
        {label ?? c.label}
      </motion.span>
    </AnimatePresence>
  );
}

/* ───────────── RiskBar ───────────── */
export function RiskBar({ value, flash = false }: { value: number; flash?: boolean }) {
  // amber at 0.5 → red at 1.0 (solid color picked by value, not a gradient)
  const p = Math.max(0, Math.min(1, (value - 0.5) / 0.45));
  return (
    <span className="inline-flex items-center gap-2" aria-label={`risk ${value.toFixed(2)}`}>
      <span className="relative h-2 w-14 overflow-hidden rounded-[2px] border border-ink/30 bg-paper-sunk">
        <motion.span
          className="absolute inset-y-0 left-0"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: value }}
          transition={motionTokens.slow}
          style={{ width: "100%", transformOrigin: "left", background: `color-mix(in srgb, var(--signal) ${Math.round(p * 100)}%, var(--amber))` }}
        />
        {flash && (
          <motion.span
            className="absolute inset-0 bg-signal"
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          />
        )}
      </span>
      <span className="t-data">{value.toFixed(2)}</span>
    </span>
  );
}

/* ───────────── Stamp ───────────── */
const STAMP_TONE = {
  signal: "text-signal",
  held: "text-held",
  ledger: "text-ledger",
  ink: "text-ink",
};
export function Stamp({
  children,
  tone = "signal",
  slam = true,
  size = "md",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof STAMP_TONE;
  slam?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "stamp",
        STAMP_TONE[tone],
        slam && "animate-stamp",
        size === "sm" ? "text-[10px] px-2 py-[2px]" : size === "lg" ? "text-[18px] px-4 py-2 border-[3px]" : "text-[13px]",
        className,
      )}
      role="status"
    >
      {children}
    </span>
  );
}

/* ───────────── Seal (A, B, C, R) ───────────── */
export function Seal({ letter, size = 24, press = false, muted = false }: { letter: string; size?: number; press?: boolean; muted?: boolean }) {
  const color = muted ? "var(--ink-3)" : "var(--ledger)";
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-label={`seal ${letter}`}
      role="img"
      initial={press ? { scale: 1.2 } : false}
      animate={{ scale: 1 }}
      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      className="shrink-0"
    >
      <motion.circle
        cx="12"
        cy="12"
        r="10.5"
        fill="var(--ledger-soft)"
        stroke={color}
        initial={press ? { strokeWidth: 2.5 } : false}
        animate={{ strokeWidth: 1.5 }}
        transition={{ duration: 0.4 }}
      />
      <circle cx="12" cy="12" r="8" fill="none" stroke={color} strokeWidth="0.75" strokeDasharray="1.2 1.2" />
      <text x="12" y="15.6" textAnchor="middle" fontFamily="var(--font-plex-mono)" fontWeight="600" fontSize="10" fill={color}>
        {letter}
      </text>
    </motion.svg>
  );
}

/* ───────────── Mono section label "02 · WHY FLAGGED" ───────────── */
export function Label({ n, children, className }: { n?: string; children: ReactNode; className?: string }) {
  return (
    <p className={cn("t-label text-ink-2", className)}>
      {n && <span className="text-ink-3">{n} · </span>}
      {children}
    </p>
  );
}

/* ───────────── Registration marks ⊕ ───────────── */
function Reg({ style }: { style: React.CSSProperties }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" style={style} className="pointer-events-none absolute text-ink-3" aria-hidden>
      <circle cx="7" cy="7" r="3.5" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M7 0v14M0 7h14" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
/** Four ⊕ crop marks at the corners of the nearest `relative` parent. */
export function RegMarks({ inset = -7 }: { inset?: number }) {
  return (
    <>
      <Reg style={{ left: inset, top: inset }} />
      <Reg style={{ right: inset, top: inset }} />
      <Reg style={{ left: inset, bottom: inset }} />
      <Reg style={{ right: inset, bottom: inset }} />
    </>
  );
}

/* ───────────── Toggle switch ───────────── */
export function Toggle({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id?: string }) {
  return (
    <button
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-ink transition-colors", checked ? "bg-ink" : "bg-paper-sunk")}
    >
      <motion.span
        layout
        transition={motionTokens.spring}
        className={cn("block h-4 w-4 rounded-full border border-ink bg-paper-raised", checked ? "ml-[22px]" : "ml-[3px]")}
      />
    </button>
  );
}

/* ───────────── Filter chip ───────────── */
export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "pressable rounded-full border px-3 py-1 text-[13px] leading-5",
        active ? "border-ink bg-ink text-paper" : "border-line bg-paper-raised text-ink-2 hover:border-ink",
      )}
    >
      {children}
    </button>
  );
}

/* ───────────── Tabs (segmented) ───────────── */
export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; label: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border border-ink bg-paper-raised p-[3px]">
      {options.map((o) => (
        <button
          key={o.v}
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={cn("relative rounded-[4px] px-3 py-1 text-[13px] font-medium", value === o.v ? "text-paper" : "text-ink-2 hover:text-ink")}
        >
          {value === o.v && <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-[4px] bg-ink" transition={motionTokens.spring} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}
