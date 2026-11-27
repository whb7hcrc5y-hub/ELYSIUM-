import type { Metadata } from "next";
import { UpcomingPage } from "@/components/pages/upcoming-page";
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

  return (
    <UpcomingPage
      locale={locale}
      index="04"
      eyebrow={t.eyebrow}
      title={t.title}
      body={t.body}
      status={dict.pages.status}
      backLabel={dict.pages.back}
    />
  );
}
