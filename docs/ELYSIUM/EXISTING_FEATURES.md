# ELYSIUM — Existing Features

Classification used below:

- **SERVER** — runs on the server (Proxy).
- **CLIENT-REAL** — fully working in the browser, no backend needed.
- **DEVICE-LOCAL** — works, but data lives only in this browser
  (localStorage / sessionStorage / cookies); not synced, not secured.
- **VISUAL-ONLY** — presentation or placeholder; no underlying function.
- **DORMANT** — implemented code path that cannot run until data/assets exist.

## 1. Commerce and product

| Feature                                                          | Status                                                               | Evidence                                                                                                               |
| ---------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Product catalogue (2 products: `elysium-black`, `elysium-white`) | CLIENT-REAL (static data)                                            | `src/content/products.ts` (`productSlugs`)                                                                             |
| Product data source                                              | Hard-coded TypeScript, no CMS / DB                                   | `src/content/products.ts`                                                                                              |
| Price 297,40 BYN, both products                                  | Static data                                                          | `src/content/products.ts:97` `RETAIL_PRICE = { amountMinor: 29740, currency: "BYN" }`                                  |
| EUR/USD display conversion                                       | CLIENT-REAL + external API; DEVICE-LOCAL cache                       | `src/lib/currency/rates.ts` (NBRB → open.er-api), `components/providers/rates-store.ts` (`localStorage["elysium-fx"]`) |
| Currency choice                                                  | DEVICE-LOCAL (cookie `elysium_currency`)                             | `components/providers/currency-store.ts`, `src/config/site.ts:34-38`                                                   |
| Currency suggestion by country                                   | SERVER (server mode only) — uses CDN headers                         | `src/proxy.ts`, `src/lib/currency/geo.ts`                                                                              |
| Sizes                                                            | **Not implemented** (no size data)                                   | `src/content/products.ts` has no size field; `BagLine.size?` is optional in `src/lib/commerce/types.ts`                |
| Stock / availability                                             | **Not implemented**; label "In preparation" is dictionary text       | `src/i18n/dictionaries/en.ts` (`products.availability`)                                                                |
| Wishlist                                                         | DEVICE-LOCAL (`localStorage["elysium-wishlist"]`)                    | `components/providers/wishlist-store.ts`                                                                               |
| Shopping bag (add, quantity 1–9, remove, subtotal)               | DEVICE-LOCAL (`localStorage["elysium-bag"]`)                         | `components/providers/bag-store.ts`, `components/product/bag-view.tsx`                                                 |
| Checkout / payment                                               | **Not implemented** (none in code)                                   | no payment dependency in `package.json`                                                                                |
| Orders / tracking                                                | VISUAL-ONLY empty state + type definitions only                      | `app/[locale]/account/page.tsx`, `src/lib/commerce/types.ts`                                                           |
| Customer accounts / authentication                               | **Not implemented**                                                  | no auth dependency or route                                                                                            |
| Colour switch Black ↔ White / Scarlet                            | CLIENT-REAL (navigation between the two product pages)               | `app/[locale]/catalog/[product]/page.tsx`                                                                              |
| Quick view                                                       | CLIENT-REAL                                                          | `components/product/quick-view.tsx`                                                                                    |
| Digital product card (copy link / share)                         | CLIENT-REAL (Clipboard / Web Share API)                              | `components/product/product-info-card.tsx`                                                                             |
| Collar demo (raised / folded)                                    | CLIENT-REAL; Black uses images, White uses labelled SVG illustration | `components/product/collar-demo.tsx`                                                                                   |
| Construction notes → viewer                                      | CLIENT-REAL (window `CustomEvent "elysium:inspect"`)                 | `components/product/construction.tsx`, `components/product-viewer/product-viewer.tsx`                                  |

## 2. Product imagery and viewer

| Feature                                               | Status                                                          | Evidence                                                                    |
| ----------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Image pipeline (crop, AVIF/WebP, manifest)            | Build-time tool (dev)                                           | `scripts/process-images.mjs`, `src/content/images.generated.ts`             |
| Black images                                          | Crops of one supplied generated image, labelled "studio-render" | `src/content/products.ts`, `public/images/products/elysium-black/original/` |
| White / Scarlet image                                 | Retouched concept render, labelled "concept-render"             | `scripts/retouch-concepts.py`, `public/images/products/elysium-white/`      |
| Photographs                                           | **None** — no image has `kind: "photograph"`                    | `src/content/products.ts`                                                   |
| Zoom / pan / pinch / wheel / double-tap / keyboard    | CLIENT-REAL                                                     | `components/product-viewer/use-pan-zoom.ts`, `image-stage.tsx`              |
| Resolution-capped zoom + lossless second level        | CLIENT-REAL                                                     | `use-pan-zoom.ts` (`nativeWidth`), `image-stage.tsx` (`deep`)               |
| Full-screen lightbox (swipe, arrows, Esc, thumbnails) | CLIENT-REAL                                                     | `components/gallery/lightbox.tsx`                                           |
| Hotspots / detail explorer                            | CLIENT-REAL                                                     | `products.ts` (`hotspots`), `product-viewer.tsx`                            |
| 360° turntable                                        | DORMANT (`turntable: null` for both products)                   | `products.ts:111,128`, `image-stage.tsx`                                    |
| GLB 3D viewer (three.js, lighting, zipper clip)       | DORMANT (`model: null`)                                         | `products.ts`, `model-stage.tsx`                                            |
| Zipper photo sequence                                 | DORMANT (`zipper: null`)                                        | `products.ts`, `zipper-control.tsx`                                         |
| Back / side views, campaign photos                    | Missing; UI shows "Coming soon" / labelled slots                | `product-viewer.tsx`, `app/[locale]/gallery/page.tsx`                       |

## 3. Content and editorial

| Feature                                                        | Status                                                                       | Evidence                                                                         |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Home page sections                                             | CLIENT-REAL (static content)                                                 | `app/[locale]/page.tsx`, `components/home/*`                                     |
| Home "Collections" (Ambition, Nocturne, Atelier Blanc, Hanami) | VISUAL-ONLY — placeholders (`src: null`) linking to `/catalog`; not products | `src/content/media.ts` (12 slots `src: null`), `components/home/collections.tsx` |
| Home photo strip                                               | VISUAL-ONLY placeholders                                                     | `components/home/photo-strip.tsx`, `content/media.ts`                            |
| Journal (3 articles × 5 languages)                             | Static content                                                               | `src/content/journal.ts`                                                         |
| Collection timeline                                            | Static dictionary content                                                    | `src/i18n/dictionaries/*.ts` (`journal.timeline`)                                |
| Gallery page                                                   | CLIENT-REAL with existing images; campaign slots VISUAL-ONLY                 | `app/[locale]/gallery/page.tsx`                                                  |
| Search page                                                    | VISUAL-ONLY placeholder (`UpcomingPage`)                                     | `app/[locale]/search/page.tsx`                                                   |
| Authenticity page                                              | VISUAL-ONLY placeholder (`UpcomingPage`)                                     | `app/[locale]/authenticity/page.tsx`                                             |

## 4. Platform and experience

| Feature                                                  | Status                                                                      | Evidence                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5 languages, URL-prefixed, typed dictionaries            | CLIENT-REAL + SERVER redirect                                               | `src/i18n/*`, `src/proxy.ts`                                                                                                                                                                                                                                                                                     |
| Locale choice                                            | DEVICE-LOCAL (cookie `elysium_locale`)                                      | `components/layout/preference-controls.tsx`                                                                                                                                                                                                                                                                      |
| Light / dark theme                                       | DEVICE-LOCAL (`localStorage["elysium-theme"]`)                              | `src/lib/theme/theme.ts`                                                                                                                                                                                                                                                                                         |
| Opening Reveal (intro), first visit + replay from footer | DEVICE-LOCAL (`localStorage["elysium-intro"]` = intro version)              | `src/lib/intro/policy.ts`, `src/config/site.ts` (`mode: "first-visit"`), `components/brand/intro-splash.tsx`; three frames of the owner artwork `assets/brand/intro-artwork.jpg` → `public/brand/intro/` via `scripts/make-intro-frames.py`; light variant for reduced motion / Quiet / weak devices / Save-Data |
| Quiet Luxury mode                                        | DEVICE-LOCAL (`localStorage["elysium-quiet"]`)                              | `src/lib/modes/modes.ts`, `components/providers/modes-store.ts`                                                                                                                                                                                                                                                  |
| Soundscape (Web Audio, default off)                      | DEVICE-LOCAL preference (`localStorage["elysium-sound"]`)                   | `components/app/soundscape.tsx`                                                                                                                                                                                                                                                                                  |
| Sakura (canvas petals, branch, intro petals)             | CLIENT-REAL decoration                                                      | `components/sakura/*`, `components/brand/intro-splash.tsx`                                                                                                                                                                                                                                                       |
| Custom cursor (desktop), back-to-top, parallax           | CLIENT-REAL                                                                 | `components/ui/*`                                                                                                                                                                                                                                                                                                |
| PWA install + offline page cache                         | CLIENT-REAL (production only)                                               | `public/manifest.webmanifest`, `public/sw.js`, `components/app/service-worker.tsx`, `components/app/install-hint.tsx` (`localStorage["elysium-install-dismissed"]`)                                                                                                                                              |
| Brand assets (emblem, tag, packaging, icons)             | Static files generated by script                                            | `scripts/generate-brand.mjs`, `public/brand/*`, `public/icons/*`                                                                                                                                                                                                                                                 |
| SEO metadata, hreflang                                   | Implemented, **but absolute URLs use `localhost`** (see TECHNICAL_RISKS R1) | `src/i18n/metadata.ts`, `src/config/site.ts`                                                                                                                                                                                                                                                                     |

## 5. Complete list of browser storage keys

| Key                                                                | Store        | Source                                          |
| ------------------------------------------------------------------ | ------------ | ----------------------------------------------- |
| `elysium-theme`                                                    | localStorage | `src/config/site.ts`                            |
| `elysium-intro`                                                    | localStorage | `src/config/site.ts`, `src/lib/intro/policy.ts` |
| `elysium-quiet`, `elysium-sound`                                   | localStorage | `src/lib/modes/modes.ts`                        |
| `elysium-wishlist`                                                 | localStorage | `components/providers/wishlist-store.ts`        |
| `elysium-bag`                                                      | localStorage | `components/providers/bag-store.ts`             |
| `elysium-fx`                                                       | localStorage | `components/providers/rates-store.ts`           |
| `elysium-install-dismissed`                                        | localStorage | `components/app/install-hint.tsx`               |
| `elysium_locale`, `elysium_currency`, `elysium_currency_suggested` | cookies      | `src/config/site.ts`                            |

## Update — opening & sound (intro v2)

- Opening: three cross-dissolving frames of the owner's artwork (few blossoms → half → full bloom), canvas petals fall and settle under the name; any click/key/scroll or «Skip» ends it; played once per device (version 2), replayable from the footer. Frames 1–2 are derived from the artwork by removing blossoms; frame 3 is the artwork itself.
- Home: small static pile of fallen petals under the ELYSIUM wordmark.
- Sound: the same synthesized soundscape (code-generated, no third-party audio, no licence needed). It lives outside React, so page / currency / language / colour changes never restart it; it is never resumed automatically after a reload; volume slider next to the toggle.
- Monogram E proposals (not wired in, awaiting approval): `public/brand/proposals/` (`scripts/generate-monogram.mjs`).
