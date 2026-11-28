"use client";

import { Expand } from "lucide-react";
import { useState } from "react";
import { images, type ImageId } from "@/content/images.generated";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { Lightbox, type LightboxItem } from "./lightbox";

export interface GallerySection {
  title: string;
  items: Array<LightboxItem & { backdrop: string; className?: string; native?: boolean }>;
}

/**
 * Editorial grid; every image opens in the full-screen lightbox. Items marked
 * `native` (small detail crops) are never shown larger than their resolution.
 */
export function GalleryGrid({ sections, labels }: { sections: GallerySection[]; labels: Dictionary["viewer"] }) {
  const all = sections.flatMap((s) => s.items);
  const [open, setOpen] = useState<number | null>(null);
  // Index of each section's first item in the flattened lightbox list.
  const starts = sections.map((_, i) => sections.slice(0, i).reduce((n, s) => n + s.items.length, 0));

  return (
    <>
      {sections.map((section, sectionIndex) => {
        const start = starts[sectionIndex];
        return (
          <section key={section.title} className="mt-20 first:mt-0 md:mt-28">
            <h2 className="type-eyebrow border-b border-border pb-4 text-muted-foreground">{section.title}</h2>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-12 md:gap-x-8">
              {section.items.map((item, i) => {
                const img = images[item.image as ImageId];
                return (
                  <li key={item.image} className={cn("col-span-2", item.className)}>
                    <button
                      type="button"
                      onClick={() => setOpen(start + i)}
                      className="group relative block w-full cursor-zoom-in text-left"
                      data-cursor="view"
                      aria-label={`${labels.expand}: ${item.caption ?? item.alt}`}
                    >
                      <span
                        className="relative block overflow-hidden"
                        style={{
                          background: item.backdrop,
                          maxWidth: item.native ? img.width * 1.25 : undefined,
                        }}
                      >
                        <ResponsiveImage
                          id={item.image}
                          alt={item.alt}
                          sizes={item.native ? `${Math.round(img.width * 1.25)}px` : "(min-width: 768px) 50vw, 100vw"}
                          className="transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover:scale-[1.025]"
                        />
                        <span className="absolute right-3 bottom-3 inline-flex size-9 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-md transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                          <Expand className="size-3.5" strokeWidth={1.25} aria-hidden />
                        </span>
                      </span>
                      <span className="type-caption mt-3 flex items-center justify-between gap-3 text-muted-foreground">
                        <span>{item.caption}</span>
                        {item.badge && <span className="text-subtle-foreground">{item.badge}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <Lightbox items={all} index={open} onClose={() => setOpen(null)} labels={labels} />
    </>
  );
}
