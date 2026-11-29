# ELYSIUM — Master Specification

Single summary of every planned feature. Details live in the linked documents.
**Status: awaiting owner approval. Nothing below is implemented unless the
"Existing base" column says so.**

## Feature matrix

| #   | Feature               | Purpose                      | Existing base (verified)                                                   | Dependencies                                             | Required assets                                         | Backend                  | Security                                           | Stage                | Spec                      |
| --- | --------------------- | ---------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------- | ------------------------ | -------------------------------------------------- | -------------------- | ------------------------- |
| 1   | Global shipping       | Honest worldwide delivery    | Geo detection `src/lib/currency/geo.ts`; types `src/lib/commerce/types.ts` | Carriers, address verification, duties service — UNKNOWN | Destinations, policies, parcel data, HS codes — UNKNOWN | Yes (Node, DB, webhooks) | Keys server-side, personal data, verified webhooks | Phase 3              | SHIPPING_SYSTEM.md        |
| 2   | Campaign hero         | Wide cinematic editorial     | `components/home/hero.tsx`, slots in `content/media.ts`                    | Image pipeline                                           | Campaign photos (final stage)                           | No                       | —                                                  | Layout P1, image P5  | DESIGN_SYSTEM.md §D       |
| 3   | 360° viewer           | Real rotation, per colour    | Engine in `image-stage.tsx`; `turntable: null`                             | sharp, framer-motion; three (3D)                         | 24–72 frames per colour; GLB optional                   | No                       | —                                                  | Engine P1, assets P5 | PRODUCT_360_VIEWER.md     |
| 4   | HD pipeline           | Sharp, fast, zoomable images | `scripts/process-images.mjs`, `responsive-image.tsx`                       | sharp; storage/CDN — UNKNOWN                             | Master photos (P5)                                      | Build-time               | Strip metadata                                     | P1                   | IMAGE_PIPELINE.md         |
| 5   | Sakura touch          | Visible, tactile atmosphere  | `components/sakura/*` (no shake, no settling)                              | none new                                                 | Settle coordinates per final photo                      | No                       | Motion permission opt-in                           | Engine P1, coords P5 | SAKURA_TOUCH.md           |
| 6   | Light/dark themes     | Consistency everywhere       | Tokens in `globals.css`; hard-coded colours listed                         | —                                                        | —                                                       | No                       | —                                                  | P1                   | DESIGN_SYSTEM.md §A       |
| 7   | Brand icon            | Updated emblem set           | `scripts/generate-brand.mjs`, `public/brand`, `public/icons`               | —                                                        | **Source "sticker" artwork — UNKNOWN**                  | No                       | —                                                  | P1 (blocked)         | DESIGN_SYSTEM.md §B       |
| 8   | 15-language i18n, RTL | Global audience              | 5 locales, typed dictionaries, no RTL                                      | fonts (CJK/Arabic)                                       | Translations — UNKNOWN provider                         | Optional CMS             | Validate locale input                              | P1                   | INTERNATIONALIZATION.md   |
| 9   | Sakura price          | Signature price moment       | `components/product/price-tag.tsx` (text only)                             | —                                                        | —                                                       | No                       | —                                                  | P1                   | DESIGN_SYSTEM.md §C       |
| 10  | Photography last      | Accurate product imagery     | `kind` on every image                                                      | —                                                        | All final photography                                   | —                        | —                                                  | P5                   | IMPLEMENTATION_ROADMAP.md |

## Testing criteria (summary)

Each spec lists its own criteria. Global gates: type check, lint, format,
production build, static build, e2e of every route in every locale, light/dark
screenshot matrix, accessibility (keyboard, screen reader, contrast, reduced
motion), performance budgets (LCP, CLS = 0, sakura frame time).

## Owner decisions

Preliminary decisions of 2026-11-29 are recorded in **OWNER_DECISIONS.md**
(D1–D13). Additional documents created from them: BACKEND_ARCHITECTURE.md,
DATA_MODEL.md, ADMIN_PANEL.md, AUTHENTICITY_SYSTEM.md, CURRENCY_SYSTEM.md,
LEGAL_AND_COMPLIANCE.md.

## Still UNKNOWN (blocking the marked items)

| Item                                                             | Blocks                                           |
| ---------------------------------------------------------------- | ------------------------------------------------ |
| Production domain                                                | SEO URLs, email links, QR URLs on printed tags   |
| Seller legal entity and country                                  | payment provider choice, legal texts, VAT/duties |
| Payment provider(s) and charge currency                          | checkout                                         |
| Ship-from location, warehouse, carriers, destination list, rates | shipping quotes, international orders            |
| HS codes, origin, composition, packed weight/dimensions          | international orders (gate)                      |
| Size chart, sizes, stock                                         | adding to a real cart                            |
| Supabase region / data residency, backup plan                    | production database                              |
| Email provider                                                   | order emails, password recovery                  |
| Translation vendor / reviewers                                   | publishing non-English commercial texts          |
| Brand sticker source file                                        | brand icon update                                |
| Legal texts per market                                           | publishing legal pages, opening sales            |
| Admin users and roles                                            | admin go-live                                    |
| Web analytics provider                                           | analytics beyond sales data                      |
