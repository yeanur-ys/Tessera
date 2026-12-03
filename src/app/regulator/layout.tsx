import type { Metadata } from "next";
import { ConsoleShell } from "@/components/layout/ConsoleShell";

export const metadata: Metadata = { title: { default: "Regulator console", template: "%s · Regulator · Tessera" } };

export default function RegulatorLayout({ children }: { children: React.ReactNode }) {
  return <ConsoleShell kind="regulator">{children}</ConsoleShell>;
}
