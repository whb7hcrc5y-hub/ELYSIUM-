# ELYSIUM — Implementation Roadmap

Based on the audit (CURRENT_ARCHITECTURE.md, EXISTING_FEATURES.md,
TECHNICAL_RISKS.md). Each step extends existing systems instead of rewriting
them; the extension point is named for every step.

## Phase 0 — Launch hygiene (no backend required)

| Step                                                                                                                                             | Extends                          | Fixes    |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- | -------- |
| Set the production domain (`NEXT_PUBLIC_SITE_URL`) in the build/hosting config                                                                   | `src/config/site.ts`             | R1       |
| Add a test runner (unit: currency/rates, negotiate, stores; e2e: key routes in 5 locales) and CI running `npm run check`, `npm run build`, tests | `package.json` scripts           | R5       |
| Complete static `_redirects` from the route list instead of a hand-written array                                                                 | `scripts/build-static.mjs:24`    | R7       |
| Localise `global-not-found` (or detect language client-side)                                                                                     | `src/app/global-not-found.tsx`   | R13      |
| Legal pages (privacy, terms, imprint) and a consent decision for cookies/localStorage                                                            | new routes under `app/[locale]/` | R18      |
| Documentation clean-up (`public/media/README.md`, unused source image)                                                                           | docs, `design/source/`           | R15, R16 |

## Phase 1 — Real product content

| Step                                                                                                                                                           | Extends                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Replace images with photography: add files under `public/images/products/<slug>/original/`, add jobs in `scripts/process-images.mjs`, set `kind: "photograph"` | `products.ts`, image pipeline                  |
| White / Scarlet: front, folded collar, details (the collar demo switches from illustration to photos automatically when both `front` and `collar` exist)       | `components/product/collar-demo.tsx`           |
| Confirmed sizes, materials, care → product data and dictionaries                                                                                               | `products.ts`, `dictionaries/*.ts`             |
| Optional: 360° frames / GLB model / zipper frames (viewer modes appear automatically)                                                                          | `products.ts` `turntable` / `model` / `zipper` |
| Bump service-worker `VERSION` with every asset replacement                                                                                                     | `public/sw.js` (R10)                           |

## Phase 2 — Backend foundation (requires decisions, see report)

| Step                                                                       | Extends                                                                                  |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Choose hosting with a Node runtime (static export cannot run server logic) | `next.config.ts` server mode, `src/proxy.ts`                                             |
| Database + data access layer for products, prices, stock                   | replace reads of `src/content/products.ts` behind the same `Product` type                |
| Server-side price authority (BYN) and stock                                | `Product.price`, `src/lib/currency/*`                                                    |
| Authentication (Private Client) and session refresh in Proxy               | `src/proxy.ts`, `app/[locale]/account`                                                   |
| Merge device wishlist/bag into the account on sign-in                      | `wishlist-store.ts`, `bag-store.ts`, `src/lib/commerce/types.ts` (`Customer`, `BagLine`) |
| Security headers incl. page CSP with nonces                                | `next.config.ts`, inline scripts in layouts (R8)                                         |

## Phase 3 — Commerce

| Step                                                                                              | Extends                                                                   |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Checkout and payment provider (BYN settlement; EUR/USD as display or real price lists — decision) | `BagView`, `src/lib/commerce/types.ts` (`Order`)                          |
| Orders, order history, tracking                                                                   | `Order`, `Shipment`, `TrackingEvent` types; account "Orders" section      |
| Transactional email                                                                               | new integration                                                           |
| Authenticity verification (serial per garment)                                                    | `app/[locale]/authenticity`, `public/brand/product-tag.svg` (serial line) |
| Search (two products today; becomes useful with a larger catalogue)                               | `app/[locale]/search`                                                     |

## Phase 4 — Content operations

| Step                                                                                | Extends                                                              |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| CMS for journal, products, dictionaries (or keep TypeScript if the team edits code) | `src/content/journal.ts`, `content/products.ts` shapes are CMS-ready |
| Campaign photography → gallery, journal, hero                                       | `app/[locale]/gallery`, `content/journal.ts` (`image`)               |
| Analytics with consent                                                              | layout                                                               |

Each phase should end with `npm run check`, `npm run build`, the test suite,
and `npm run build:static` if the static target is kept.
