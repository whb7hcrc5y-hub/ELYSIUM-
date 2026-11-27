import type { Metadata } from "next";
import { UpcomingPage } from "@/components/pages/upcoming-page";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    title: dict.pages.authenticity.eyebrow,
    description: dict.pages.authenticity.body,
    alternates: localizedAlternates(locale, "/authenticity"),
  };
}

export default async function AuthenticityPage() {
  const { locale, dict } = await getDictionary();
  const t = dict.pages.authenticity;

  return (
    <UpcomingPage
      locale={locale}
      index="03"
      eyebrow={t.eyebrow}
      title={t.title}
      body={t.body}
      status={dict.pages.status}
      backLabel={dict.pages.back}
    />
  );
}
