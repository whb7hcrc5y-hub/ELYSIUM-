# Shipping System — Specification

Status: **specification only — nothing is implemented.** Verified against the
repository: no shipping, address, carrier or order code exists
(`src/` has no such modules; `src/lib/commerce/types.ts` defines `Shipment`
and `TrackingEvent` types only). Existing reusable pieces are listed in §3.

> Rule: no carrier, rate, delivery time, customs fee or country list is
> assumed here. Every such value comes from the owner or from a carrier API.

## Owner decisions applied (D6, D7 — OWNER_DECISIONS.md)

- International scope, multiple carriers, tracking, statuses, international
  returns — architecture not limited to one country.
- **DAP is the default incoterm.** DDP is enabled per route only after the
  owner confirms duties can be calculated and paid (`destinations.ddp_enabled`,
  default `false`).
- Ship-from country, warehouse, carriers, destination list and rates are
  **configured in the admin panel** (DATA_MODEL.md: `ship_from_locations`,
  `destinations`, `carriers`, `shipping_services`, `manual_rates`) — never in
  code. All currently UNKNOWN.
- **International orders are blocked** when the route's mandatory data
  (HS code, origin, composition, packed weight/dimensions) is missing for any
  item (readiness gate, BACKEND_ARCHITECTURE.md §7).

## 1. Purpose

Ship ELYSIUM orders internationally with honest coverage: every destination
is explicitly **supported**, **restricted** or **unavailable**; prices and
delivery estimates come from real carrier data.

## 2. User experience

1. Country/region selector (defaults to the geo suggestion, always editable).
2. Destination status shown before checkout:
   - _supported_ → address form, services, price, estimate;
   - _restricted_ → reason (e.g. "selected items cannot be shipped", "DDP not
     available") and what is still possible;
   - _unavailable_ → clear message, no checkout, optional "notify me".
3. Address form adapted per country (field order, required fields, postal code
   format, states/provinces), with validation and suggestions.
4. Service choice (e.g. standard / express) with carrier-provided price and
   estimated delivery window, incoterm (DAP / DDP) and duties notice.
5. Order page: tracking timeline, notifications (email; push later).
6. Returns: request in account, label/instructions per country, status.

## 3. Technical architecture

### Reused from the codebase

| Need                           | Existing piece                                                                                                    |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Country detection              | `src/lib/currency/geo.ts` (`x-vercel-ip-country`, `cf-ipcountry`, `cloudfront-viewer-country`) and `src/proxy.ts` |
| Money in minor units, base BYN | `src/lib/currency/money.ts`, `src/lib/currency/config.ts`                                                         |
| Order / shipment types         | `src/lib/commerce/types.ts` (`Order`, `Shipment`, `TrackingEvent`) — to be extended                               |
| Locale-aware formatting        | `Intl` usage in `components/product/price-tag.tsx`                                                                |

### New modules (server-side; require Node hosting — see TECHNICAL_RISKS R2)

```
src/server/shipping/
  destinations.ts        country registry: status (supported|restricted|unavailable), reasons, incoterms
  zones.ts               zone ↔ country mapping (owner-defined)
  address/
    schema.ts            per-country address schema (fields, order, required, postal regex)
    validate.ts          format validation + optional provider verification
  carriers/
    types.ts             CarrierAdapter interface
    <carrier>.ts         one adapter per carrier (UNKNOWN which)
  quote.ts               rate request: destination, parcels (weight, dimensions), services
  customs.ts             commercial invoice data: HS code, origin, value, description
  tracking.ts            webhook/polling → TrackingEvent[]
  returns.ts             return authorisation, labels, status
```

```ts
interface CarrierAdapter {
  id: string;
  quote(req: QuoteRequest): Promise<ServiceQuote[]>; // real rates + ETA from the carrier
  createShipment(req: ShipmentRequest): Promise<Label>; // label + customs docs
  track(trackingNumber: string): Promise<TrackingEvent[]>;
  createReturn?(req: ReturnRequest): Promise<Label>;
}
type DestinationStatus =
  | { status: "supported"; zones: string[]; incoterms: ("DAP" | "DDP")[] }
  | { status: "restricted"; reasons: string[]; incoterms: ("DAP" | "DDP")[] }
  | { status: "unavailable"; reason: string };
```

- Quotes are computed server-side only; the client never sends prices.
- If a carrier API fails, the UI shows "rates temporarily unavailable" — never
  a guessed price.
- Product shipping data (weight, packed dimensions, HS code, origin) is added
  to the product record (`src/content/products.ts` today, DB later).

## 4. Dependencies

Carrier accounts and APIs (UNKNOWN), optional address-verification provider
(UNKNOWN), optional duties/taxes calculation service for DDP (UNKNOWN),
transactional email provider (UNKNOWN), database for orders (UNKNOWN).

## 5. Required assets / data from the owner

| Item                                                 | Status                            |
| ---------------------------------------------------- | --------------------------------- |
| Ship-from address(es), warehouse                     | UNKNOWN                           |
| Carriers and contracts                               | UNKNOWN                           |
| Destination list with status per country             | UNKNOWN                           |
| DAP / DDP policy per country                         | UNKNOWN                           |
| Packed weight and dimensions per product             | UNKNOWN                           |
| HS codes, country of origin, materials (for customs) | UNKNOWN (materials not confirmed) |
| Returns policy (window, who pays, conditions)        | UNKNOWN                           |
| Legal texts (shipping, returns)                      | UNKNOWN                           |

## 6. Backend requirements

Node runtime, database (orders, shipments, returns, destinations), secure
storage of carrier credentials, webhook endpoints for tracking, background
jobs (label creation, tracking refresh, notifications).

## 7. Security considerations

Carrier keys only on the server; webhooks verified (signatures);
address data is personal data (storage, retention and consent — legal
basis UNKNOWN per market); rate-limit address validation and quote endpoints;
never trust client-sent totals.

## 8. Testing criteria

- Each country resolves to exactly one status; unavailable countries cannot
  reach checkout.
- Address schemas validated with per-country fixtures.
- Carrier adapters tested against sandbox APIs; quotes shown only from API data.
- Failure paths: carrier down → no price shown, order not possible.
- Tracking webhooks idempotent; notifications sent once per status.
- Customs documents contain all mandatory fields for a test destination set.

## 9. Implementation stage

Phase 3 (Commerce), after backend foundation (Phase 2). See
IMPLEMENTATION_ROADMAP.md.
