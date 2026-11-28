import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isSmallImage, NativePrint } from "@/components/media/native-print";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { Reveal } from "@/components/ui/reveal";
import { findArticle, journal } from "@/content/journal";
import { localeMeta } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";
import { localizePath } from "@/i18n/paths";

export function generateStaticParams() {
  return journal.map((a) => ({ slug: a.slug }));
}

async function resolve(params: PageProps<"/[locale]/journal/[slug]">["params"]) {
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/journal/[slug]">): Promise<Metadata> {
  const article = await resolve(params);
  const { locale } = await getDictionary();
  const copy = article.copy[locale];
  return {
    title: copy.title,
    description: copy.dek,
    alternates: localizedAlternates(locale, `/journal/${article.slug}`),
    openGraph: { type: "article", title: copy.title, description: copy.dek },
  };
}

/* URL-independent shell; the article is read inside <Suspense> (see the product page). */
export default function ArticlePage({ params }: PageProps<"/[locale]/journal/[slug]">) {
  return (
    <article className="container-luxe pt-10 pb-28 md:pt-16">
      <Suspense fallback={<div className="min-h-[60vh]" aria-hidden />}>
        <ArticleBody params={params} />
      </Suspense>
    </article>
  );
}

async function ArticleBody({ params }: Pick<PageProps<"/[locale]/journal/[slug]">, "params">) {
  const article = await resolve(params);
  const { locale, dict } = await getDictionary();
  const copy = article.copy[locale];
  const t = dict.journal;
  const month = new Intl.DateTimeFormat(localeMeta[locale].intl, { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <>
      <Link href={localizePath(locale, "/journal")} className="type-eyebrow link-luxe text-muted-foreground">
        <ArrowLeft className="size-3.5" strokeWidth={1.25} aria-hidden />
        {t.back}
      </Link>
      <Reveal className="mx-auto max-w-3xl py-16 text-center md:py-24">
        <p className="type-eyebrow flex flex-wrap items-center justify-center gap-3 text-muted-foreground">
          <span className="text-accent-text">{t.categories[article.category]}</span>
          <span aria-hidden className="h-px w-6 bg-border-strong" />
          <time dateTime={article.date}>{month.format(new Date(`${article.date}-01T12:00:00Z`))}</time>
        </p>
        <h1 className="type-display-l mt-6 text-balance">{copy.title}</h1>
        <p className="type-lead mt-6 text-muted-foreground">{copy.dek}</p>
      </Reveal>
      {article.image && (
        <Reveal className="mx-auto max-w-5xl">
          {isSmallImage(article.image) ? (
            <NativePrint id={article.image} alt="" className="py-12" />
          ) : (
            <div className="relative overflow-hidden bg-white" style={{ aspectRatio: "3 / 2" }}>
              <ResponsiveImage
                id={article.image}
                alt=""
                fill
                priority
                fit="contain"
                sizes="(min-width: 1024px) 64rem, 100vw"
              />
            </div>
          )}
        </Reveal>
      )}
      <div className="mx-auto mt-16 max-w-[38rem] space-y-6 md:mt-24">
        {copy.body.map((paragraph, i) => (
          <p
            key={i}
            className={
              i === 0
                ? "font-display text-[1.6rem] leading-snug first-letter:float-left first-letter:mr-3 first-letter:text-[4.2rem] first-letter:leading-[0.85] first-letter:text-accent-text"
                : "type-lead text-muted-foreground"
            }
          >
            {paragraph}
          </p>
        ))}
      </div>
    </>
  );
}
