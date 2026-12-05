import type { Metadata } from "next";
import { SiteNav } from "@/components/layout/SiteChrome";
import { MosaicEmpty } from "@/components/ui/Logo";
import { Button } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteNav />
      <main id="main" className="mx-auto max-w-[640px] px-4 py-20 text-center md:px-6">
        <p className="t-label text-ink-3">404</p>
        <h1 className="t-display-l mt-3">This page isn’t in the ledger.</h1>
        <div className="mt-10">
          <MosaicEmpty text="Check the address, or start from a desk." />
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/" variant="primary">
            Back to home
          </Button>
          <Button href="/console/alerts/">Open the analyst console</Button>
        </div>
      </main>
    </>
  );
}
