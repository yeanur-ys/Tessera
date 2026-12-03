"use client";
// §2.5 Logo: 3×3 mosaic, eight ink tiles and one red tile nudged 1 px out of line.
import { motion } from "framer-motion";
import { useReducedMotion } from "@/motion/hooks";
import { cn } from "@/lib/format";

const RED = 5; // middle-right tile

export function Mark({ size = 22, loading = false, className }: { size?: number; loading?: boolean; className?: string }) {
  const reduced = useReducedMotion();
  const tiles = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={cn("shrink-0", className)} aria-hidden>
      {tiles.map((i) => {
        const c = i % 3;
        const r = Math.floor(i / 3);
        const red = i === RED;
        const x = 1 + c * 8 + (red ? 1 : 0);
        const y = 1 + r * 8 + (red ? 1 : 0);
        const order = red ? 9 : c + r; // wave across the diagonal, red last
        return (
          <motion.rect
            key={i}
            x={x}
            y={y}
            width={6}
            height={6}
            rx={1.3}
            fill={red ? "var(--signal)" : "var(--ink)"}
            initial={loading && !reduced ? { opacity: 0.15 } : false}
            animate={loading && !reduced ? { opacity: [0.15, 1, red ? 1 : 0.35] } : { opacity: 1 }}
            transition={
              loading && !reduced
                ? { duration: red ? 0.4 : 0.9, delay: red ? 0.75 : order * 0.12, repeat: Infinity, repeatDelay: 0.6, repeatType: "loop" }
                : undefined
            }
          />
        );
      })}
    </svg>
  );
}

export function Lockup({ tag = true, size = "md" }: { tag?: boolean; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Mark size={size === "md" ? 24 : 18} />
      <span className={cn("font-display font-semibold lowercase tracking-[-0.02em] text-ink", size === "md" ? "text-[24px] leading-none" : "text-[18px] leading-none")} style={{ fontVariationSettings: '"SOFT" 50, "opsz" 72' }}>
        tessera
      </span>
      {tag && <span className="t-label hidden border-l border-line pl-2 text-ink-3 sm:inline">Federated fraud defense</span>}
    </span>
  );
}

/** Empty state: a mosaic with one missing tile that slowly drops into place. */
export function MosaicEmpty({ text }: { text: string }) {
  return (
    <div className="dashed-inset flex flex-col items-center justify-center gap-3 rounded-md bg-paper-raised px-6 py-10 text-center">
      <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => {
          const c = i % 3;
          const r = Math.floor(i / 3);
          const missing = i === 4;
          return (
            <rect
              key={i}
              x={3 + c * 17}
              y={3 + r * 17}
              width={14}
              height={14}
              rx={2}
              fill={missing ? "var(--ink-3)" : "var(--line)"}
              className={missing ? "animate-tile-drop" : undefined}
            />
          );
        })}
      </svg>
      <p className="t-small max-w-xs text-ink-2">{text}</p>
    </div>
  );
}
