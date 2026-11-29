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

## Decisions required from the owner (all UNKNOWN today)

| Area             | Decision                                                                                                         |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| Hosting & domain | Provider with Node runtime; production domain                                                                    |
| Data & accounts  | Database; authentication method; guest checkout                                                                  |
| Payments         | Provider; settlement currency; fixed vs converted EUR/USD prices                                                 |
| Shipping         | Ship-from location; carriers; destination list with status; DAP/DDP policy; returns policy                       |
| Customs          | HS codes, country of origin, materials                                                                           |
| Product data     | Sizes, stock, materials, care, weights and packed dimensions                                                     |
| Localisation     | Portuguese variant (PT/BR); Traditional Chinese region (TW/HK); translation provider; machine translation policy |
| Currencies       | List beyond BYN/EUR/USD per market                                                                               |
| Brand icon       | Source file of the "sticker-inspired" composition                                                                |
| Themes           | Keep always-graphite header/footer or follow light/dark                                                          |
| Legal            | Privacy, terms, cookies/consent per market                                                                       |
| Content          | CMS or code-based content                                                                                        |
| Admin            | Scope of the admin interface                                                                                     |
