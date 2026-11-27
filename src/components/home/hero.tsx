import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatedWordmark } from "@/components/brand/animated-wordmark";
import { Emblem } from "@/components/brand/emblem";
import { SectionSakura } from "@/components/sakura/section-sakura";
import { Reveal } from "@/components/ui/reveal";
import { products } from "@/content/products";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizePath } from "@/i18n/paths";

/** Opening composition on graphite: emblem + living wordmark, then the two pieces. */
export function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const t = dict.home.hero;
  const black = products["elysium-black"];
  const white = products["elysium-white"];

  return (
    <section className="tone-graphite ambient ambient-clip">
      <SectionSakura intensity="full" branch />
      <div className="container-luxe relative z-10 pt-8 pb-20 md:pt-14 md:pb-32">
        <Reveal className="flex flex-col items-center text-center">
          <Emblem variant="framed" className="w-14 md:w-20" />
          <AnimatedWordmark as="p" className="mt-6 text-[clamp(3.1rem,15.5vw,14.5rem)] md:mt-8" />
          <div className="type-eyebrow mt-6 flex items-center gap-4 text-muted-foreground md:mt-8">
            <span className="text-foreground">{t.issue}</span>
            <span aria-hidden className="h-px w-8 bg-[color:var(--gold)]" />
            <span>{t.season}</span>
            <span aria-hidden className="hidden h-px w-8 bg-[color:var(--gold)] sm:block" />
            <span className="hidden sm:inline">{t.eyebrow}</span>
          </div>
        </Reveal>

        <div className="mt-16 grid gap-y-14 md:mt-24 lg:grid-cols-12 lg:gap-x-10">
          <Reveal className="lg:col-span-5 lg:pt-10">
            <h1 className="type-display-xl">
              <span className="block">{t.titleLine1}</span>
              <span className="block pl-[0.6em] text-accent-text italic">{t.titleLine2}</span>
            </h1>
            <p className="type-lead mt-10 max-w-[30rem] text-muted-foreground">{t.lead}</p>
            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6 md:mt-12">
              <Link
                href={localizePath(locale, "/catalog")}
                className="type-eyebrow group inline-flex items-center gap-4 bg-foreground px-7 py-4 text-background transition-colors duration-500 hover:bg-accent hover:text-white"
              >
                {t.ctaPrimary}
                <ArrowRight
                  className="size-3.5 transition-transform duration-500 group-hover:translate-x-1"
                  strokeWidth={1.25}
                  aria-hidden
                />
              </Link>
              <Link href={localizePath(locale, "/authenticity")} className="type-eyebrow link-luxe">
                {t.ctaSecondary}
              </Link>
            </div>
          </Reveal>

          <div className="relative lg:col-span-7">
            {black.views.front && (
              <Reveal delay={0.15} className="-mx-[var(--gutter)] sm:mx-0 lg:ml-[14%]">
                <Link
                  href={localizePath(locale, "/catalog/elysium-black")}
                  className="group relative block overflow-hidden bg-[#1a1516]"
                  style={{ aspectRatio: "4 / 5" }}
                >
                  <Image
                    src={black.views.front.src}
                    alt={dict.products.items["elysium-black"].name}
                    fill
                    priority
                    sizes="(min-width: 1024px) 48vw, 100vw"
                    className="object-contain transition-transform duration-[1800ms] ease-[var(--ease-luxe)] group-hover:scale-[1.03]"
                  />
                </Link>
                <p className="type-caption mt-3 flex justify-between px-[var(--gutter)] text-muted-foreground sm:px-0">
                  <span>{dict.products.items["elysium-black"].name}</span>
                  <span className="text-subtle-foreground">{dict.viewer.concept}</span>
                </p>
              </Reveal>
            )}
            {white.views.front && (
              <Reveal
                delay={0.35}
                className="relative z-10 -mt-28 ml-auto w-[52%] sm:w-[40%] lg:absolute lg:bottom-[10%] lg:left-0 lg:mt-0 lg:w-[38%]"
              >
                <Link
                  href={localizePath(locale, "/catalog/elysium-white")}
                  className="group relative block overflow-hidden bg-[#1a1516] ring-[10px] ring-background lg:ring-[14px]"
                  style={{ aspectRatio: "904 / 932" }}
                >
                  <Image
                    src={white.views.front.src}
                    alt={dict.products.items["elysium-white"].name}
                    fill
                    sizes="(min-width: 1024px) 26vw, 52vw"
                    className="object-contain transition-transform duration-[1800ms] ease-[var(--ease-luxe)] group-hover:scale-[1.04]"
                  />
                </Link>
                <p className="type-caption mt-3 text-muted-foreground">{dict.products.items["elysium-white"].name}</p>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
