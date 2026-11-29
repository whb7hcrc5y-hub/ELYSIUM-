# Global Expansion & Digital Experience — Overview

This document indexes the new direction and states the governing rules. The
detailed specifications are:

| Area                                                | Document                  |
| --------------------------------------------------- | ------------------------- |
| Worldwide shipping                                  | SHIPPING_SYSTEM.md        |
| 15-language localisation, RTL                       | INTERNATIONALIZATION.md   |
| 360° viewer, optional 3D                            | PRODUCT_360_VIEWER.md     |
| HD image delivery                                   | IMAGE_PIPELINE.md         |
| Sakura touch interaction                            | SAKURA_TOUCH.md           |
| Themes, brand icon, price design, campaign hero     | DESIGN_SYSTEM.md          |
| Owner decisions (2026-11-29)                        | OWNER_DECISIONS.md        |
| Backend, auth, guest checkout, payments abstraction | BACKEND_ARCHITECTURE.md   |
| Database schema                                     | DATA_MODEL.md             |
| Admin panel                                         | ADMIN_PANEL.md            |
| Authenticity serials and QR                         | AUTHENTICITY_SYSTEM.md    |
| Currencies                                          | CURRENCY_SYSTEM.md        |
| Legal pages and consent                             | LEGAL_AND_COMPLIANCE.md   |
| Sequencing                                          | IMPLEMENTATION_ROADMAP.md |
| Everything in one place                             | MASTER_SPECIFICATION.md   |

## Governing rules

1. **Documentation first.** No implementation before owner approval.
2. **Photography is the final stage.** Functionality, layouts, localisation,
   viewer, pipeline, sakura, themes and shipping architecture are completed
   before photography; placeholders are never presented as product imagery
   (enforced today by `kind` on every image in `src/content/products.ts`).
3. **No invented facts.** Carriers, rates, delivery times, duties, country
   coverage, legal texts, materials, sizes and stock come from the owner or a
   real API; unknowns are marked UNKNOWN.
4. **Extend, don't rewrite.** Each spec names the existing file it extends.

## Baseline (verified, see CURRENT_ARCHITECTURE.md)

Next.js 16 App Router, 5 locales, BYN base price with display conversion,
device-local wishlist/bag/preferences, no backend except `src/proxy.ts`,
static export option, PWA, sakura canvas system, dormant 360°/3D viewer.

## Cross-cutting prerequisites

- Node hosting + database + authentication before shipping/checkout
  (TECHNICAL_RISKS R2, R3).
- Production domain for SEO/hreflang (R1).
- Test suite and CI before large refactors (R5).
