"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import type { Product } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeMeta } from "@/i18n/config";
import { Emblem } from "@/components/brand/emblem";
import { useLocale } from "@/components/providers/locale-context";
import { PriceTag } from "./price-tag";

/**
 * Digital product information card — a compact, shareable summary of the
 * piece in the spirit of a hang tag. Only confirmed facts are listed.
 */
const noopSubscribe = () => () => {};

export function ProductInfoCard({
  product,
  copy,
  dict,
}: {
  product: Product;
  copy: Dictionary["products"]["items"][Product["slug"]];
  dict: Dictionary;
}) {
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const t = dict.products.productCard;
  const colour = dict.products.colours[product.slug === "elysium-black" ? "black" : "white"];
  const collar = `${dict.products.collar.raised} · ${dict.products.collar.folded}`;
  // Web Share exists only in some browsers; read it without a hydration mismatch.
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function",
    () => false,
  );

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside className="tone-wine relative overflow-hidden p-6 sm:p-8" aria-label={t.title}>
      <span aria-hidden className="absolute inset-3 border border-[color:var(--gold)]/30" />
      <div className="relative flex items-start justify-between gap-6">
        <div>
          <p className="type-eyebrow text-[0.625rem] text-muted-foreground">{t.title}</p>
          <p className="mt-3 font-display text-2xl">{copy.name}</p>
        </div>
        <Emblem variant="framed" className="w-10 shrink-0" />
      </div>
      <dl className="relative mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
        <dt className="type-caption text-muted-foreground">{dict.products.colour}</dt>
        <dd className="type-body text-right">{colour}</dd>
        <dt className="type-caption text-muted-foreground">{t.collar}</dt>
        <dd className="type-body text-right">{collar}</dd>
        {product.price && (
          <>
            <dt className="type-caption text-muted-foreground">{t.base}</dt>
            <dd className="type-body text-right tabular-nums">
              {new Intl.NumberFormat(localeMeta[locale].intl, {
                style: "currency",
                currency: product.price.currency,
                minimumFractionDigits: 2,
              }).format(product.price.amountMinor / 100)}
            </dd>
          </>
        )}
      </dl>
      <div className="relative mt-6 flex items-end justify-between gap-4 border-t border-border pt-4">
        <PriceTag
          price={product.price}
          tbaLabel={dict.products.priceTba}
          className="type-caption text-muted-foreground"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void copyLink()}
            className="type-eyebrow inline-flex items-center gap-2 text-[0.5625rem] text-foreground/85 hover:text-foreground"
            aria-live="polite"
          >
            {copied ? (
              <Check className="size-3.5" strokeWidth={1.25} aria-hidden />
            ) : (
              <Link2 className="size-3.5" strokeWidth={1.25} aria-hidden />
            )}
            {copied ? t.copied : t.copy}
          </button>
          {canShare && (
            <button
              type="button"
              onClick={() =>
                void navigator.share({ title: copy.name, url: window.location.href }).catch(() => undefined)
              }
              className="type-eyebrow inline-flex items-center gap-2 text-[0.5625rem] text-foreground/85 hover:text-foreground"
            >
              <Share2 className="size-3.5" strokeWidth={1.25} aria-hidden />
              {t.share}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
