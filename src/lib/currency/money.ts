import { currencies, type CurrencyCode } from "./config";

/** Monetary amount in integer minor units (e.g. cents) — never floats. */
export interface Money {
  amountMinor: number;
  currency: CurrencyCode;
}

export function formatMoney(money: Money, intlLocale: string): string {
  const { minorUnits } = currencies[money.currency];
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: money.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: minorUnits,
  }).format(money.amountMinor / 10 ** minorUnits);
}

/** Localised currency symbol, e.g. "€", "$", "Br". */
export function currencySymbol(currency: CurrencyCode, intlLocale: string): string {
  const part = new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  })
    .formatToParts(0)
    .find((p) => p.type === "currency");
  return part?.value ?? currency;
}
