"use client";
// §3.2 C · Odometer: digits roll into place one column at a time, right to left (40 ms per digit).
import { useEffect, useState } from "react";
import { useInViewOnce, useReducedMotion } from "@/motion/hooks";
import { cn } from "@/lib/format";

const DIGITS = "0123456789";

export function Odometer({
  value,
  className,
  startOnView = true,
  label,
}: {
  /** Pre-formatted text. Digits roll; other characters stay. */
  value: string;
  className?: string;
  startOnView?: boolean;
  label?: string;
}) {
  const [ref, seen] = useInViewOnce<HTMLSpanElement>();
  const reduced = useReducedMotion();
  const [armed, setArmed] = useState(!startOnView);
  useEffect(() => {
    if (seen && !armed) {
      const t = setTimeout(() => setArmed(true), 30);
      return () => clearTimeout(t);
    }
  }, [seen, armed]);

  const chars = value.split("");
  const n = chars.length;
  return (
    <span ref={ref} className={cn("num inline-flex", className)} aria-label={label ?? value} role="text">
      {chars.map((ch, i) => {
        const fromRight = n - 1 - i;
        const d = DIGITS.indexOf(ch);
        if (d < 0)
          return (
            <span key={`c-${fromRight}`} aria-hidden className="inline-block whitespace-pre align-top" style={{ height: "1.1em", lineHeight: "1.1em" }}>
              {ch}
            </span>
          );
        const show = armed || reduced ? d : 0;
        return (
          <span key={`d-${fromRight}`} aria-hidden className="relative inline-block overflow-hidden align-top" style={{ height: "1.1em", lineHeight: "1.1em" }}>
            <span className="invisible">{ch}</span>
            <span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              style={{
                transform: `translateY(${-show * 1.1}em)`,
                transition: reduced ? "none" : `transform ${280 + fromRight * 40}ms cubic-bezier(.2,.8,.2,1) ${fromRight * 40}ms`,
              }}
            >
              {DIGITS.split("").map((x) => (
                <span key={x} style={{ height: "1.1em" }}>
                  {x}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
