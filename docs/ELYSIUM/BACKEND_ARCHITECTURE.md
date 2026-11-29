# Backend Architecture

Implements decisions D1–D5, D11–D13 (OWNER_DECISIONS.md). **Specification
only — not implemented.** Today the only server code is `src/proxy.ts`
(CURRENT_ARCHITECTURE.md §2).

## 1. Deployment topology

```
                    ┌──────────────── Vercel (preferred) or any Node host ───────────────┐
Browser ── HTTPS ──►│ Next.js 16 app (Node runtime)                                       │
                    │  ├─ src/proxy.ts      locale, session refresh, admin gate            │
                    │  ├─ app/[locale]/…    storefront (Server Components)                 │
                    │  ├─ app/(admin)/admin  admin panel (separate root layout)            │
                    │  ├─ app/api/…          webhooks (payments, carriers), QR scan API     │
                    │  └─ src/server/…       domain services (server-only)                 │
                    └───────┬───────────────────────────┬────────────────────────────────┘
                            │                           │
                 Supabase: PostgreSQL, Auth,     External (all behind adapters, UNKNOWN):
                 Storage (images), RLS           payments, carriers, email, rates (NBRB…)
```

- **Two targets kept:** production (Node) and the **static demo** (Netlify,
  `npm run build:static`). A build flag (`ELYSIUM_TARGET=demo|production`)
  removes every commerce/account/admin surface from the demo so no
  non-working feature is visible (rule G).
- **Portability (D1):** standard Next.js features only (no provider-only
  APIs in domain code); `output: "standalone"` builds for Docker/other Node
  hosts; configuration exclusively via environment variables; Postgres is
  plain Postgres (Supabase is the managed host, not a dependency of the
  domain model — data access through a repository layer).
- **HTTPS:** enforced by the host; `Strict-Transport-Security` header added in
  `next.config.ts` `headers()` (exists, to be extended).
- **Domain:** `NEXT_PUBLIC_SITE_URL` (`src/config/site.ts`) per environment;
  custom international domain configured at the host. Fixes TECHNICAL_RISKS R1.

## 2. Server code layout (new)

```
src/server/
  db/            client, migrations (SQL), typed queries (repository layer)
  auth/          session helpers, role checks, MFA enforcement
  catalog/       products, variants, SKUs, stock, prices
  pricing/       base BYN price, rate snapshots, display conversion, charge quotes
  cart/          server cart (guest + customer), merge from device bag
  checkout/      order creation, readiness gates (customs data, legal, payment)
  payments/      PaymentProvider interface + adapters (none until approved)
  shipping/      destinations, zones, carriers (see SHIPPING_SYSTEM.md)
  authenticity/  serials, QR tokens, scan log (see AUTHENTICITY_SYSTEM.md)
  content/       pages, journal, home sections, translations (in-house CMS)
  notifications/ email templates + provider adapter (UNKNOWN provider)
  analytics/     sales aggregates from orders
```

All modules are `server-only`; client components call Server Actions or
route handlers that re-check auth and validate input (schema validation).

## 3. Authentication and sessions (D3, D13)

- **Supabase Auth** with email + password, email verification, password
  recovery, optional magic link (decision UNKNOWN).
- Sessions in **HTTP-only, Secure, SameSite=Lax cookies**, refreshed in
  `src/proxy.ts`; no tokens in localStorage.
- **Admins:** separate role check + **mandatory TOTP MFA** (Supabase Auth MFA,
  AAL2 required for every admin route and admin API); short admin session
  lifetime; re-authentication for destructive actions.
- **RBAC:** `roles` + `user_roles` tables (DATA_MODEL.md); enforced in server
  code **and** by Postgres Row-Level Security.

## 4. Guest checkout and account claiming (D3)

1. Guest provides email + addresses at checkout; order is created with
   `customer_id = null`, `guest_email`, and a random **order access token**.
2. Confirmation email contains a link with the token to view/track the order.
3. After the order, the customer is offered "Create an account to track this
   order"; on sign-up (verified email), all guest orders with that email are
   attached to the account.
4. Device wishlist/bag (`localStorage["elysium-wishlist"|"elysium-bag"]`
   today) are merged into the server records at sign-in.

## 5. Pricing and currencies (D4, D9)

- **Price authority on the server:** `prices` table, base currency BYN, minor
  units. The client never sends prices.
- **Display conversion:** daily **rate snapshots** stored server-side
  (`fx_rates`: currency, rate, scale, date, source) fetched by a scheduled job
  — replaces per-visitor browser calls (TECHNICAL_RISKS R4). Every displayed
  conversion shows date and source, and is labelled approximate.
- **Charge currency:** determined by the payment provider configuration
  (UNKNOWN until D5). The checkout shows the **exact charge amount and
  currency** before payment; display conversions are never used as the
  payment amount.
- Currency registry extended to: BYN, EUR, USD, AZN, TRY, CNY, GBP, PLN, CHF,
  JPY (JPY has 0 minor units). Details: CURRENCY_SYSTEM.md.

## 6. Payments (D5)

```ts
interface PaymentProvider {
  id: string;
  supports(country: string, currency: string): boolean;
  createPayment(order: OrderForPayment): Promise<{ redirectUrl?: string; clientSecret?: string; paymentId: string }>;
  handleWebhook(req: Request): Promise<PaymentEvent>; // signature verified
  refund(paymentId: string, amountMinor: number): Promise<RefundResult>;
}
```

- **No adapter is implemented until a provider is approved.** Until then the
  storefront shows no "Pay" button; checkout ends at "Ordering is not open
  yet" (or is hidden entirely — owner choice).
- Order status changes only from **verified webhooks**, never from the
  browser redirect.

## 7. Readiness gates (D5–D7, D12)

An order can be placed only if **all** gates pass; otherwise the UI explains
why (no dead buttons):

| Gate         | Condition                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| Payments     | ≥ 1 approved provider for the customer's country/currency                                                |
| Destination  | Country status `supported` (or `restricted` with an allowed path)                                        |
| Route data   | For cross-border routes: HS code, origin, composition, packed weight & dimensions present for every item |
| Size & stock | SKU has a confirmed size and stock > 0                                                                   |
| Legal        | Required legal documents for the market have status `approved`                                           |
| Incoterm     | DAP allowed, or DDP explicitly enabled for the route                                                     |

## 8. Security baseline

CSP with nonces (inline pre-paint scripts in `src/app/[locale]/layout.tsx`
need nonces), HSTS, secure cookies, input validation on every server entry
point, RLS on every table, secrets only in host env vars, webhook signature
verification, rate limiting (auth, checkout, QR scans), audit log for admin
actions, dependency scanning in CI, backups and point-in-time recovery
(Supabase plan — UNKNOWN).

## 9. Testing

Unit (domain services), integration (DB with migrations, RLS policies),
e2e (guest checkout up to the payment gate, account claim, admin with MFA),
security tests (RLS bypass attempts, IDOR on orders by token, CSRF on actions).

## 10. Open decisions

Supabase region/data residency, magic link yes/no, email provider, payment
provider(s), charge currency, demo vs production feature set, backup plan.
