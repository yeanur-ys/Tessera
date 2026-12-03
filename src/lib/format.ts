// Taka and number formatting. South Asian grouping: 4,82,300 · 1,02,311 · 50,00,000.
export const THIN = " ";

export function groupIN(n: number, decimals = 0): string {
  const neg = n < 0;
  const fixed = Math.abs(n).toFixed(decimals);
  const [int, frac] = fixed.split(".");
  let head = int;
  let tail = "";
  if (int.length > 3) {
    tail = "," + int.slice(-3);
    head = int.slice(0, -3);
    head = head.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  }
  return (neg ? "−" : "") + head + tail + (frac ? "." + frac : "");
}

/** Tk 4,82,300 */
export function tk(n: number, decimals = 0): string {
  return `Tk${THIN}${groupIN(n, decimals)}`;
}

/** 12.4 lakh · 1.32 crore · 25 lakh · 9,800 */
export function lakhCrore(n: number, digits = 2): string {
  const abs = Math.abs(n);
  const trim = (v: number) => {
    const s = v.toFixed(digits);
    return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
  };
  if (abs >= 1e7) return `${trim(n / 1e7)} crore`;
  if (abs >= 1e5) return `${trim(n / 1e5)} lakh`;
  return groupIN(Math.round(n));
}

/** Tk 1.32 crore */
export function tkShort(n: number, digits = 2): string {
  return `Tk${THIN}${lakhCrore(n, digits)}`;
}

export function pct(n: number, digits = 0): string {
  return `${n.toFixed(digits)}%`;
}

export function ageLabel(min: number): string {
  if (min < 1) return "now";
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  return `${h}h`;
}

export function clock(d = new Date()): string {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export const cn = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(" ");
