# ELYSIUM — Implementation Roadmap (revised)

Supersedes the first roadmap. Includes the global-expansion scope and the
owner's constraint: **photography is the final development stage**.
No phase starts before the owner approves this documentation.

## Phase 0 — Foundations and hygiene

| Step                                                            | Extends                                                    | Ref      |
| --------------------------------------------------------------- | ---------------------------------------------------------- | -------- |
| Production domain (`NEXT_PUBLIC_SITE_URL`)                      | `src/config/site.ts`                                       | R1       |
| Test runner (unit + e2e) and CI (`npm run check`, build, tests) | `package.json`                                             | R5       |
| Complete static `_redirects`, localized global 404              | `scripts/build-static.mjs`, `src/app/global-not-found.tsx` | R7, R13  |
| Legal pages + consent decision                                  | new routes                                                 | R18      |
| Docs/asset clean-up                                             | `public/media/README.md`, `design/source/`                 | R15, R16 |

## Phase 1 — Experience completion (no photography)

| Step                                                                                               | Spec                 |
| -------------------------------------------------------------------------------------------------- | -------------------- |
| Design tokens v2 and full light/dark audit (all surfaces, incl. new forms, dialogs, notifications) | DESIGN_SYSTEM §A     |
| Brand icon update — **blocked until the source artwork is confirmed**                              | DESIGN_SYSTEM §B     |
| Sakura price presentation                                                                          | DESIGN_SYSTEM §C     |
| Campaign hero layout with art-directed slots (current studio image stays)                          | DESIGN_SYSTEM §D     |
| Localisation: 15 languages, script-aware detection, RTL, CJK/Arabic fonts, plurals, sitemap        | INTERNATIONALIZATION |
| 360° engine extensions (progressive frames, fallback, per-colour)                                  | PRODUCT_360_VIEWER   |
| Image pipeline v2 (masters off-git, hashed names, larger widths, tiles)                            | IMAGE_PIPELINE       |
| Sakura touch engine (sweep, opt-in shake, adaptive budgets)                                        | SAKURA_TOUCH         |

## Phase 2 — Backend foundation (decisions required)

Node hosting, database, authentication (Private Client), server price
authority, page CSP with nonces, wishlist/bag merge on sign-in.
Refs: R2, R3, R8; `src/lib/commerce/types.ts`.

## Phase 3 — Commerce and shipping

Checkout and payments (provider UNKNOWN), orders, shipping system (destination
status, address forms, carrier adapters, quotes, DAP/DDP, customs, tracking,
notifications, returns), authenticity verification, search.
Ref: SHIPPING_SYSTEM.md.

## Phase 4 — Content operations

CMS decision, journal/campaign workflow, analytics with consent, admin
interface (themes per DESIGN_SYSTEM §A).

## Phase 5 — Final photography (last)

Supplied by the owner: product photography per colourway (front raised/folded,
back, sides, details), 360° sequences, optional GLB, campaign images. Then:
pipeline run, `kind: "photograph"`, hotspot and sakura settle coordinates,
hero crops, service-worker cache refresh.

Every phase ends with: `npm run check`, `npm run build`, tests,
`npm run build:static` (if the static target is kept), visual review.
