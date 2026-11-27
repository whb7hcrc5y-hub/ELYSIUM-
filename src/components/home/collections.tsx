import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { featuredCollections } from "@/content/collections";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizePath } from "@/i18n/paths";
import { cn } from "@/lib/cn";
import { EditorialMedia } from "@/components/media/editorial-media";
import { Reveal } from "@/components/ui/reveal";

/* Editorial placement per position: asymmetric widths and vertical offsets. */
const layout = [
  "lg:col-span-7",
  "w-[78%] ml-auto lg:w-auto lg:ml-0 lg:col-start-9 lg:col-span-4 lg:mt-56",
  "lg:col-start-2 lg:col-span-5 lg:mt-8",
  "w-[78%] lg:w-auto lg:col-start-8 lg:col-span-5 lg:-mt-40",
];

export function Collections({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const t = dict.home.collections;

  return (
    <section id="collections" className="container-luxe scroll-mt-[var(--header-h)] py-24 md:py-40">
      <div className="grid gap-y-8 border-t border-border pt-8 lg:grid-cols-12 lg:gap-x-10">
        <Reveal className="lg:col-span-4">
          <p className="type-eyebrow text-muted-foreground">{t.label}</p>
        </Reveal>
        <Reveal className="lg:col-span-8" delay={0.05}>
          <h2 className="type-display-l max-w-[14ch] text-balance">{t.title}</h2>
          <p className="type-lead mt-8 max-w-[36rem] text-muted-foreground">{t.intro}</p>
        </Reveal>
      </div>

      <ul className="mt-16 grid gap-y-20 md:mt-28 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-0">
        {featuredCollections.map((collection, i) => {
          const item = t.items[collection.slug];
          return (
            <Reveal as="li" key={collection.slug} className={cn(layout[i])} delay={i % 2 ? 0.1 : 0}>
              <Link href={localizePath(locale, "/catalog")} className="group block">
                <div className="overflow-hidden">
                  <EditorialMedia
                    id={collection.media}
                    alt={item.name}
                    label={item.name}
                    placeholderText={dict.media.placeholder}
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    imageClassName="transition-transform duration-[1600ms] ease-[var(--ease-luxe)] group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-6">
                  <span className="type-eyebrow text-accent-text tabular-nums">{collection.index}</span>
                  <span className="type-eyebrow text-muted-foreground">{item.season}</span>
                </div>
                <h3 className="type-display-m mt-3">{item.name}</h3>
                <p className="type-body mt-3 max-w-[32ch] text-muted-foreground">{item.text}</p>
                <span className="type-eyebrow link-luxe mt-6">
                  {t.explore}
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.25}
                    aria-hidden
                  />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
