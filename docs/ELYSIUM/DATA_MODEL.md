# Data Model (PostgreSQL / Supabase)

Proposed schema for review. Maps today's TypeScript data
(`src/content/products.ts`, `src/lib/commerce/types.ts`) to tables.
Nullable columns marked **UNKNOWN-capable** store "not yet confirmed"; the
admin shows them as UNKNOWN and readiness gates treat them as missing (D7).

## Catalogue

| Table                  | Key columns                                                                                                                                                                                                                | Notes                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `products`             | `id`, `slug`, `status` (draft/published/archived), `created_at`                                                                                                                                                            | One garment model, e.g. "ELYSIUM fitted zip jacket"         |
| `product_translations` | `product_id`, `locale`, `name`, `line`, `description`, `review_status` (machine/draft/reviewed)                                                                                                                            | Replaces product copy in `src/i18n/dictionaries/*.ts`       |
| `colourways`           | `id`, `product_id`, `slug` (`elysium-black`, `elysium-white`), `swatch` (exterior/lining/embroidery), `backdrop`, `sort`                                                                                                   | Today each colourway is a separate product in `products.ts` |
| `skus`                 | `id`, `colourway_id`, `size_code` **UNKNOWN-capable**, `barcode` UNKNOWN-capable, `active`                                                                                                                                 | No size invented; a SKU without a size cannot be sold       |
| `stock`                | `sku_id`, `location_id`, `on_hand`, `reserved`                                                                                                                                                                             | Location = warehouse (UNKNOWN)                              |
| `size_charts`          | `id`, `product_id`, `measurements` (JSON per size), `unit`                                                                                                                                                                 | UNKNOWN until supplied                                      |
| `prices`               | `colourway_id`, `currency` (base `BYN`), `amount_minor`, `valid_from`                                                                                                                                                      | Seed: 29740 BYN for both colourways (D4)                    |
| `customs_data`         | `product_id` / `colourway_id`, `hs_code`, `country_of_origin`, `composition` (JSON fibre %), `customs_description`                                                                                                         | All **UNKNOWN-capable**                                     |
| `packaging`            | `sku_id`, `packed_weight_g`, `length_mm`, `width_mm`, `height_mm`                                                                                                                                                          | All **UNKNOWN-capable**                                     |
| `media`                | `id`, `colourway_id`, `role` (front, collar_folded, back, side, detail_*, campaign, turntable_frame), `kind` (photograph/studio_render/concept_render), `storage_path`, `width`, `height`, `focal_point`, `alt` per locale | Mirrors `ProductImage.kind` today                           |
| `hotspots`             | `media_id`, `kind` (embroidery/zipper/lining), `x`, `y`, `zoom`                                                                                                                                                            | From `products.ts` today                                    |
| `turntables`           | `colourway_id`, `frames_per_row`, `rows`, `frame_paths[]`                                                                                                                                                                  | Dormant engine in `image-stage.tsx`                         |

## Customers and commerce

| Table                  | Key columns                                                                                                                                                                                      | Notes                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| `customers`            | `id` (= auth user id), `email`, `name`, `locale`, `currency`, `marketing_consent`                                                                                                                | Supabase Auth user + profile                       |
| `addresses`            | `id`, `customer_id`, `country`, fields per country schema (JSON), `is_default_shipping/billing`                                                                                                  | International address formats (SHIPPING_SYSTEM.md) |
| `wishlist_items`       | `customer_id`, `colourway_id`                                                                                                                                                                    | Merged from device store at sign-in                |
| `carts` / `cart_lines` | `id`, `customer_id` null for guest, `guest_token`; lines: `sku_id`, `quantity`                                                                                                                   | Device bag merged at sign-in                       |
| `orders`               | `id`, `number`, `customer_id` null, `guest_email`, `access_token_hash`, `status`, `locale`, `base_total_minor` (BYN), `charge_currency`, `charge_total_minor`, `incoterm` (DAP/DDP), `placed_at` | Charge vs display currency stored separately (D9)  |
| `order_lines`          | `order_id`, `sku_id`, `quantity`, `unit_price_minor`, `currency`, snapshot of name/colour/size                                                                                                   | Immutable snapshot                                 |
| `payments`             | `order_id`, `provider`, `provider_payment_id`, `status`, `amount_minor`, `currency`, `events`                                                                                                    | Status only from verified webhooks                 |
| `refunds`              | `payment_id`, `amount_minor`, `reason`, `status`                                                                                                                                                 |                                                    |
| `fx_rates`             | `currency`, `rate_per_byn`, `scale`, `rate_date`, `source`, `fetched_at`                                                                                                                         | Server snapshots (CURRENCY_SYSTEM.md)              |

## Shipping (all configurable in admin, D6)

| Table                               | Key columns                                                                                                           |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `ship_from_locations`               | `id`, `name`, `address`, `country` (UNKNOWN until set)                                                                |
| `destinations`                      | `country`, `status` (supported/restricted/unavailable), `reasons`, `incoterms_allowed`, `ddp_enabled` (default false) |
| `shipping_zones` / `zone_countries` | `zone_id`, `country`                                                                                                  |
| `carriers`                          | `id`, `name`, `adapter`, `enabled`, `credentials_ref` (secret store, not DB plaintext)                                |
| `shipping_services`                 | `carrier_id`, `code`, `name`, `zones`, `rate_source` (api/manual_table)                                               |
| `manual_rates`                      | `service_id`, `zone_id`, `weight_from_g`, `weight_to_g`, `price_minor`, `currency` — only if the owner enters them    |
| `shipments`                         | `order_id`, `carrier_id`, `service`, `tracking_number`, `label_path`, `customs_docs_path`, `status`                   |
| `tracking_events`                   | `shipment_id`, `at`, `status`, `location`, `raw`                                                                      |
| `returns`                           | `order_id`, `status`, `reason`, `label_path`, `received_at`                                                           |

## Authenticity (D13) — see AUTHENTICITY_SYSTEM.md

| Table           | Key columns                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `garment_units` | `id`, `serial` (unique, non-sequential), `sku_id`, `qr_token_hash`, `status` (created/assigned/sold/void), `order_line_id` null      |
| `scan_events`   | `unit_id` null (unknown code), `scanned_at`, `result` (valid/unknown/void/duplicate_alert), `country` (coarse), `ua_hash`, `ip_hash` |

## Content, localisation, administration

| Table                                       | Key columns                                                                                                                                            |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `translations`                              | `namespace`, `key`, `locale`, `value`, `status` (machine/draft/reviewed), `reviewed_by`, `updated_at`                                                  |
| `pages` / `page_translations`               | legal and editorial pages; `kind` (privacy, terms, cookies, shipping, returns, customs, …), `status` (draft/legal_review/approved/published), `market` |
| `journal_articles` / `journal_translations` | mirrors `src/content/journal.ts`                                                                                                                       |
| `home_sections`                             | ordered blocks with per-locale content and media                                                                                                       |
| `consents`                                  | `subject` (customer id or anonymous id), `categories`, `policy_version`, `given_at`                                                                    |
| `roles`, `user_roles`                       | owner, admin, catalog_manager, order_manager, content_editor, translator, support_readonly                                                             |
| `audit_log`                                 | `actor`, `action`, `entity`, `entity_id`, `diff`, `at`, `ip_hash`                                                                                      |

## Policies

- **RLS on every table**: customers read/write only their own rows; guest
  order read only via access-token RPC; admin tables only for roles with AAL2.
- Migrations as versioned SQL in `src/server/db/migrations/`.
- Personal data retention periods: UNKNOWN (legal).
