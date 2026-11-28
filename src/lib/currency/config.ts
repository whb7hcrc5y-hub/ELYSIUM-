/**
 * Currency registry. BYN is the base currency: approved retail prices are
 * stored in BYN (integer minor units) and shown in EUR / USD by converting at
 * the current official rate (see ./rates.ts). Without a rate, BYN is shown.
 *
 * To add a currency: append it here, map countries to it in
 * `countryCurrency`, and make sure the rate sources in ./rates.ts provide it.
 */
export const currencies = {
  BYN: { code: "BYN", minorUnits: 2, label: "Belarusian Ruble" },
  EUR: { code: "EUR", minorUnits: 2, label: "Euro" },
  USD: { code: "USD", minorUnits: 2, label: "US Dollar" },
} as const;

/** Currency in which prices are approved and stored. */
export const baseCurrency = "BYN" as const;

export type CurrencyCode = keyof typeof currencies;

export const currencyCodes = Object.keys(currencies) as CurrencyCode[];

export const defaultCurrency: CurrencyCode = "BYN";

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
