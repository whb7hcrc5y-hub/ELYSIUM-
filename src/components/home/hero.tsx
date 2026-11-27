import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/paths";
import { EditorialMedia } from "@/components/media/editorial-media";
import { Reveal } from "@/components/ui/reveal";

export function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const t = dict.home.hero;

  return (
    <section className="container-luxe pt-6 pb-24 md:pt-10 md:pb-36">
      <div className="type-eyebrow flex items-center gap-4 border-b border-border pb-4 text-muted-foreground">
        <span className="text-foreground">{t.issue}</span>
        <span aria-hidden className="h-px w-8 bg-border-strong" />
        <span>{t.season}</span>
        <span aria-hidden className="hidden h-px w-8 bg-border-strong sm:block" />
        <span className="hidden sm:inline">{t.eyebrow}</span>
      </div>

      <div className="mt-10 grid gap-y-12 md:mt-12 lg:grid-cols-12 lg:gap-x-10">
        <Reveal className="lg:col-span-6 lg:pt-6 xl:pt-12">
          <h1 className="type-display-xl">
            <span className="block">{t.titleLine1}</span>
            <span className="block pl-[0.6em] text-accent-text italic">{t.titleLine2}</span>
          </h1>
          <p className="type-lead mt-10 max-w-[30rem] text-muted-foreground md:mt-10">{t.lead}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6 md:mt-12">
            <Link
              href={localizePath(locale, "/catalog")}
              className="type-eyebrow group inline-flex items-center gap-4 bg-foreground px-7 py-4 text-background transition-colors duration-500 hover:bg-accent"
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

        <div className="relative lg:col-span-6">
          <Reveal delay={0.15} className="-mx-[var(--gutter)] sm:mx-0 lg:ml-[8%]">
            <EditorialMedia
              id="hero-main"
              alt={t.captionMain}
              label={t.issue}
              placeholderText={dict.media.placeholder}
              sizes="(min-width: 1024px) 52vw, 100vw"
              priority
            />
            <p className="type-caption mt-3 px-[var(--gutter)] text-muted-foreground sm:px-0">{t.captionMain}</p>
          </Reveal>
          <Reveal
            delay={0.35}
            className="relative z-10 -mt-24 ml-auto w-[48%] ring-[10px] ring-background sm:w-[38%] lg:absolute lg:bottom-[14%] lg:-left-[6%] lg:mt-0 lg:w-[34%] lg:ring-[14px]"
          >
            <EditorialMedia
              id="hero-detail"
              alt={t.captionSecondary}
              placeholderText={dict.media.placeholder}
              sizes="(min-width: 1024px) 20vw, 48vw"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
