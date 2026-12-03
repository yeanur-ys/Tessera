// §3.1 motion tokens. Durations in seconds for Framer Motion.
export const ease = [0.2, 0.8, 0.2, 1] as const;

export const motionTokens = {
  fast: { duration: 0.12, ease: "easeOut" as const },
  base: { duration: 0.22, ease },
  slow: { duration: 0.6, ease },
  spring: { type: "spring" as const, stiffness: 400, damping: 28 },
  softSpring: { type: "spring" as const, stiffness: 140, damping: 20 },
  tickMs: 40,
};

// Canvas and SVG colors mirror the CSS tokens (canvas cannot read CSS vars cheaply).
export const C = {
  paper: "#F4EEE1",
  paperRaised: "#FBF8F1",
  paperSunk: "#EBE3D2",
  line: "#D8CFBC",
  ink: "#1C1A17",
  ink2: "#4A4640",
  ink3: "#8A8378",
  signal: "#C8341F",
  signalSoft: "#F3D9D2",
  amber: "#B87A12",
  amberSoft: "#F5E6C4",
  held: "#2F6B4F",
  heldSoft: "#D7E7DC",
  ledger: "#2B4C7E",
  ledgerSoft: "#DCE4F0",
};
