import type { Metadata } from "next";
import { BagView } from "@/components/product/bag-view";
import { productSlugs, products } from "@/content/products";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";
import { localizePath } from "@/i18n/paths";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return { title: dict.bag.title, alternates: localizedAlternates(locale, "/account/bag"), robots: { index: false } };
}

export default async function BagPage() {
  const { locale, dict } = await getDictionary();
  const catalog = productSlugs.map((slug) => ({
    slug,
    name: dict.products.items[slug].name,
    colour: dict.products.colours[slug === "elysium-black" ? "black" : "white"],
    href: localizePath(locale, `/catalog/${slug}`),
    image: products[slug].views.front!.image,
    backdrop: products[slug].backdrop,
    price: products[slug].price,
  }));

  return (
    <section className="container-luxe pt-10 pb-28 md:pt-16">
      <div className="type-eyebrow flex items-center gap-4 border-b border-border pb-4 text-muted-foreground">
        <span className="text-foreground">{dict.client.title}</span>
        <span aria-hidden className="h-px w-8 bg-border-strong" />
        <span>{dict.bag.title}</span>
      </div>
      <h1 className="type-display-l py-12 md:py-16">{dict.bag.title}</h1>
      <BagView catalog={catalog} dict={dict} catalogHref={localizePath(locale, "/catalog")} />
    </section>
  );
}
