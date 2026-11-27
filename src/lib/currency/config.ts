/**
 * Currency registry. Prices will be stored per currency in integer minor units
 * (price lists), not converted on the fly — the standard approach for luxury
 * retail where each market has curated, rounded prices.
 *
 * To add a currency: append it to `currencies` and (optionally) map countries
 * to it in `countryCurrency`.
 */
export const currencies = {
  EUR: { code: "EUR", minorUnits: 2, label: "Euro" },
  USD: { code: "USD", minorUnits: 2, label: "US Dollar" },
  BYN: { code: "BYN", minorUnits: 2, label: "Belarusian Ruble" },
} as const;

export type CurrencyCode = keyof typeof currencies;

export const currencyCodes = Object.keys(currencies) as CurrencyCode[];

export const defaultCurrency: CurrencyCode = "EUR";

export function isCurrency(value: string | undefined | null): value is CurrencyCode {
  return !!value && Object.hasOwn(currencies, value);
}

const EUROZONE = [
  "AT",
  "BE",
  "HR",
  "CY",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PT",
  "SK",
  "SI",
  "ES",
  "MC",
  "SM",
  "VA",
  "AD",
  "ME",
  "XK",
] as const;

/** ISO 3166-1 alpha-2 -> suggested currency. Unlisted countries fall back to USD. */
export const countryCurrency: Readonly<Record<string, CurrencyCode>> = {
  ...Object.fromEntries(EUROZONE.map((c) => [c, "EUR" as const])),
  BY: "BYN",
  US: "USD",
};

export const internationalFallbackCurrency: CurrencyCode = "USD";

export function suggestCurrencyForCountry(country: string | null | undefined): CurrencyCode | null {
  if (!country) return null;
  const code = country.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  return countryCurrency[code] ?? internationalFallbackCurrency;
}
