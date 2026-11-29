# Admin Panel

Decision D13. **Specification only.** No admin code exists today
(CURRENT_ARCHITECTURE.md: no auth, no API routes).

## 1. Purpose

Run ELYSIUM without code changes: catalogue, media, prices, stock, authenticity,
orders, customers, shipping configuration, translations, content, analytics.

## 2. Access and security

- Route group `app/(admin)/admin/...` with its **own root layout** (outside
  `[locale]`; admin UI language selectable, default English).
- Gate in `src/proxy.ts` (session present) **and** in every server action /
  route handler (role + AAL2). Never rely on the proxy alone.
- **Mandatory TOTP 2FA** for every admin account; recovery codes; forced
  re-auth for destructive actions (refunds, voiding serials, deleting
  products).
- Roles (proposal for approval): `owner`, `admin`, `catalog_manager`,
  `order_manager`, `content_editor`, `translator`, `support_readonly`.
- Every write recorded in `audit_log`.
- `noindex`, no public links, rate-limited login.
- Admin UI follows the same design tokens and both themes (D11).

## 3. Modules

| Module              | Functions                                                                                                                                       | Roles                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Products            | create/edit products, colourways, status, translations (with review status)                                                                     | catalog_manager                 |
| Media               | upload originals → pipeline variants, set `kind`, roles (front/collar/back…), hotspots, turntable frames, galleries                             | catalog_manager, content_editor |
| Prices              | BYN base prices, history; preview of display conversions with rate date/source                                                                  | admin                           |
| Sizes & stock       | size charts, SKUs, stock per location; UNKNOWN shown explicitly                                                                                 | catalog_manager                 |
| Customs & packaging | HS code, origin, composition, packed weight/dimensions; completeness indicator per route                                                        | catalog_manager                 |
| Authenticity        | generate serials + QR codes (batch, printable labels for `public/brand/product-tag.svg`), assign to units/orders, void, scan history and alerts | admin                           |
| Orders              | list, detail, status, shipments, refunds (after payment provider exists), returns                                                               | order_manager                   |
| Customers           | profiles, orders, addresses, consents; GDPR-style export/delete (legal basis UNKNOWN)                                                           | support_readonly (read), admin  |
| Shipping            | ship-from locations, destinations (supported/restricted/unavailable), zones, carriers, services, rate sources, DDP enablement per route         | admin                           |
| Translations        | keys per namespace, machine draft → human review → published; coverage per locale                                                               | translator                      |
| Content             | home sections, campaign hero crops, Journal articles, legal pages (with legal-review status)                                                    | content_editor                  |
| Analytics           | sales by period, product, colourway, country, currency; conversion funnel if web analytics consented                                            | owner, admin                    |

## 4. Build vs buy

In-house admin on the same Next.js app + Supabase (recommended: one data
model, one auth system, no extra licence). Alternative: headless CMS for
content only — decision UNKNOWN; the schema in DATA_MODEL.md works either way.

## 5. Testing

Role matrix tests (each role × each module), MFA enforcement, audit entries,
upload pipeline, translation workflow states, readiness indicators.

## 6. Stage

Phase 3 core (products, media, prices, stock, customs, translations, content);
orders/shipping/analytics with Phase 4–5 (ROADMAP).
