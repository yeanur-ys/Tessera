"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MosaicEmpty } from "@/components/ui/Logo";

/** Static export has no server redirects; send the visitor on from the client. */
export function Redirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return (
    <div className="mx-auto max-w-sm py-16">
      <MosaicEmpty text="Opening…" />
      <noscript>
        <a href={to}>Continue</a>
      </noscript>
    </div>
  );
}
