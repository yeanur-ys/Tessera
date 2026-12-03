"use client";
// §3.2 M · Mosaic wipe between top-level sections: a 6×4 grid of tiles covers the
// screen in a diagonal wave (200 ms), the page loads underneath, then the tiles clear.
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useReducedMotion } from "@/motion/hooks";

type Go = (href: string) => void;
const WipeCtx = createContext<Go>(() => {});

const norm = (p: string) => (p.split(/[?#]/)[0].replace(/\/+$/, "") || "/");
const section = (p: string) => norm(p).split("/")[1] ?? "";
const COLS = 6;
const ROWS = 4;
const RED_TILE = 9;

export function WipeProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "cover" | "clear">("idle");
  const pending = useRef<string | null>(null);

  const go = useCallback<Go>(
    (href) => {
      if (reduced || section(href) === section(pathname) || phase !== "idle") {
        router.push(href);
        return;
      }
      pending.current = href;
      setPhase("cover");
      setTimeout(() => router.push(href), 230);
      setTimeout(() => setPhase((p) => (p === "cover" ? "clear" : p)), 1800);
    },
    [pathname, reduced, router, phase],
  );

  useEffect(() => {
    if (phase === "cover" && pending.current && norm(pathname) === norm(pending.current)) {
      pending.current = null;
      const t = setTimeout(() => setPhase("clear"), 60);
      return () => clearTimeout(t);
    }
  }, [pathname, phase]);
  useEffect(() => {
    if (phase !== "clear") return;
    const t = setTimeout(() => setPhase("idle"), 320);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <WipeCtx.Provider value={go}>
      {children}
      {phase !== "idle" && (
        <div aria-hidden className="pointer-events-auto fixed inset-0 z-[70] grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${COLS},1fr)`, gridTemplateRows: `repeat(${ROWS},1fr)` }}>
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const c = i % COLS;
            const r = Math.floor(i / COLS);
            const delay = (c + r) * 0.016;
            return (
              <motion.div
                key={i}
                className={i === RED_TILE ? "bg-signal" : "bg-ink"}
                style={{ transformOrigin: phase === "cover" ? "top left" : "bottom right" }}
                initial={{ scale: 0 }}
                animate={{ scale: phase === "cover" ? 1 : 0 }}
                transition={{ duration: 0.1, delay, ease: [0.2, 0.8, 0.2, 1] }}
              />
            );
          })}
        </div>
      )}
    </WipeCtx.Provider>
  );
}

export const useWipe = () => useContext(WipeCtx);

/** A link that runs the mosaic wipe when it crosses sections. */
export function WipeLink({ href, children, className, onNavigate, ...rest }: { href: string; children: ReactNode; className?: string; onNavigate?: () => void; "aria-label"?: string; "aria-current"?: "page" | undefined }) {
  const go = useWipe();
  return (
    <Link
      href={href}
      className={className}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onNavigate?.();
        go(href);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
