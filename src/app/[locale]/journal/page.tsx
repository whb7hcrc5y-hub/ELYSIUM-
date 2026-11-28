import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Timeline } from "@/components/journal/timeline";
import { isSmallImage, NativePrint } from "@/components/media/native-print";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { Reveal } from "@/components/ui/reveal";
import { journal } from "@/content/journal";
import { localeMeta } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";
import { localizePath } from "@/i18n/paths";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    title: dict.journal.eyebrow,
    description: dict.journal.intro,
    alternates: localizedAlternates(locale, "/journal"),
  };
}

export default async function JournalPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.journal;
  const month = new Intl.DateTimeFormat(localeMeta[locale].intl, { month: "long", year: "numeric", timeZone: "UTC" });
  const [lead, ...rest] = journal;

  return (
    <section className="container-luxe pt-10 pb-28 md:pt-16">
      <div className="type-eyebrow flex items-center gap-4 border-b border-border pb-4 text-muted-foreground">
        <span className="text-foreground tabular-nums">06</span>
        <span aria-hidden className="h-px w-8 bg-border-strong" />
        <span>{t.eyebrow}</span>
      </div>
      <Reveal className="grid gap-8 py-16 md:py-24 lg:grid-cols-12">
        <h1 className="type-display-xl lg:col-span-7">{t.title}</h1>
        <p className="type-lead self-end text-muted-foreground lg:col-span-4 lg:col-start-9">{t.intro}</p>
      </Reveal>

      <ul className="grid gap-16 md:grid-cols-12 md:gap-10">
        {[lead, ...rest].map((article, i) => {
          const copy = article.copy[locale];
          const href = localizePath(locale, `/journal/${article.slug}`);
          return (
            <Reveal
              as="li"
              key={article.slug}
              delay={i * 0.08}
              className={i === 0 ? "md:col-span-12" : "md:col-span-6"}
            >
              <Link href={href} className="group grid gap-6 md:grid-cols-12 md:gap-10" data-cursor="view">
                {article.image && (
                  <span
                    className={`relative block overflow-hidden bg-white ${i === 0 ? "md:col-span-7" : "md:col-span-12"}`}
                    style={{ aspectRatio: i === 0 ? "3 / 2" : "4 / 3" }}
                  >
                    {isSmallImage(article.image) ? (
                      <NativePrint id={article.image} alt="" className="absolute inset-0" />
                    ) : (
                      <ResponsiveImage
                        id={article.image}
                        alt=""
                        fill
                        fit="contain"
                        sizes={i === 0 ? "(min-width: 768px) 55vw, 100vw" : "(min-width: 768px) 45vw, 100vw"}
                        className="transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover:scale-[1.02]"
                      />
                    )}
                  </span>
                )}
                <span className={i === 0 ? "md:col-span-5 md:self-end" : "md:col-span-12"}>
                  <span className="type-eyebrow flex flex-wrap items-center gap-3 text-muted-foreground">
                    <span className="text-accent-text">{t.categories[article.category]}</span>
                    <span aria-hidden className="h-px w-6 bg-border-strong" />
                    <time dateTime={article.date}>{month.format(new Date(`${article.date}-01T12:00:00Z`))}</time>
                    <span>· {t.minutes.replace("{n}", String(article.minutes))}</span>
                  </span>
                  <span
                    className={`mt-4 block ${i === 0 ? "type-display-l" : "type-display-m"} transition-colors duration-500 group-hover:text-accent-text`}
                  >
                    {copy.title}
                  </span>
                  <span className="type-lead mt-4 block text-muted-foreground">{copy.dek}</span>
                  <span className="type-eyebrow link-luxe mt-6">
                    {t.read}
                    <ArrowUpRight className="size-3" strokeWidth={1.25} aria-hidden />
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ul>

      <section className="mt-24 md:mt-32" aria-labelledby="campaigns-title">
        <h2 id="campaigns-title" className="type-eyebrow border-b border-border pb-4 text-muted-foreground">
          {t.categories.campaign}
        </h2>
        <p className="type-body mt-6 text-muted-foreground">{t.campaignSoon}</p>
      </section>

      <Timeline labels={t} />
    </section>
  );
}
