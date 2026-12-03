import type { Metadata } from "next";
import { CustomerShell } from "@/features/customer/CustomerShell";

export const metadata: Metadata = { title: "User Shield" };

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <CustomerShell>{children}</CustomerShell>;
}
