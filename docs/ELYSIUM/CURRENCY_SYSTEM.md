# Currency System

Decisions D4, D9.

## Current state (verified)

- Registry `BYN` (base), `EUR`, `USD` with `minorUnits` — `src/lib/currency/config.ts`.
- Price `29740` minor BYN — `src/content/products.ts:97`.
- Browser fetches NBRB (`api.nbrb.by/exrates/rates/{CODE}?parammode=2`), falls
  back to `open.er-api.com`, caches 6 h, never shows a rate older than 72 h,
  shows BYN when unavailable — `src/lib/currency/rates.ts`,
  `components/providers/rates-store.ts`.
- `fromNbrb()` uses `Promise.all` over all target currencies: **one missing
  currency makes the whole NBRB result fail** and everything falls back to the
  second source (`rates.ts:45`).
- Converted prices are shown with "≈", rate date and source —
  `components/product/price-tag.tsx`.

## Target design

| Aspect              | Design                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Currencies          | BYN (base), EUR, USD, AZN, TRY, CNY, GBP, PLN, CHF, JPY; registry-driven, extensible                                                                                      |
| Minor units         | from ISO 4217 (`JPY` = 0); formatting via `Intl.NumberFormat` per locale                                                                                                  |
| Rates               | server job (daily + on demand) stores `fx_rates`; per-currency fallback (NBRB → second source) instead of all-or-nothing; each rate keeps its own date and source         |
| Source availability | whether NBRB publishes every listed currency: **UNKNOWN — verify against the live API** (blocked in the development sandbox)                                              |
| Display             | "≈ amount", plus date and source; never labelled as the price to pay                                                                                                      |
| Charge              | exact amount and currency computed server-side at checkout from the payment provider's supported currencies (UNKNOWN until D5); shown before payment; stored on the order |
| Rounding            | display: standard currency precision; charge: provider rules (UNKNOWN)                                                                                                    |
| Visitor default     | explicit choice → country suggestion (`src/lib/currency/geo.ts` mapping extended) → BYN                                                                                   |

## Testing

Per-currency fallback, stale-rate rejection, JPY zero decimals, formatting in
all 15 locales (incl. Arabic digits), charge ≠ display currency scenarios.

## Stage

Phase 2 (server rates); registry/formatting can start in Phase 1.
