import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { AnimatedWordmark } from "@/components/brand/animated-wordmark";
import { Emblem } from "@/components/brand/emblem";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { FallenPetals } from "@/components/sakura/fallen-petals";
import { SectionSakura } from "@/components/sakura/section-sakura";
import { Parallax } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizePath } from "@/i18n/paths";

/**
 * Opening composition on graphite: emblem + living wordmark, then the studio
 * image as a large framed print (both collar presentations on desktop, the
 * front view on phones), then the editorial text.
 */
export function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const t = dict.home.hero;
  const black = dict.products.items["elysium-black"];

  return (
    <section className="tone-graphite ambient ambient-clip">
      <SectionSakura intensity="full" branch />
      <div className="container-luxe relative z-10 pt-8 pb-20 md:pt-14 md:pb-32">
        <Reveal className="flex flex-col items-center text-center">
          <Emblem variant="framed" className="w-14 md:w-20" />
          <AnimatedWordmark as="p" className="mt-6 text-[clamp(3.1rem,15.5vw,14.5rem)] md:mt-8" />
          <FallenPetals className="-mt-1 w-[min(46vw,15rem)] md:-mt-2" />
          <div className="type-eyebrow mt-6 flex items-center gap-4 text-muted-foreground md:mt-8">
            <span className="text-foreground">{t.issue}</span>
            <span aria-hidden className="h-px w-8 bg-[color:var(--gold)]" />
            <span>{t.season}</span>
            <span aria-hidden className="hidden h-px w-8 bg-[color:var(--gold)] sm:block" />
            <span className="hidden sm:inline">{t.eyebrow}</span>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="mt-14 md:mt-20">
          <Link
            href={localizePath(locale, "/catalog/elysium-black")}
            className="group relative -mx-[var(--gutter)] block bg-white sm:mx-0"
            aria-label={black.name}
          >
            {/* Phone: the front view, cropped for a portrait screen */}
            <Parallax className="aspect-[4/5] md:hidden" strength={16} scale={1}>
              <ResponsiveImage
                id="elysium-black/front"
                alt={`${black.name} — ${dict.viewer.views.front}`}
                fill
                fit="contain"
                priority
                sizes="(min-width: 768px) 1px, 100vw"
              />
            </Parallax>
            {/* Larger screens: both collar presentations, as a landscape print */}
            <Parallax className="hidden aspect-[3/2] md:block" strength={24} scale={1}>
              <ResponsiveImage
                id="elysium-black/studio-pair"
                alt={`${black.name} — ${dict.viewer.views.front}, ${dict.viewer.views.collar}`}
                fill
                fit="contain"
                priority
                sizes="(min-width: 768px) 92vw, 1px"
              />
            </Parallax>
            <span className="type-eyebrow pointer-events-none absolute top-4 left-4 rounded-full bg-black/45 px-3 py-1.5 text-[0.5625rem] text-white/80 backdrop-blur-md">
              {dict.viewer.studio}
            </span>
          </Link>
          <p className="type-caption mt-3 flex justify-between gap-4 text-muted-foreground">
            <span>{black.name}</span>
            <span className="hidden text-subtle-foreground md:inline">
              {dict.viewer.views.front} · {dict.viewer.views.collar}
            </span>
          </p>
        </Reveal>

        <div className="mt-16 grid gap-y-10 md:mt-24 lg:grid-cols-12 lg:gap-x-10">
          <Reveal className="lg:col-span-7">
            <h1 className="type-display-xl">
              <span className="block">{t.titleLine1}</span>
              <span className="block pl-[0.6em] text-accent-text italic">{t.titleLine2}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <p className="type-lead text-muted-foreground">{t.lead}</p>
            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6">
              <Link
                href={localizePath(locale, "/catalog")}
                className="type-eyebrow press group inline-flex items-center gap-4 bg-foreground px-7 py-4 text-background transition-colors duration-500 hover:bg-accent hover:text-white"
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
        </div>
      </div>
    </section>
  );
}
