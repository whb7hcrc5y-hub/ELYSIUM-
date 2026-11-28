import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { PriceTag } from "@/components/product/price-tag";
import { ProductCard } from "@/components/product/product-card";
import { WishlistButton } from "@/components/product/wishlist-button";
import { images } from "@/content/images.generated";
import { ProductViewer } from "@/components/product-viewer/product-viewer";
import { isProductSlug, products, productSlugs } from "@/content/products";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";
import { localizePath } from "@/i18n/paths";

export function generateStaticParams() {
  return productSlugs.map((product) => ({ product }));
}

async function resolve(params: PageProps<"/[locale]/catalog/[product]">["params"]) {
  const { product: slug } = await params;
  if (!isProductSlug(slug)) notFound();
  return products[slug];
}

export async function generateMetadata({ params }: PageProps<"/[locale]/catalog/[product]">): Promise<Metadata> {
  const product = await resolve(params);
  const { locale, dict } = await getDictionary();
  const copy = dict.products.items[product.slug];
  return {
    title: copy.name,
    description: copy.description,
    alternates: localizedAlternates(locale, `/catalog/${product.slug}`),
    openGraph: product.views.front
      ? { images: [{ url: images[product.views.front.image].webp.at(-1)!.src }] }
      : undefined,
  };
}

/*
 * The shell (tone, layout) is URL-independent; the product itself depends on
 * `params`, so it is read inside <Suspense> (instant navigation). Every
 * product × locale is still prerendered via generateStaticParams.
 */
export default function ProductPage({ params }: PageProps<"/[locale]/catalog/[product]">) {
  return (
    <article className="tone-graphite ambient ambient-clip">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </article>
  );
}

function ProductSkeleton() {
  return (
    <div aria-hidden className="container-luxe grid gap-10 pt-6 pb-24 lg:grid-cols-12 lg:gap-12 lg:pt-10">
      <div className="-mx-[var(--gutter)] h-[min(64svh,44rem)] bg-surface sm:mx-0 lg:col-span-7 lg:h-[min(66vh,52rem)]" />
      <div className="space-y-6 lg:col-span-5 lg:pt-16">
        <div className="h-3 w-32 bg-surface-strong" />
        <div className="h-16 w-3/4 bg-surface-strong" />
        <div className="h-24 w-full bg-surface" />
      </div>
    </div>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/[locale]/catalog/[product]">, "params">) {
  const product = await resolve(params);
  const { locale, dict } = await getDictionary();
  const copy = dict.products.items[product.slug];

  return (
    <>
      <div className="container-luxe grid gap-10 pt-6 pb-24 lg:grid-cols-12 lg:gap-12 lg:pt-10 lg:pb-32">
        <div className="-mx-[var(--gutter)] min-w-0 sm:mx-0 lg:col-span-7">
          <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
            <div>
              <ProductViewer product={product} name={copy.name} labels={dict.viewer} />
            </div>
          </ViewTransition>
        </div>

        <div className="min-w-0 lg:col-span-5 lg:pt-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <Link href={localizePath(locale, "/catalog")} className="type-eyebrow link-luxe text-muted-foreground">
              <ArrowLeft className="size-3.5" strokeWidth={1.25} aria-hidden />
              {dict.products.back}
            </Link>
            <p className="type-eyebrow mt-10 text-accent-text">{copy.line}</p>
            <h1 className="type-display-l mt-4">{copy.name}</h1>
            <div className="mt-6 flex items-center gap-4">
              <PriceTag prices={product.prices} tbaLabel={dict.products.priceTba} className="type-lead" />
              <span aria-hidden className="h-px w-8 bg-border-strong" />
              <span className="type-eyebrow inline-flex items-center gap-2 text-muted-foreground">
                <span aria-hidden className="size-1.5 rounded-full bg-[color:var(--gold)]" />
                {dict.products.availability}
              </span>
            </div>

            {/* Colour: the two pieces share one silhouette */}
            <div className="mt-10">
              <p className="type-eyebrow text-subtle-foreground">
                {dict.products.colour}:{" "}
                <span className="text-foreground">
                  {dict.products.colours[product.slug === "elysium-black" ? "black" : "white"]}
                </span>
              </p>
              <ul className="mt-4 flex gap-3">
                {productSlugs.map((slug) => {
                  const current = slug === product.slug;
                  const label = dict.products.colours[slug === "elysium-black" ? "black" : "white"];
                  return (
                    <li key={slug}>
                      <Link
                        href={localizePath(locale, `/catalog/${slug}`)}
                        aria-current={current ? "page" : undefined}
                        aria-label={`${dict.products.colour}: ${label}`}
                        title={label}
                        className={`flex size-11 items-center justify-center rounded-full border transition-colors duration-500 ${current ? "border-foreground" : "border-border hover:border-border-strong"}`}
                      >
                        <span
                          className="size-7 rounded-full ring-1 ring-white/20"
                          style={{
                            background: `linear-gradient(135deg, ${products[slug].swatch.exterior} 0 60%, ${products[slug].swatch.lining} 60% 100%)`,
                          }}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="type-lead mt-10 max-w-[34rem] text-muted-foreground">{copy.description}</p>

            <div className="mt-8">
              <WishlistButton slug={product.slug} labels={dict.products} variant="full" />
            </div>

            <div className="mt-10 border-t border-border pt-6">
              <h2 className="type-eyebrow text-subtle-foreground">{dict.products.deliveryTitle}</h2>
              <p className="type-body mt-3 text-muted-foreground">{dict.products.deliveryText}</p>
            </div>

            <h2 className="type-eyebrow mt-10 text-subtle-foreground">{dict.products.detailsTitle}</h2>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {copy.details.map((d) => (
                <div key={d.label} className="flex items-baseline justify-between gap-6 py-3.5">
                  <dt className="type-caption text-muted-foreground">{d.label}</dt>
                  <dd className="type-body text-right">{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <section className="container-luxe border-t border-border pt-16 pb-28" aria-labelledby="related-title">
        <h2 id="related-title" className="type-eyebrow text-subtle-foreground">
          {dict.products.related}
        </h2>
        <ul className="mt-10 grid gap-16 md:grid-cols-2 lg:grid-cols-3">
          {productSlugs
            .filter((slug) => slug !== product.slug)
            .map((slug) => (
              <li key={slug}>
                <ProductCard product={products[slug]} dict={dict} locale={locale} index={productSlugs.indexOf(slug)} />
              </li>
            ))}
        </ul>
      </section>
    </>
  );
}
