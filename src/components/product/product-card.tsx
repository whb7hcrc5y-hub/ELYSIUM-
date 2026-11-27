import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Product } from "@/content/products";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizePath } from "@/i18n/paths";
import { cn } from "@/lib/cn";
import { PriceTag } from "./price-tag";

/** Editorial product card; its image morphs into the product page viewer. */
export function ProductCard({
  product,
  dict,
  locale,
  index,
  className,
  priority,
}: {
  product: Product;
  dict: Dictionary;
  locale: Locale;
  index: number;
  className?: string;
  priority?: boolean;
}) {
  const copy = dict.products.items[product.slug];
  const front = product.views.front;

  return (
    <Link href={localizePath(locale, `/catalog/${product.slug}`)} className={cn("group block", className)}>
      <div className="relative overflow-hidden bg-[#1a1516]">
        {front && (
          <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
            <div className="relative" style={{ aspectRatio: "4 / 5" }}>
              <Image
                src={front.src}
                alt={copy.name}
                fill
                priority={priority}
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-contain transition-transform duration-[1600ms] ease-[var(--ease-luxe)] group-hover:scale-[1.035]"
              />
            </div>
          </ViewTransition>
        )}
        {/* Soft light that follows the hover, like a lamp passing over cloth */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_20%,rgb(255_255_255/0.08),transparent)] opacity-0 transition-opacity duration-1000 group-hover:opacity-100"
        />
        {front?.kind === "concept-render" && (
          <span className="type-eyebrow absolute top-4 left-4 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[0.5625rem] text-white/70 backdrop-blur-md">
            {dict.viewer.concept}
          </span>
        )}
        <span aria-hidden className="absolute right-4 bottom-4 flex gap-1.5">
          {(["exterior", "lining", "embroidery"] as const).map((k) => (
            <span
              key={k}
              className="size-3 rounded-full ring-1 ring-white/30"
              style={{ background: product.swatch[k] }}
            />
          ))}
        </span>
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-6">
        <span className="type-eyebrow text-accent-text tabular-nums">{String(index + 1).padStart(2, "0")}</span>
        <span className="type-eyebrow text-muted-foreground">{copy.line}</span>
      </div>
      <h3 className="type-display-m mt-3">{copy.name}</h3>
      <PriceTag
        prices={product.prices}
        tbaLabel={dict.products.priceTba}
        className="type-body mt-2 text-muted-foreground"
      />
      <span className="type-eyebrow link-luxe mt-6">
        {dict.products.discover}
        <ArrowUpRight
          className="size-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          strokeWidth={1.25}
          aria-hidden
        />
      </span>
    </Link>
  );
}
