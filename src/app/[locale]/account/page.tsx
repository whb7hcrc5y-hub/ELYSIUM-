import type { Metadata } from "next";
import { BagSummary } from "@/components/layout/bag-summary";
import { QuietToggle, SoundToggle } from "@/components/layout/mode-toggles";
import { CurrencySelect, LocaleSelect, ThemeToggle } from "@/components/layout/preference-controls";
import { WishlistList } from "@/components/product/wishlist-list";
import { Reveal } from "@/components/ui/reveal";
import { productSlugs, products } from "@/content/products";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";
import { localizePath } from "@/i18n/paths";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    title: dict.pages.account.eyebrow,
    description: dict.pages.account.body,
    alternates: localizedAlternates(locale, "/account"),
  };
}

/**
 * ELYSIUM Private Client. Everything shown is real and device-local today
 * (saved pieces, bag, preferences). Sign-in, orders and tracking arrive with
 * the commerce phase — see src/lib/commerce/types.ts — and are stated as such.
 */
export default async function AccountPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.pages.account;
  const entries = productSlugs.map((slug) => ({
    slug,
    name: dict.products.items[slug].name,
    line: dict.products.items[slug].line,
    href: localizePath(locale, `/catalog/${slug}`),
    image: products[slug].views.front!.image,
    backdrop: products[slug].backdrop,
  }));
  const rule = "type-eyebrow border-b border-border pb-4 text-muted-foreground";

  return (
    <>
      <section className="container-luxe pt-10 md:pt-16">
        <div className="type-eyebrow flex items-center gap-4 border-b border-border pb-4 text-muted-foreground">
          <span className="text-foreground tabular-nums">04</span>
          <span aria-hidden className="h-px w-8 bg-border-strong" />
          <span>{dict.client.title}</span>
          <span className="ml-auto inline-flex items-center gap-2">
            <span aria-hidden className="size-1.5 rounded-full bg-accent-text" />
            {dict.pages.status}
          </span>
        </div>
        <Reveal className="py-16 md:py-24">
          <h1 className="type-display-xl max-w-[12ch] text-balance">{t.title}</h1>
          <p className="type-lead mt-10 max-w-[34rem] text-muted-foreground">{t.body}</p>
        </Reveal>
      </section>

      <WishlistList entries={entries} labels={dict.wishlist} catalogHref={localizePath(locale, "/catalog")} />

      <section className="container-luxe grid gap-16 pb-28 lg:grid-cols-3 lg:gap-10">
        <div>
          <h2 className={rule}>{dict.bag.title}</h2>
          <BagSummary
            href={localizePath(locale, "/account/bag")}
            labels={{ open: dict.bag.open, empty: dict.bag.empty, count: dict.bag.count }}
          />
        </div>

        <div>
          <h2 className={rule}>{dict.client.preferences}</h2>
          <p className="type-caption mt-4 text-subtle-foreground">{dict.client.preferencesText}</p>
          <div className="mt-4 divide-y divide-border border-y border-border">
            <LocaleSelect label={dict.header.language} className="justify-between py-3" />
            <CurrencySelect label={dict.header.currency} className="justify-between py-3" />
            <div className="flex items-center justify-between py-1">
              <span className="type-eyebrow text-subtle-foreground">{dict.header.theme}</span>
              <ThemeToggle labels={dict.header} showLabel className="py-2" />
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="type-eyebrow text-subtle-foreground">{dict.modes.quiet}</span>
              <QuietToggle labels={dict.modes} showLabel className="py-2" />
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="type-eyebrow text-subtle-foreground">{dict.modes.sound}</span>
              <SoundToggle labels={dict.modes} showLabel className="py-2" />
            </div>
          </div>
        </div>

        <div>
          <h2 className={rule}>{dict.client.orders}</h2>
          <p className="type-body mt-5 text-muted-foreground">{dict.client.ordersEmpty}</p>
        </div>
      </section>
    </>
  );
}
