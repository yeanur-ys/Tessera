import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Sans, IBM_Plex_Mono, Hind_Siliguri, Noto_Serif_Bengali } from "next/font/google";
import { Providers } from "@/components/layout/Providers";
import site from "@/data/site.json";
import "./globals.css";

// Fonts are downloaded at build time and self-hosted with the site.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "opsz"], display: "swap" });
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-sans", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-mono", display: "swap" });
const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600"], variable: "--font-hind", display: "swap" });
const notoBn = Noto_Serif_Bengali({ subsets: ["bengali"], weight: ["600"], variable: "--font-noto-bn", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Tessera · federated fraud defense", template: "%s · Tessera" },
  description: "Banks and MFS providers stop the same mule wallets together. Customer data never leaves the bank. Round 1 UI mockup with illustrative data.",
  metadataBase: new URL(site.siteUrl),
  openGraph: { type: "website", siteName: "Tessera" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#F4EEE1", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plexSans.variable} ${plexMono.variable} ${hind.variable} ${notoBn.variable}`}>
      <body>
        <Providers>{children}</Providers>
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
