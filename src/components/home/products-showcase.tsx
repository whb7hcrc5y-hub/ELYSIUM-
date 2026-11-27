import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import { productSlugs, products } from "@/content/products";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

export function ProductsShowcase({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  return (
    <section className="container-luxe py-24 md:py-36">
      <div className="grid gap-y-8 border-t border-border pt-8 lg:grid-cols-12 lg:gap-x-10">
        <Reveal className="lg:col-span-4">
          <p className="type-eyebrow text-muted-foreground">{dict.products.label}</p>
        </Reveal>
        <Reveal className="lg:col-span-8" delay={0.05}>
          <h2 className="type-display-l max-w-[14ch] text-balance">{dict.products.title}</h2>
          <p className="type-lead mt-8 max-w-[36rem] text-muted-foreground">{dict.products.intro}</p>
        </Reveal>
      </div>
      <ul className="mt-16 grid gap-20 md:mt-24 md:grid-cols-12 md:gap-10">
        {productSlugs.map((slug, i) => (
          <Reveal
            as="li"
            key={slug}
            delay={i * 0.12}
            className={i === 0 ? "md:col-span-6" : "md:col-span-5 md:col-start-8 md:mt-48"}
          >
            <ProductCard product={products[slug]} dict={dict} locale={locale} index={i} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
