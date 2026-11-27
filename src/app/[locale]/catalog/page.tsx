import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import { productSlugs, products } from "@/content/products";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    title: dict.pages.catalog.eyebrow,
    description: dict.products.intro,
    alternates: localizedAlternates(locale, "/catalog"),
  };
}

export default async function CatalogPage() {
  const { locale, dict } = await getDictionary();

  return (
    <section className="container-luxe pt-10 pb-28 md:pt-16">
      <div className="type-eyebrow flex items-center gap-4 border-b border-border pb-4 text-muted-foreground">
        <span className="text-foreground tabular-nums">01</span>
        <span aria-hidden className="h-px w-8 bg-border-strong" />
        <span>{dict.pages.catalog.eyebrow}</span>
      </div>
      <Reveal className="grid gap-8 py-16 md:py-24 lg:grid-cols-12">
        <h1 className="type-display-xl lg:col-span-7">{dict.products.title}</h1>
        <p className="type-lead self-end text-muted-foreground lg:col-span-4 lg:col-start-9">{dict.products.intro}</p>
      </Reveal>
      <ul className="grid gap-20 md:grid-cols-2 md:gap-10 lg:gap-16">
        {productSlugs.map((slug, i) => (
          <Reveal as="li" key={slug} delay={i * 0.12} className={i === 1 ? "md:mt-40" : undefined}>
            <ProductCard product={products[slug]} dict={dict} locale={locale} index={i} priority={i === 0} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
