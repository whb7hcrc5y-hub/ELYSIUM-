"use client";

import { Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import type { ImageId } from "@/content/images.generated";
import type { ProductSlug } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Money } from "@/lib/currency/money";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { BAG_MAX_QUANTITY, removeFromBag, setQuantity, useBag } from "@/components/providers/bag-store";
import { PriceTag } from "./price-tag";

export interface BagCatalogEntry {
  slug: ProductSlug;
  name: string;
  colour: string;
  href: string;
  image: ImageId;
  backdrop: string;
  price: Money | null;
}

/** The device bag: lines, quantities, totals in BYN (converted for display). */
export function BagView({
  catalog,
  dict,
  catalogHref,
}: {
  catalog: BagCatalogEntry[];
  dict: Dictionary;
  catalogHref: string;
}) {
  const t = dict.bag;
  const lines = useBag().flatMap((l) => {
    const entry = catalog.find((c) => c.slug === l.product);
    return entry ? [{ ...l, entry }] : [];
  });
  const subtotal = lines.reduce((sum, l) => sum + (l.entry.price?.amountMinor ?? 0) * l.quantity, 0);
  const allPriced = lines.every((l) => l.entry.price);

  if (lines.length === 0) {
    return (
      <div className="py-12">
        <p className="type-lead text-muted-foreground">{t.empty}</p>
        <Link href={catalogHref} className="type-eyebrow link-luxe mt-8">
          {dict.wishlist.browse}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <ul className="divide-y divide-border border-y border-border lg:col-span-8">
        {lines.map(({ product, quantity, entry }) => (
          <li key={product} className="grid grid-cols-[6rem_1fr] gap-5 py-6 sm:grid-cols-[7.5rem_1fr]">
            <Link
              href={entry.href}
              className="relative block overflow-hidden"
              style={{ background: entry.backdrop, aspectRatio: "4 / 5" }}
            >
              <ResponsiveImage id={entry.image} alt={entry.name} fill fit="contain" sizes="120px" />
            </Link>
            <div className="flex min-w-0 flex-col">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Link href={entry.href} className="font-display text-xl hover:text-accent-text">
                    {entry.name}
                  </Link>
                  <p className="type-caption mt-1 text-muted-foreground">{entry.colour}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromBag(product)}
                  aria-label={`${t.remove}: ${entry.name}`}
                  className="-mt-1 -mr-2 inline-flex size-9 items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" strokeWidth={1.25} aria-hidden />
                </button>
              </div>
              <div className="mt-auto flex items-end justify-between gap-4 pt-4">
                <div className="flex items-center gap-1 border border-border" role="group" aria-label={t.quantity}>
                  <button
                    type="button"
                    onClick={() => setQuantity(product, quantity - 1)}
                    aria-label={t.decrease}
                    className="inline-flex size-9 items-center justify-center hover:text-accent-text"
                  >
                    <Minus className="size-3.5" strokeWidth={1.25} aria-hidden />
                  </button>
                  <span className="type-body w-6 text-center tabular-nums" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(product, quantity + 1)}
                    disabled={quantity >= BAG_MAX_QUANTITY}
                    aria-label={t.increase}
                    className="inline-flex size-9 items-center justify-center hover:text-accent-text disabled:opacity-30"
                  >
                    <Plus className="size-3.5" strokeWidth={1.25} aria-hidden />
                  </button>
                </div>
                <PriceTag
                  price={entry.price && { ...entry.price, amountMinor: entry.price.amountMinor * quantity }}
                  tbaLabel={dict.products.priceTba}
                  className="type-body text-right"
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
            <span className="type-eyebrow text-muted-foreground">{t.subtotal}</span>
            <PriceTag
              price={allPriced ? { amountMinor: subtotal, currency: "BYN" } : null}
              tbaLabel={dict.products.priceTba}
              className="type-lead text-right"
            />
          </div>
          <p className="type-caption mt-4 text-muted-foreground">{t.note}</p>
        </div>
      </aside>
    </div>
  );
}
