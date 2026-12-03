import type { Metadata } from "next";
import { ConsoleShell } from "@/components/layout/ConsoleShell";

export const metadata: Metadata = { title: { default: "Analyst console", template: "%s · Analyst console · Tessera" } };

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return <ConsoleShell kind="analyst">{children}</ConsoleShell>;
}
