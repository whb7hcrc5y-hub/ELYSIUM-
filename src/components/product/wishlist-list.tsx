"use client";

import { X } from "lucide-react";
import Link from "next/link";
import type { ImageId } from "@/content/images.generated";
import type { ProductSlug } from "@/content/products";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { toggleWishlist, useWishlist } from "@/components/providers/wishlist-store";

export interface WishlistEntry {
  slug: ProductSlug;
  name: string;
  line: string;
  href: string;
  image: ImageId;
  backdrop: string;
}

/** Saved pieces on this device, rendered from the server-provided catalogue. */
export function WishlistList({
  entries,
  labels,
  catalogHref,
}: {
  entries: WishlistEntry[];
  labels: { title: string; empty: string; remove: string; browse: string };
  catalogHref: string;
}) {
  const saved = useWishlist();
  const items = entries.filter((e) => saved.includes(e.slug));

  return (
    <section className="container-luxe pb-24" aria-labelledby="wishlist-title">
      <h2 id="wishlist-title" className="type-eyebrow border-b border-border pb-4 text-muted-foreground">
        {labels.title} <span className="tabular-nums">({items.length})</span>
      </h2>
      {items.length === 0 ? (
        <div className="py-12">
          <p className="type-body max-w-[34rem] text-muted-foreground">{labels.empty}</p>
          <Link href={catalogHref} className="type-eyebrow link-luxe mt-8">
            {labels.browse}
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
          {items.map((item) => (
            <li key={item.slug} className="relative">
              <Link href={item.href} className="group block">
                <span
                  className="relative block overflow-hidden"
                  style={{ background: item.backdrop, aspectRatio: "4 / 5" }}
                >
                  <ResponsiveImage
                    id={item.image}
                    alt={item.name}
                    fill
                    fit="contain"
                    sizes="(min-width: 768px) 22vw, 45vw"
                  />
                </span>
                <span className="type-eyebrow mt-3 block text-[0.625rem] text-muted-foreground">{item.line}</span>
                <span className="mt-1 block font-display text-xl group-hover:text-accent-text">{item.name}</span>
              </Link>
              <button
                type="button"
                onClick={() => toggleWishlist(item.slug)}
                aria-label={`${labels.remove}: ${item.name}`}
                className="absolute top-2 right-2 inline-flex size-9 items-center justify-center rounded-full bg-white/85 text-[#120d0e] backdrop-blur-md hover:bg-white"
              >
                <X className="size-4" strokeWidth={1.25} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
