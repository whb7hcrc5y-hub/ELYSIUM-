# ELYSIUM — Implementation Plan (for owner approval)

Version 3, 2026-11-29. Based on OWNER_DECISIONS.md (D1–D13) and the audited
codebase. **No phase starts before written approval.** Real payments, carriers
and legal mechanisms are connected only after the related data is confirmed.

Principles: extend existing systems; every phase ships in small reviewable
steps; each step ends with `npm run check`, tests, `npm run build`,
`npm run build:static` (demo), and a visual review in both themes and all
active locales. Rule G applies throughout: nothing visible that does not work.

## Phase 0 — Engineering foundation (no owner data needed)

| Deliverable                                                                               | Acceptance criteria                                                  |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Test stack: unit (Vitest or equivalent) + e2e (Playwright), CI pipeline                   | CI runs check, unit, e2e smoke on every push; red build blocks merge |
| Environment config per target (`NEXT_PUBLIC_SITE_URL`, `ELYSIUM_TARGET=demo\|production`) | Canonical/hreflang never contain `localhost` in builds (R1)          |
| Vercel project with preview deployments (production domain later)                         | Preview URL over HTTPS; build identical to local                     |
| Demo target hardening                                                                     | Static demo hides any commerce/account/admin surface (R20)           |
| Fixes: full static `_redirects`, localized global 404, docs clean-up                      | R7, R13, R15, R16 closed                                             |

**Owner input:** Vercel account access (or another Node host).

## Phase 1 — Experience completion (no owner business data needed)

| Deliverable                                                                                                                                                                                   | Acceptance criteria                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Design tokens v2; header, footer, bottom nav, viewer, quick view follow the theme (D11)                                                                                                       | No component permanently dark in light theme; token lint (no raw colours in components); AA contrast both themes (R21) |
| i18n infrastructure for 15 locales: registry with `dir`/script/fonts, script-aware detection (zh-CN, zh-TW, pt-BR), RTL with logical CSS, CJK/Arabic font stacks, plurals, per-locale sitemap | Arabic renders RTL correctly on all routes; detection tests pass; every UI key present in every locale                 |
| Machine-translated **drafts** for the 10 new locales, marked `machine`                                                                                                                        | Shown only if the owner allows draft UI text in production (UNKNOWN); otherwise those locales stay unpublished         |
| Currency registry: AZN, TRY, CNY, GBP, PLN, CHF, JPY added; per-currency rate fallback; date + source on every conversion                                                                     | JPY 0 decimals; one missing source currency doesn't affect others (R19)                                                |
| 360° engine extensions (progressive frames, fallback, per colourway)                                                                                                                          | Works with a test sequence in CI; never shown without real frames                                                      |
| Image pipeline v2 (masters off-git, hashed names, larger widths, optional tiles)                                                                                                              | CLS 0; SW never serves stale replaced images (R10, R14)                                                                |
| Sakura touch engine: sweep gesture, opt-in shake with permission, adaptive budgets                                                                                                            | Frame-time budget on mid-range phones; off for reduced motion / Quiet Luxury                                           |
| Sakura price presentation                                                                                                                                                                     | Price remains real text, AA contrast, no shimmer over digits                                                           |
| Campaign hero layout with art-directed slots (current studio image stays)                                                                                                                     | Correct crops at all breakpoints; no placeholder presented as campaign                                                 |
| Brand icon set from the sticker source                                                                                                                                                        | **Blocked until the owner supplies the source file (D10)**                                                             |

## Phase 2 — Backend foundation

| Deliverable                                                                                                 | Acceptance criteria                                           |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Supabase project, versioned SQL migrations for DATA_MODEL.md, RLS on every table                            | RLS test suite (cross-user access denied)                     |
| Auth: email sign-up/in, verification, password recovery, secure cookie sessions refreshed in `src/proxy.ts` | E2E for sign-up, sign-in, recovery; no tokens in localStorage |
| Account area backed by DB: profile, addresses (international schemas), wishlist, (empty) order history      | Device wishlist/bag merged at sign-in                         |
| Server cart for guests and customers                                                                        | Prices computed server-side from `prices` (BYN)               |
| Server rate snapshots (`fx_rates`) + scheduled job                                                          | Browser no longer calls rate APIs directly (R4)               |
| Security headers: CSP with nonces, HSTS                                                                     | Inline pre-paint scripts work under CSP (R8)                  |

**Owner input:** Supabase account and **region/data residency**; **email
provider** (needed for verification and recovery — blocker for auth go-live).

## Phase 3 — Admin panel core and CMS

| Deliverable                                                                                                 | Acceptance criteria                                            |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Admin shell: separate layout, RBAC, mandatory TOTP 2FA, audit log                                           | Role matrix tests; no admin access without AAL2                |
| Catalogue: products, colourways, SKUs, sizes, stock, prices, customs & packaging fields with UNKNOWN states | Missing data visible as UNKNOWN; readiness indicator per route |
| Media: upload originals → pipeline, `kind`, roles, hotspots, galleries, turntable frames                    | Uploaded photo appears on site only after publish              |
| Translations workflow: machine → draft → reviewed, coverage per locale                                      | Publishing rules respect review status (D8)                    |
| Content: home sections, Journal, legal pages with status (draft → legal_review → approved → published)      | Current TS content migrated to DB without visual change        |
| Storefront reads catalogue and content from the DB                                                          | Same pages, same URLs, same visuals as before                  |

**Owner input:** admin users and roles.

## Phase 4 — Shipping configuration, legal surfaces, authenticity

| Deliverable                                                                                                                                                   | Acceptance criteria                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Shipping admin: ship-from locations, destinations (supported/restricted/unavailable), zones, carriers, services, manual rate tables, DDP switch (default off) | All values entered by the owner; none in code                           |
| Address forms and validation per country                                                                                                                      | Fixture tests per supported country                                     |
| Readiness gates (payments, destination, route data, size/stock, legal, incoterm)                                                                              | International order impossible while required data is UNKNOWN (D7)      |
| Carrier adapter framework + sandbox adapter for the first chosen carrier                                                                                      | Quotes only from carrier data; failure → no price shown                 |
| Legal pages (unpublished until approved) + cookie consent (categories, versioned records)                                                                     | No unapproved legal page is reachable; non-consented scripts never load |
| Authenticity: serial/QR generation, printable labels, public verification page, scan log, alerts                                                              | Enumeration and rate-limit tests pass                                   |

**Owner input:** ship-from location/warehouse, carriers and contracts,
destination list, rates or carrier APIs, HS codes, origin, composition,
packed weight/dimensions, size chart, stock, tag production process, legal
texts (from counsel).

## Phase 5 — Checkout and payments (blocked by D5 and legal approval)

| Deliverable                                                                       | Acceptance criteria                                             |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Payment adapter(s) for the **approved** provider(s)                               | Order paid only after a verified webhook; never from a redirect |
| Guest checkout + account checkout; post-order account creation and order claiming | Guest can track via secure link; claim by verified email        |
| Exact charge amount and currency shown before payment                             | Display conversions never used as the charge                    |
| Orders, emails, shipments/labels, tracking, returns, refunds                      | End-to-end in provider/carrier sandboxes                        |
| DDP only on routes explicitly enabled after duties confirmation                   | DAP default verified                                            |
| Sales analytics in admin                                                          | Figures reconcile with orders                                   |

**Owner input:** seller legal entity and country, approved payment
provider(s), charge currency rules, returns policy, approved legal texts per
market.

## Phase 6 — Final photography and launch (last, per owner constraint)

| Deliverable                                                                                                                  | Acceptance criteria                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Product photography per colourway (front raised/folded, back, sides, details), 360° sequences, optional GLB, campaign images | All product images `kind: photograph`; hotspots and sakura settle points defined on the final images |
| Production domain, launch checklist (legal approved, gates green, backups, monitoring)                                       | Go-live sign-off by the owner                                                                        |

## What can start immediately after approval

Phase 0 and Phase 1 need no further business data (except the brand sticker
file for the icon and the decision on publishing machine-drafted UI text).
Phase 2 can start as soon as Supabase access, its region and an email
provider are decided.
