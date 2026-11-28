import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Product } from "@/content/products";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizePath } from "@/i18n/paths";
import { cn } from "@/lib/cn";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { provenanceLabel } from "./provenance";
import { PriceTag } from "./price-tag";
import { QuickView } from "./quick-view";
import { WishlistButton } from "./wishlist-button";

/**
 * Editorial product card. Hover reveals the second angle; quick view and
 * wishlist sit outside the link (no nested interactive elements). The image
 * morphs into the product page viewer on navigation.
 */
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
  const hover = product.hoverView ? product.views[product.hoverView] : undefined;
  const href = localizePath(locale, `/catalog/${product.slug}`);
  const badge = front && provenanceLabel(front.kind, dict.viewer);

  return (
    <article className={cn("group relative", className)}>
      <div className="relative overflow-hidden" style={{ background: product.backdrop }}>
        <Link href={href} className="block" aria-label={copy.name} tabIndex={-1} data-cursor="view">
          {front && (
            <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
              <div className="relative" style={{ aspectRatio: "4 / 5" }}>
                <ResponsiveImage
                  id={front.image}
                  alt={copy.name}
                  fill
                  fit="contain"
                  priority={priority}
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  className="transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-luxe)] group-hover:scale-[1.02]"
                  imgClassName={hover ? "transition-opacity duration-[900ms] group-hover:opacity-0" : undefined}
                />
                {hover && (
                  <ResponsiveImage
                    id={hover.image}
                    alt=""
                    fill
                    fit="contain"
                    sizes="(min-width: 1024px) 40vw, 90vw"
                    className="opacity-0 transition-opacity duration-[900ms] ease-[var(--ease-luxe)] group-hover:opacity-100"
                  />
                )}
              </div>
            </ViewTransition>
          )}
        </Link>
        {badge && (
          <span className="type-eyebrow pointer-events-none absolute top-4 left-4 rounded-full bg-black/45 px-3 py-1.5 text-[0.5625rem] text-white/75 backdrop-blur-md">
            {badge}
          </span>
        )}
        <WishlistButton slug={product.slug} labels={dict.products} className="absolute top-3 right-3" />
        <QuickView
          product={product}
          copy={copy}
          labels={dict.products}
          viewer={dict.viewer}
          href={href}
          className="absolute bottom-4 left-4 opacity-100 transition-opacity duration-500 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100"
        />
        <span aria-hidden className="pointer-events-none absolute right-4 bottom-4 flex gap-1.5">
          {(["exterior", "lining", "embroidery"] as const).map((k) => (
            <span
              key={k}
              className="size-3 rounded-full ring-1 ring-black/20"
              style={{ background: product.swatch[k] }}
            />
          ))}
        </span>
      </div>

      <Link href={href} className="block">
        <div className="mt-6 flex items-baseline justify-between gap-6">
          <span className="type-eyebrow text-accent-text tabular-nums">{String(index + 1).padStart(2, "0")}</span>
          <span className="type-eyebrow text-muted-foreground">{copy.line}</span>
        </div>
        <h3 className="type-display-m mt-3 transition-colors duration-500 group-hover:text-accent-text">{copy.name}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <PriceTag
            price={product.price}
            tbaLabel={dict.products.priceTba}
            className="type-body text-muted-foreground"
          />
          <span aria-hidden className="h-px w-5 bg-border-strong" />
          <span className="type-eyebrow text-[0.625rem] text-subtle-foreground">{dict.products.availability}</span>
        </div>
        <span className="type-eyebrow link-luxe mt-6">
          {dict.products.discover}
          <ArrowUpRight
            className="size-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.25}
            aria-hidden
          />
        </span>
      </Link>
    </article>
  );
}
