import type { Metadata } from "next";
import { UpcomingPage } from "@/components/pages/upcoming-page";
import { WishlistList } from "@/components/product/wishlist-list";
import { productSlugs, products } from "@/content/products";
import { localizePath } from "@/i18n/paths";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    title: dict.pages.account.eyebrow,
    description: dict.pages.account.body,
    alternates: localizedAlternates(locale, "/account"),
  };
}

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

  return (
    <>
      <UpcomingPage
        locale={locale}
        index="04"
        eyebrow={t.eyebrow}
        title={t.title}
        body={t.body}
        status={dict.pages.status}
        backLabel={dict.pages.back}
      />
      {/* Real today: pieces saved on this device. Accounts will sync them. */}
      <WishlistList entries={entries} labels={dict.wishlist} catalogHref={localizePath(locale, "/catalog")} />
    </>
  );
}
