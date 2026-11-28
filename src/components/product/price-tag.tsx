"use client";

import type { Money } from "@/lib/currency/money";
import { baseCurrency } from "@/lib/currency/config";
import { convertFromBase } from "@/lib/currency/rates";
import { localeMeta } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { useCurrency } from "@/components/providers/currency-store";
import { useLocale } from "@/components/providers/locale-context";
import { useRates } from "@/components/providers/rates-store";

function format(amount: number, currency: string, intl: string) {
  return new Intl.NumberFormat(intl, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Price from the approved BYN base price. In EUR / USD it is converted at the
 * current rate and marked "≈"; when no rate is available the BYN price is
 * shown instead — never an invented figure.
 */
export function PriceTag({
  price,
  tbaLabel,
  className,
  noteLabels,
}: {
  price: Money | null;
  tbaLabel: string;
  className?: string;
  /** When given, a second line explains the conversion. */
  noteLabels?: { converted: string; unavailable: string; sourceOfficial: string; sourceMarket: string };
}) {
  const currency = useCurrency();
  const locale = useLocale();
  const intl = localeMeta[locale].intl;
  const needsRate = !!price && currency !== baseCurrency;
  const { rates, status } = useRates(needsRate);

  if (!price) return <p className={cn("tabular-nums", className)}>{tbaLabel}</p>;

  const base = format(price.amountMinor / 100, baseCurrency, intl);
  const converted = needsRate ? convertFromBase(price.amountMinor, currency, rates) : null;
  const dateLabel = rates?.date
    ? new Intl.DateTimeFormat(intl, { day: "2-digit", month: "2-digit", year: "numeric" }).format(
        new Date(`${rates.date}T12:00:00Z`),
      )
    : "";

  return (
    <div className={className} aria-live="polite">
      <p className="tabular-nums">{converted ? <>≈ {format(converted.amount, currency, intl)}</> : base}</p>
      {noteLabels && needsRate && status !== "loading" && status !== "idle" && (
        <p className="type-caption mt-1.5 text-subtle-foreground">
          {converted
            ? noteLabels.converted
                .replace("{base}", base)
                .replace("{date}", dateLabel)
                .replace("{source}", rates?.source === "nbrb" ? noteLabels.sourceOfficial : noteLabels.sourceMarket)
            : noteLabels.unavailable.replace("{base}", base)}
        </p>
      )}
    </div>
  );
}
