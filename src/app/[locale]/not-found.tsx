import { UpcomingPage } from "@/components/pages/upcoming-page";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function NotFound() {
  const { locale, dict } = await getDictionary();
  return (
    <UpcomingPage
      locale={locale}
      index={dict.notFound.eyebrow}
      eyebrow={dict.notFound.eyebrow}
      title={dict.notFound.title}
      body={dict.notFound.body}
      status="—"
      backLabel={dict.pages.back}
    />
  );
}
