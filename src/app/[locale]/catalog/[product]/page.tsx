import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { PriceTag } from "@/components/product/price-tag";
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
    openGraph: product.views.front ? { images: [{ url: product.views.front.src }] } : undefined,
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
            <p className="type-lead mt-8 max-w-[34rem] text-muted-foreground">{copy.description}</p>

            <h2 className="type-eyebrow mt-12 text-subtle-foreground">{dict.products.detailsTitle}</h2>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {copy.details.map((d) => (
                <div key={d.label} className="flex items-baseline justify-between gap-6 py-3.5">
                  <dt className="type-caption text-muted-foreground">{d.label}</dt>
                  <dd className="type-body text-right">{d.value}</dd>
                </div>
              ))}
            </dl>
            <div aria-hidden className="mt-8 flex gap-2">
              {(["exterior", "lining", "embroidery"] as const).map((k) => (
                <span
                  key={k}
                  className="size-4 rounded-full ring-1 ring-white/25"
                  style={{ background: product.swatch[k] }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
