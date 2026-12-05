# Tessera — Round 1 frontend mockup

Banks and MFS providers stop the same mule wallets together. Customer data never leaves the bank.

This is the static frontend mockup for Aethermind 2026, Round 1. A visitor picks a role and does real-looking work: sorting scam messages, investigating a mule ring, confirming a flag, sending a hold, settling a dispute, pricing a deployment.

- **Live site:** https://tessera-sepia-tau.vercel.app
- **Video:** https://www.youtube.com/watch?v=XFsnHDVHfYY
- **Team:** MD. Yeanur Islam, Ashfaq Khan Rafin, Raiyan Bashar (BRAC University)

**All data is fixed, fictional and illustrative.** There is no backend, database, API integration or AI/ML code. Every verdict, score, graph and threshold result is hardcoded JSON in `src/data/`; animations only replay that data. Institutions A, B and C are fictional.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out
```

`out/` is plain HTML/CSS/JS and can be hosted anywhere (Vercel, Netlify, GitHub Pages, any static host).

## Routes

| Route | Screen |
|---|---|
| `/` | Home: hero mosaic, stats, pick a desk, how the tiles fit |
| `/app`, `/app/check`, `/app/privacy` | Customer app (User Shield) |
| `/console/alerts`, `/console/case/[id]`, `/console/graph`, `/console/registry`, `/console/rules`, `/console/holds` | Bank analyst console |
| `/regulator/disputes`, `/regulator/disputes/[id]`, `/regulator/cosign`, `/regulator/health`, `/regulator/audit` | Regulator console |
| `/institutions` | Joining, integration preview, pricing calculator |

The **Tasks** button in the top bar lists what to try per role; items tick themselves. Demo progress is kept in the visitor's browser only (localStorage) and can be reset from the Tasks drawer.

## Logo files

In `public/brand/` (also served at `/brand/…` on the deployed site):

| File | Use |
|---|---|
| `tessera-mark.svg`, `tessera-mark-1024.png` | The 3×3 mark, transparent background |
| `tessera-mark-paper.svg`, `tessera-mark-paper-1024.png` | Mark on a cream tile (app icon, avatars) |
| `tessera-mark-white.svg` | Mark for dark backgrounds |
| `tessera-wordmark.svg` / `.png` | Mark + "tessera" |
| `tessera-lockup.svg` / `.png` | Mark + wordmark + FEDERATED FRAUD DEFENSE |
| `tessera-lockup-paper.png` | Lockup on cream with padding (slides, docs) |

The wordmark and lockup SVGs embed their fonts, so they render correctly in browsers. Design tools may not load embedded fonts; use the PNGs there. The favicon is `src/app/icon.svg`, the iOS home-screen icon is `src/app/apple-icon.png` and the social preview is `src/app/opengraph-image.png`.

## Structure

```
src/
  app/            Next.js App Router routes (static export)
  api/            the only way screens read data; returns JSON today, FastAPI later
  data/           mock data (*.json)
  components/
    ui/           Button, StatusChip, Stamp, Seal, Odometer, RiskBar, Sparkline, overlays…
    viz/          GateRiver, MosaicHero, CaseGraph, FlowRace, FlowCompare
    layout/       DemoBar, Tasks drawer, toasts, MosaicWipe, ConsoleShell, demo state
  features/       home, customer, console, regulator, institutions
  motion/         motion tokens and hooks (reduced motion, in-view, tween)
scripts/          gen-data.mjs, gen-cases.mjs: regenerate the larger JSON files
```

Regenerate data: `node scripts/gen-data.mjs && node scripts/gen-cases.mjs`.

## Outside libraries

- [Next.js](https://nextjs.org) 16 and [React](https://react.dev) 19 (MIT)
- [Tailwind CSS](https://tailwindcss.com) 4 (MIT)
- [Framer Motion](https://motion.dev) (MIT)
- [Lucide](https://lucide.dev) icons via `lucide-react` (ISC)
- [d3-scale](https://github.com/d3/d3-scale) and [d3-shape](https://github.com/d3/d3-shape) (ISC)
- Fonts via `next/font/google`, self-hosted at build time: Fraunces, IBM Plex Sans, IBM Plex Mono, Hind Siliguri, Noto Serif Bengali (SIL Open Font License)


## License

MIT, see [LICENSE](LICENSE).
