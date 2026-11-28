# ELYSIUM — Architecture

## Stack

| Layer     | Choice                                                                           |
| --------- | -------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components)                             |
| Language  | TypeScript (strict)                                                              |
| Styling   | Tailwind CSS v4, CSS-first tokens in `src/app/globals.css`                       |
| Motion    | Framer Motion (`MotionConfig reducedMotion="user"`)                              |
| Icons     | lucide-react                                                                     |
| Fonts     | `next/font` (self-hosted at build): Bodoni Moda, Cormorant Garamond, Inter Tight |

Next.js 16 notes: request interception lives in `src/proxy.ts` (formerly
`middleware.ts`); the locale is read with `next/root-params`; all pages are
statically prerendered per locale.

## Request flow

```
request ─► src/proxy.ts
            ├─ no locale prefix → 307 to /{cookie locale | Accept-Language | en}
            └─ first visit      → set elysium_currency_suggested from CDN geo header
        ─► app/[locale]/layout.tsx   (root layout: <html lang>, fonts, pre-paint scripts)
            └─ page (static HTML per locale)
```

## Folder map

```
src/
  proxy.ts                 locale routing + currency suggestion
  app/
    globals.css            design tokens, typography scale, base styles
    fonts.ts               next/font definitions
    global-not-found.tsx   404 for unmatched URLs
    [locale]/              root layout + routes (home, catalog, search, authenticity, account)
  config/                  site config (intro policy, storage keys), navigation
  i18n/                    locales, dictionaries, negotiation, path helpers, metadata
  lib/
    currency/              registry, country→currency, Money formatting, geo headers
    theme/                 theme type + pre-paint script
    intro/                 intro policy + pre-paint script
    cookies/               browser cookie helpers
  content/                 media registry, collection lists (future: CMS/DB)
  components/
    brand/                 wordmark, intro splash
    sakura/                branch SVG, petal canvas, route intensity
    layout/                header, bottom nav, footer, preference controls
    home/                  home page sections
    media/                 EditorialMedia (photo or labelled placeholder)
    pages/                 shell for upcoming sections
    providers/             locale context, theme & currency stores
    ui/                    Reveal
```

## Stage 2 additions

```
src/content/products.ts           product registry (views, 360°, GLB, zipper, hotspots, prices)
src/components/product-viewer/    modular viewer
  product-viewer.tsx              shell: modes, detail chips, views, zoom/reset, fullscreen
  image-stage.tsx                 stills + 360° sequence (drag/pinch/wheel/keys)
  use-pan-zoom.ts                 gesture engine (Motion values, no re-renders)
  model-stage.tsx                 three.js GLB stage — lazy-loaded on "View in 3D"
  zipper-control.tsx              zipper pull (drives a GLB clip or a photo sequence)
src/components/product/           price tag (currency-aware), product card
src/components/sakura/            sprite petals with depth layers, section sakura
src/components/brand/             animated wordmark, emblem
app/[locale]/catalog/[product]    product pages (static per locale × product)
scripts/generate-brand.mjs        emblem → all brand files and icons
scripts/retouch-concepts.py       reproducible retouch of the supplied concept renders
```

- **Tones.** `.tone-graphite` / `.tone-wine` re-map the semantic tokens for a
  subtree; `<ToneBridge>` blends between sections; `.ambient` adds two slowly
  drifting light pools (transform-only, off for reduced motion). Header and
  bottom navigation are graphite on every page.
- **Viewer modes appear only when assets exist** (`turntable`, `model`,
  `zipper` in the registry) — nothing pretends to be 360°/3D. three.js is
  imported dynamically and the GLB is requested only when the customer opens
  the 3D mode. Asset requirements: `docs/PRODUCT-ASSETS.md`.
- **Page transitions** use React `<ViewTransition>` (crossfade between routes,
  product image morph from card to viewer); disabled for reduced motion.

## Stage 3 additions

```
scripts/process-images.mjs        originals → lossless crops → AVIF/WebP sizes → typed manifest
src/content/images.generated.ts   generated manifest (sizes, variants, lossless, blur preview)
src/components/media/responsive-image.tsx   <picture> AVIF/WebP, intrinsic size, blur preview, lazy
src/components/gallery/           lightbox (deep zoom, swipe, keys), editorial gallery grid
src/components/product/           quick view, wishlist button + list, provenance badge
src/components/providers/wishlist-store.ts  device wishlist (localStorage, cross-tab)
src/components/sakura/living-branch.tsx     pointer parallax + proximity rustle
src/components/ui/                parallax, back-to-top, desktop cursor companion
app/[locale]/gallery              editorial gallery page
```

- **Honest zoom.** `usePanZoom({ nativeWidth })` never displays a raster
  larger than ~1.25 CSS px per image pixel and stops zooming there (with a
  "full resolution" notice). Past the first zoom level the lossless native
  file fades in over the responsive variant.
- **Image delivery** is identical for the Node server and the static export:
  pre-encoded AVIF/WebP via `<picture>`, explicit width/height (no CLS),
  `fetchpriority=high` only for the hero.
- **Wishlist** is client-side by design (no fake backend); accounts will
  merge it on sign-in.

## Stage 4 additions

```
src/lib/currency/rates.ts                 NBRB → ER-API → BYN fallback; conversion helper
src/components/providers/rates-store.ts   cached rate state (useSyncExternalStore)
src/components/product/collar-demo.tsx    one collar, two ways (photo or labelled sketch)
src/components/product/construction.tsx   construction story; drives the viewer ("elysium:inspect")
src/components/product/product-info-card.tsx  digital product card (copy link / share)
src/components/providers/bag-store.ts     device bag (no reservation, no checkout)
src/lib/commerce/types.ts                 Private Client domain model for the backend phase
app/[locale]/account, account/bag         Private Client hub, bag
src/content/journal.ts, app/[locale]/journal  Journal (3 stories × 5 languages), timeline
src/lib/modes, providers/modes-store.ts   Quiet Luxury (pre-paint) and Soundscape preferences
src/components/app/soundscape.tsx         Web Audio ambient sound, off by default
```

- **Motion language**: one easing family (`--ease-luxe`, `--ease-silk`),
  `.press` feedback on primary actions, page transitions via
  `<ViewTransition>` (`page` class), everything off under reduced motion;
  Quiet Luxury additionally removes petals, ambient light, cursor effects and
  the opening Reveal.
- **Private Client today** = wishlist + bag + preferences on the device.
  Accounts, orders and tracking are typed (`lib/commerce/types.ts`) but not
  simulated; the account page says so.

## Key decisions

- **Static first.** User preferences (theme, intro, currency) are _not_ read on
  the server, so every page stays statically prerendered. Theme and intro are
  applied by an inline script before first paint (no flash); currency is a
  cookie read through `useSyncExternalStore`.
- **Theme.** `<html data-theme>`; tokens switch under `[data-theme="dark"]`.
  Stored in `localStorage("elysium-theme")`; falls back to the OS preference
  and follows it until the visitor makes a choice.
- **Intro.** `siteConfig.intro.mode`: `always | session | first-visit | never`
  (default `session`), plus `version` to replay after a campaign launch.
  Skip button and Escape; reduced motion → short fade; 8 s failsafe releases
  the page if hydration never happens; never shown without JavaScript.
- **Sakura.** One fixed canvas (rAF, DPR ≤ 2, paused in background tabs, off
  for reduced motion) + an SVG branch. Layer is `z-0`, `pointer-events: none`,
  `aria-hidden`; content is `z-10`. Intensity by route: home `full`,
  content pages `calm`, catalog/search `subtle`.
- **i18n.** Locale-prefixed URLs (`/en`, `/ru`, `/fr`, `/es`, `/it`), typed
  dictionaries (`Dictionary = typeof en`, so a missing key in any language is
  a type error), hreflang alternates + `x-default`. The manifesto line stays in
  English as the brand signature, with a localized translation beneath it.
- **Currency.** BYN is the base currency: the approved retail price
  (297,40 BYN) is stored in BYN minor units. EUR / USD are shown as "≈"
  conversions at the current rate — NBRB official rate first, open.er-api.com
  as fallback, cached on the device for 6 h (never shown if older than 72 h);
  without a rate the BYN price is shown (`src/lib/currency/rates.ts`).
  Visitor currency: explicit choice → geo suggestion → BYN.

## Extension points for next phases

| Phase capability   | Where it plugs in                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------- |
| Database / ORM     | `src/server/db/` (new), read from Server Components; replace `src/content/*`             |
| Catalog            | `app/[locale]/catalog/[collection]/[product]`; media slots → product images              |
| Auth               | session check in `src/proxy.ts`; `app/[locale]/account/*`                                |
| Cart & checkout    | client cart store next to `providers/`, Server Actions for orders; `Money` type is ready |
| Payments           | provider adapter in `src/server/payments/` (per-currency price lists)                    |
| Shipping           | `src/server/shipping/`; country already derived in `lib/currency/geo.ts`                 |
| Authenticity       | `app/[locale]/authenticity/[code]` + verification API route                              |
| Admin              | separate route group with its own root layout, guarded in `proxy.ts`                     |
| Currency auto-pick | already live: set CDN geo header (Vercel/Cloudflare/CloudFront)                          |
