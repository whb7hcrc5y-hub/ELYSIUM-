"use client";

import type { Product } from "@/content/products";
import { localeMeta } from "@/i18n/config";
import { formatMoney } from "@/lib/currency/money";
import { cn } from "@/lib/cn";
import { useCurrency } from "@/components/providers/currency-store";
import { useLocale } from "@/components/providers/locale-context";

/**
 * Price in the visitor's selected currency, from the product's own price list
 * (no FX conversion). Until a price exists for that currency, says so.
 */
export function PriceTag({
  prices,
  tbaLabel,
  className,
}: {
  prices: Product["prices"];
  tbaLabel: string;
  className?: string;
}) {
  const currency = useCurrency();
  const locale = useLocale();
  const amount = prices[currency];

  return (
    <p className={cn("tabular-nums", className)} aria-live="polite">
      {amount === undefined ? tbaLabel : formatMoney({ amountMinor: amount, currency }, localeMeta[locale].intl)}
    </p>
  );
}
