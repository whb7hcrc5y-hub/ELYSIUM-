# Internationalization — Specification

## Current state (verified)

| Aspect                     | Implementation                                                                                          | Source                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Locales                    | `en` (default), `ru`, `fr`, `es`, `it`                                                                  | `src/i18n/config.ts:6-10`                                                        |
| Routing                    | URL prefix `/{locale}/…`, root segment `app/[locale]`                                                   | `src/app/[locale]/layout.tsx`                                                    |
| Detection                  | Proxy: cookie `elysium_locale` → `Accept-Language` → `en`; static build: same logic in `out/index.html` | `src/proxy.ts`, `src/i18n/negotiate.ts`, `scripts/build-static.mjs`              |
| Negotiation granularity    | **base language only** (`tag.split("-")[0]`)                                                            | `src/i18n/negotiate.ts:23`                                                       |
| Dictionaries               | One TS file per locale; `Dictionary = typeof en` makes missing keys a type error                        | `src/i18n/dictionaries/*.ts`, `get-dictionary.ts`                                |
| Long-form content          | Per-locale copy inside content files                                                                    | `src/content/journal.ts`                                                         |
| hreflang                   | `localizedAlternates()` + `x-default`                                                                   | `src/i18n/metadata.ts` (absolute URLs currently `localhost`, TECHNICAL_RISKS R1) |
| Dates / numbers / currency | `Intl` with `localeMeta[locale].intl`                                                                   | `price-tag.tsx`, `money.ts`, journal pages                                       |
| RTL                        | **Not supported** — no `dir` attribute anywhere                                                         | `grep dir=` in `src/` returns nothing relevant                                   |
| Fonts                      | Cormorant Garamond and Inter Tight with `latin`, `latin-ext`, `cyrillic`; Bodoni Moda `latin`           | `src/app/fonts.ts`                                                               |

## Owner decisions applied (D8)

- Primary language **English**; 15 languages mandatory.
- Portuguese launches as **pt-BR** (route `pt-br` or `pt` — see below);
  **pt-PT** must be addable as a separate locale.
- Traditional Chinese launches as **zh-TW**; **zh-HK** addable separately.
- Machine translation allowed **as a first draft only**; commercial, legal and
  marketing texts require human review (`translations.status`:
  machine → draft → reviewed).
- **RTL for Arabic** is mandatory.
- **All interface text** goes through the localisation system (no hard-coded
  UI strings; product/journal/legal content in the DB per locale).

## 1. Purpose

Serve the 15 priority languages without rewriting components, and allow more
languages by configuration.

## 2. User experience

Automatic first suggestion (browser language), manual selection everywhere it
is today (header, mobile sheet, footer, account), the choice remembered,
localized URLs and metadata, right-to-left layout for Arabic, native
formatting of dates, numbers and prices.

## 3. Technical architecture

### Locale registry (extension of `src/i18n/config.ts`)

| Language            | Proposed route code | BCP 47 / Intl                 | Script / direction | Font coverage today            |
| ------------------- | ------------------- | ----------------------------- | ------------------ | ------------------------------ |
| English             | `en`                | en-GB (current)               | Latin, LTR         | yes                            |
| Russian             | `ru`                | ru-RU                         | Cyrillic, LTR      | yes                            |
| Azerbaijani         | `az`                | az-Latn-AZ                    | Latin, LTR         | needs check (ə) — UNKNOWN      |
| Turkish             | `tr`                | tr-TR                         | Latin, LTR         | latin-ext, likely yes — verify |
| Simplified Chinese  | `zh-hans`           | zh-Hans-CN                    | Han, LTR           | **no**                         |
| French              | `fr`                | fr-FR                         | Latin, LTR         | yes                            |
| Spanish             | `es`                | es-ES                         | Latin, LTR         | yes                            |
| German              | `de`                | de-DE                         | Latin, LTR         | yes                            |
| Portuguese          | `pt`                | pt-PT or pt-BR — **UNKNOWN**  | Latin, LTR         | yes                            |
| Italian             | `it`                | it-IT                         | Latin, LTR         | yes                            |
| Arabic              | `ar`                | ar                            | Arabic, **RTL**    | **no**                         |
| Japanese            | `ja`                | ja-JP                         | Kana/Han, LTR      | **no**                         |
| Korean              | `ko`                | ko-KR                         | Hangul, LTR        | **no**                         |
| Traditional Chinese | `zh-hant`           | zh-Hant-TW / HK — **UNKNOWN** | Han, LTR           | **no**                         |
| Polish              | `pl`                | pl-PL                         | Latin, LTR         | latin-ext, yes                 |

Registry entry gains `dir: "ltr" | "rtl"`, `script`, `fontStack`.

### Required changes (when implementation is approved)

1. **Negotiation:** match full tags with script/region
   (`zh-Hans`/`zh-CN`/`zh-SG` → `zh-cn`; `zh-Hant`/`zh-TW` → `zh-tw`;
   `zh-HK` → `zh-tw` until `zh-hk` exists; `pt-BR`/`pt` → `pt-br`, `pt-PT` →
   `pt-br` until `pt-pt` exists);
   keep base-language fallback. File: `src/i18n/negotiate.ts`.
2. **Dictionaries:** keep TS-typed files or move to JSON with a generated type;
   split by namespace (common, product, checkout, journal) and load only what a
   route needs. Missing keys must fail the build, not fall back silently.
3. **RTL:** `dir` on `<html>` from the registry; replace physical utilities
   (`left/right`, `ml/mr`, `pl/pr`, `text-left/right`) with logical ones
   (`start/end`, `ms/me`, `ps/pe`, `text-start/end`); mirror directional icons
   (arrows) only; review the sakura branch, hero composition and viewer
   controls for mirrored layouts.
4. **Fonts:** per-script stacks — e.g. Noto Naskh/Kufi Arabic, Noto Sans/Serif
   SC/TC/JP/KR (choice UNKNOWN, needs design approval). Load per locale only.
   The Bodoni Moda wordmark stays Latin in all locales.
5. **Formatting:** keep `Intl`; add plural rules (`Intl.PluralRules`) for counts
   (e.g. bag count, reading time) — currently strings use a single form.
6. **Metadata/SEO:** hreflang per locale incl. script subtags, `x-default`,
   sitemap per locale (not present today), correct absolute domain (R1).
7. **Content:** journal, product copy and legal texts per locale in the DB
   with review status; machine translation as draft only (D8).
8. **Currency:** BYN, EUR, USD, AZN, TRY, CNY, GBP, PLN, CHF, JPY — see
   CURRENCY_SYSTEM.md.
9. **Translation storage:** UI strings move to the `translations` table
   (admin-editable, review workflow); a build/export step generates the typed
   key list so missing keys still fail type checks; runtime falls back to
   English only for keys not yet reviewed — never to an empty string.

## 4. Dependencies

No library is strictly required (current custom system works). An ICU message
format library may be considered for plurals/gender (decision pending).
Translation vendor and reviewers: **UNKNOWN**; process decided (machine draft → human review).

## 5. Required assets

Professional translations for 10 new languages (UNKNOWN who provides),
CJK/Arabic fonts with licences, localized legal texts.

## 6. Backend requirements

None for static UI strings. A CMS (if chosen) must store per-locale content.

## 7. Security considerations

Never interpolate translations as HTML; locale from URL validated against the
registry (already done: `isLocale`); cookie values validated (already done in
`src/proxy.ts`).

## 8. Testing criteria

Type/coverage check: every locale has every key; snapshot of each route per
locale; RTL visual tests for Arabic; detection tests for script variants;
hreflang validation; formatting tests (dates, numbers, prices) per locale.

## 9. Implementation stage

Phase 1 (before photography) per the owner's constraint; RTL and CJK fonts are
the largest work items.
