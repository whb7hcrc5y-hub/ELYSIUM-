# ELYSIUM

> ELYSIUM was not born in a boardroom. It was born from ambition.

Foundation of the international online maison **ELYSIUM** — phase 1: project
architecture and visual identity.

## Quick start

Requirements: Node.js ≥ 20.9 (developed on 22), npm.

```bash
npm install
npm run dev          # http://localhost:3000  → redirects to /en (or your browser language)
```

Production:

```bash
npm run build
npm run start
```

Quality checks:

```bash
npm run typecheck    # next typegen + tsc --noEmit
npm run lint         # eslint (next core-web-vitals + typescript)
npm run format:check # prettier (+ tailwind class sorting)
npm run check        # all of the above
```

Environment (optional):

| Variable               | Purpose                              | Default                 |
| ---------------------- | ------------------------------------ | ----------------------- |
| `NEXT_PUBLIC_SITE_URL` | Absolute URL for metadata / hreflang | `http://localhost:3000` |

Fonts are fetched from Google Fonts at build time by `next/font` and then
self-hosted — the build machine needs network access to `fonts.googleapis.com`.

## What is in phase 1

- Locales **EN** (primary), **RU**, **FR**, **ES**, **IT** with locale URLs, Accept-Language detection, saved preference, hreflang.
- Currencies **EUR**, **USD**, **BYN** (extensible), country-based suggestion from CDN headers, manual switch saved in a cookie.
- Light / dark theme with persistence and no flash on load.
- Cinematic intro: ELYSIUM wordmark with a pink → bordeaux wave from E to M; skippable, reduced-motion aware, configurable frequency.
- Sakura signature: SVG branch + canvas petals behind content, non-interactive, lighter in the catalog.
- Bottom navigation: Catalog · Search · Authenticity · Account (bar on mobile, floating pill on desktop).
- Home page: header, editorial hero, manifesto, horizontal photo strip, new collections (asymmetric editorial layout), maison texts, footer.
- Photography registry with labelled placeholders — see `public/media/README.md`.

## Static build (Netlify Drop / any static host)

```bash
npm run build:static   # → out/ and elysium-static.zip
```

Drag `elysium-static.zip` (or the `out/` folder) onto https://app.netlify.com/drop.
In this mode `/` picks the language in the browser (saved choice → browser
language → English) and currency defaults to EUR (no country suggestion,
manual switching works).

## Install as an app (PWA)

ELYSIUM is an installable Progressive Web App: manifest, brand icons, full-screen
standalone mode, offline cache (`public/sw.js`) and an install hint.
Installation requires the site to be served over **HTTPS** (any real deployment,
e.g. Vercel). On the phone:

- **iPhone (Safari):** Share → _Add to Home Screen_.
- **Android (Chrome):** the in-site _Install the app_ button, or menu → _Install app_.

## Stage 2 — immersive experience

- Tonal art direction: graphite, wine and ivory sections with soft hand-overs and slow ambient light.
- Animated ELYSIUM wordmark (bordeaux → red → muted gold), phoenix/sakura/diamond emblem with full brand set (`docs/BRAND.md`).
- Product pages for **ELYSIUM Black** and **ELYSIUM White** with a modular viewer: zoom, pan, pinch, embroidery / lining / zip detail focus, fullscreen; 360° sequence, GLB 3D (lazy three.js, studio lighting) and zipper interaction activate as soon as their assets are added (`docs/PRODUCT-ASSETS.md`).
- Redesigned sakura: realistic crimson/bordeaux petals with depth of field, swaying twigs.

## Stage 3 — premium digital experience

- Image pipeline (`npm run images`): originals preserved, native crops, AVIF/WebP sizes, typed manifest.
- Full-screen gallery with deep zoom (pinch, wheel, double-tap, drag, swipe, keys), honest resolution limits.
- Product page: colour switch, wishlist, delivery note, details explorer, related pieces; quick view in the catalogue.
- Editorial gallery, brand story, back-to-top, desktop cursor companion.
- Living sakura: pink/scarlet petals that react to cursor, finger and scroll, petals drifting towards the viewer, branch parallax and rustle; petals in the opening moment.

## Stage 4 — next-generation fashion house

- Approved price 297,40 BYN; EUR / USD shown at the current NBRB rate (fallback: BYN).
- Colourways Black and White / Scarlet; one collar worn two ways, demonstrated on the product page.
- Construction story linked to the viewer, digital product card, smooth colour switching.
- Private Client: wishlist, device bag, preferences, honest empty order history; typed commerce model.
- ELYSIUM Journal with collection timeline; Reveal opening; Quiet Luxury mode; optional Soundscape (off by default); labelled desktop cursor.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for structure and extension points.
