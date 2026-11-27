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
- **Currency.** EUR / USD / BYN registry with integer minor units. Resolution:
  explicit choice → geo suggestion → EUR. Prices will be per-currency price
  lists (no live FX conversion), formatted with `formatMoney`.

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
