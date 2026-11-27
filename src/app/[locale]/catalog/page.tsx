import type { Metadata } from "next";
import { UpcomingPage } from "@/components/pages/upcoming-page";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    title: dict.pages.catalog.eyebrow,
    description: dict.pages.catalog.body,
    alternates: localizedAlternates(locale, "/catalog"),
  };
}

export default async function CatalogPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.pages.catalog;

  return (
    <UpcomingPage
      locale={locale}
      index="01"
      eyebrow={t.eyebrow}
      title={t.title}
      body={t.body}
      status={dict.pages.status}
      backLabel={dict.pages.back}
    />
  );
}
