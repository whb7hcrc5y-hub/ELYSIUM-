import type { Metadata } from "next";
import { UpcomingPage } from "@/components/pages/upcoming-page";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    title: dict.pages.search.eyebrow,
    description: dict.pages.search.body,
    alternates: localizedAlternates(locale, "/search"),
  };
}

export default async function SearchPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.pages.search;

  return (
    <UpcomingPage
      locale={locale}
      index="02"
      eyebrow={t.eyebrow}
      title={t.title}
      body={t.body}
      status={dict.pages.status}
      backLabel={dict.pages.back}
    />
  );
}
