# ELYSIUM — Current Architecture

> Audit of the **source repository** (`git` HEAD `617364c`, branch
> `claude/elysium-phase-1-foundation-15pd4x`), not of the static export.
> `out/` and `elysium-static.zip` are build outputs, ignored by git
> (`.gitignore`: `/out/`, `elysium-static.zip`). Every statement cites the
> file it comes from. **UNKNOWN** marks what the repository cannot prove.

## 1. Toolchain and configuration

| Item                | Value                                                                                                                                      | Source                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Package manager     | npm, `package-lock.json` (lockfileVersion 3)                                                                                               | `package-lock.json`                                                         |
| Framework           | Next.js `16.4.6`, App Router                                                                                                               | `package.json`                                                              |
| UI runtime          | React / React DOM `19.3.0`                                                                                                                 | `package.json`                                                              |
| Language            | TypeScript 5, `"strict": true`, path alias `@/* → ./src/*`                                                                                 | `tsconfig.json`                                                             |
| Styling             | Tailwind CSS `4.3.3` via `@tailwindcss/turbopack`, CSS-first tokens                                                                        | `package.json`, `next.config.ts` (`turbopack.rules`), `src/app/globals.css` |
| Animation           | `framer-motion ^14.14.0`                                                                                                                   | `package.json`                                                              |
| Icons               | `lucide-react ^1.82.0`                                                                                                                     | `package.json`                                                              |
| 3D                  | `three ^0.187.0` (dynamically imported only)                                                                                               | `package.json`, `src/components/product-viewer/model-stage.tsx:61-65`       |
| Image tooling (dev) | `sharp ^0.35.5`                                                                                                                            | `package.json`, `scripts/process-images.mjs`                                |
| Lint / format       | ESLint 9 + `eslint-config-next` (core-web-vitals, typescript); Prettier 3 + tailwind plugin                                                | `eslint.config.mjs`, `.prettierrc.json`                                     |
| Scripts             | `dev`, `build`, `start`, `lint`, `typecheck` (`next typegen && tsc --noEmit`), `format`, `format:check`, `check`, `build:static`, `images` | `package.json`                                                              |
| Tests               | **None.** No test runner in `package.json`, no test files in git.                                                                          | `package.json`, `git ls-files`                                              |
| CI                  | **None.** No `.github/` or other CI config in the repository.                                                                              | repository root                                                             |
| Environment files   | None committed; `.env*` is git-ignored.                                                                                                    | `.gitignore`                                                                |

### Next.js configuration (`next.config.ts`)

- Two build modes selected by `ELYSIUM_STATIC`:
  - default (server): `cacheComponents: true`, `partialPrefetching: true`,
    security `headers()` (`X-Content-Type-Options`, `Referrer-Policy`, and a
    CSP **only for `/sw.js`**);
  - `ELYSIUM_STATIC=1`: `output: "export"`, Cache Components / partial
    prefetching off, `images.unoptimized: true`, no `headers()`.
- `experimental.globalNotFound: true` (`src/app/global-not-found.tsx`).
- `poweredByHeader: false`; `images.formats: ["image/avif", "image/webp"]`.

### Environment variables actually read

| Variable               | Where                                             | Effect                                                    |
| ---------------------- | ------------------------------------------------- | --------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | `src/config/site.ts:19`                           | `metadataBase`; **falls back to `http://localhost:3000`** |
| `ELYSIUM_STATIC`       | `next.config.ts:7`, `scripts/build-static.mjs:39` | static-export mode                                        |
| `NODE_ENV`             | `src/components/app/service-worker.tsx:8`         | registers the service worker in production only           |

No other `process.env` reads exist in `src/`, `scripts/` or `next.config.ts`.

## 2. Runtime architecture

```
Request ─► src/proxy.ts (server mode only)
            ├─ path without locale → 307 to /{cookie elysium_locale | Accept-Language | en}
            └─ no currency cookie → set elysium_currency_suggested from CDN geo header
        ─► src/app/[locale]/layout.tsx   root layout (html/body, fonts, pre-paint scripts, providers)
            └─ page.tsx (Server Components; client islands for interaction)
Browser ─► localStorage / sessionStorage / cookies (preferences, wishlist, bag, rates cache)
        ─► https://api.nbrb.by, https://open.er-api.com (exchange rates, client-side)
        ─► public/sw.js (service worker cache)
```

- **Server-side code:** only `src/proxy.ts` (verified: the only file using
  `NextResponse`/request APIs; no `route.ts`, no `"use server"` in `src/`).
- **Static mode:** `scripts/build-static.mjs` renames `src/proxy.ts` away during
  the build (lines 37–41), then writes `out/index.html` (client-side locale
  redirect), `out/_redirects` and `out/_headers` (lines 45–75).
- **Rendering:** all routes are prerendered per locale; the build reports `○`
  (static) for known params and `◐` (partial prerender shell) for unknown ones
  (verified with `npm run build`).
- **Backend services, database, authentication, payments, CMS, email,
  analytics:** **none present** — no such dependency in `package.json`, no API
  routes, no server actions.

## 3. Source layout (`src/`)

| Folder        | Role                                                                                                                                             | Key files                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `app/`        | Routes, root layout, fonts, global CSS                                                                                                           | `[locale]/layout.tsx`, `globals.css`, `fonts.ts`, `global-not-found.tsx`         |
| `config/`     | Site constants, storage/cookie keys, intro policy, navigation                                                                                    | `site.ts`, `navigation.ts`                                                       |
| `i18n/`       | Locales, dictionaries, negotiation, paths, metadata helpers                                                                                      | `config.ts`, `dictionaries/{en,ru,fr,es,it}.ts`, `get-dictionary.ts`             |
| `content/`    | Product, journal, collection and media data (TypeScript, no CMS)                                                                                 | `products.ts`, `journal.ts`, `collections.ts`, `media.ts`, `images.generated.ts` |
| `lib/`        | Currency (config, money, rates, geo), theme, intro, modes, cookies, commerce types                                                               | `currency/*.ts`, `commerce/types.ts`                                             |
| `components/` | UI by domain: `brand`, `home`, `layout`, `product`, `product-viewer`, `gallery`, `journal`, `media`, `sakura`, `providers`, `ui`, `app`, `pages` | see EXISTING_FEATURES.md                                                         |
| `proxy.ts`    | Request interception (locale, currency suggestion)                                                                                               | —                                                                                |

## 4. Routes and dependencies

All pages live under the dynamic root segment `[locale]` with
`generateStaticParams` returning `en, ru, fr, es, it`
(`src/app/[locale]/layout.tsx`, `src/i18n/config.ts:6`).

| Route                         | File                                      | Data / dependencies                                                                                                                                                                                                           |
| ----------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/{locale}`                   | `app/[locale]/page.tsx`                   | dictionaries; `Hero`, `Manifesto`, `ProductsShowcase`, `Story`, `PhotoStrip`, `Collections`, `Maison`; `content/products.ts`, `content/collections.ts`, `content/media.ts`, `images.generated.ts`                             |
| `/{locale}/catalog`           | `app/[locale]/catalog/page.tsx`           | `ProductCard` × `productSlugs`                                                                                                                                                                                                |
| `/{locale}/catalog/[product]` | `app/[locale]/catalog/[product]/page.tsx` | `generateStaticParams` → `elysium-black`, `elysium-white`; `ProductViewer`, `PriceTag`, `CollarDemo`, `AddToBag`, `WishlistButton`, `ProductInfoCard`, `Construction`, related `ProductCard`; params read inside `<Suspense>` |
| `/{locale}/gallery`           | `app/[locale]/gallery/page.tsx`           | `GalleryGrid` + `Lightbox`; product images                                                                                                                                                                                    |
| `/{locale}/journal`           | `app/[locale]/journal/page.tsx`           | `content/journal.ts`, `Timeline`                                                                                                                                                                                              |
| `/{locale}/journal/[slug]`    | `app/[locale]/journal/[slug]/page.tsx`    | `generateStaticParams` → 3 slugs in `content/journal.ts`                                                                                                                                                                      |
| `/{locale}/account`           | `app/[locale]/account/page.tsx`           | `WishlistList`, `BagSummary`, preference controls (all client, device-local)                                                                                                                                                  |
| `/{locale}/account/bag`       | `app/[locale]/account/bag/page.tsx`       | `BagView` (device-local bag)                                                                                                                                                                                                  |
| `/{locale}/search`            | `app/[locale]/search/page.tsx`            | `UpcomingPage` placeholder only                                                                                                                                                                                               |
| `/{locale}/authenticity`      | `app/[locale]/authenticity/page.tsx`      | `UpcomingPage` placeholder only                                                                                                                                                                                               |
| not found in locale           | `app/[locale]/not-found.tsx`              | `UpcomingPage`                                                                                                                                                                                                                |
| unmatched URL                 | `app/global-not-found.tsx`                | English only                                                                                                                                                                                                                  |

Static assets (`public/`): `manifest.webmanifest`, `sw.js`, `icons/*`,
`brand/*.svg`, `images/products/<slug>/{original,views,details,optimized}`,
`media/README.md`.

## 5. Cross-cutting systems

| System   | Implementation                                                                           | Source                                                                                               |
| -------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| i18n     | URL prefix per locale; typed dictionaries (`Dictionary = typeof en`); `next/root-params` | `src/i18n/*`                                                                                         |
| Theme    | `data-theme` set pre-paint from `localStorage["elysium-theme"]` or OS                    | `src/lib/theme/theme.ts`, `components/providers/theme-store.ts`                                      |
| Currency | base BYN; EUR/USD converted from NBRB → open.er-api; cache `localStorage["elysium-fx"]`  | `src/lib/currency/config.ts`, `rates.ts`, `components/providers/rates-store.ts`                      |
| Images   | `sharp` pipeline → AVIF/WebP + manifest → `<picture>`                                    | `scripts/process-images.mjs`, `content/images.generated.ts`, `components/media/responsive-image.tsx` |
| PWA      | manifest + service worker (cache-first assets, network-first pages)                      | `public/manifest.webmanifest`, `public/sw.js`                                                        |
| Motion   | Framer Motion with `MotionConfig reducedMotion="user"`; CSS keyframes; View Transitions  | `components/providers/app-providers.tsx`, `src/app/globals.css`                                      |
| Modes    | Quiet Luxury (`data-quiet`, pre-paint), Soundscape (Web Audio)                           | `src/lib/modes/modes.ts`, `components/app/soundscape.tsx`                                            |

## 6. Hosting

- **UNKNOWN** — no `netlify.toml`, `vercel.json`, Dockerfile or deployment
  config exists. The repository supports two targets: a Node server
  (`npm run start`) and a static export (`npm run build:static`, which
  writes Netlify-style `_redirects`/`_headers`).
- Production domain: **UNKNOWN** (`NEXT_PUBLIC_SITE_URL` is not set anywhere).
