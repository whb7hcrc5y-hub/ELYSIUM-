import type { Metadata } from "next";
import { Collections } from "@/components/home/collections";
import { Hero } from "@/components/home/hero";
import { Maison } from "@/components/home/maison";
import { Manifesto } from "@/components/home/manifesto";
import { PhotoStrip } from "@/components/home/photo-strip";
import { stripFrames } from "@/content/collections";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getDictionary();
  return { alternates: localizedAlternates(locale, "/") };
}

export default async function HomePage() {
  const { locale, dict } = await getDictionary();

  return (
    <>
      <Hero dict={dict} locale={locale} />
      <Manifesto dict={dict} />
      <PhotoStrip
        frames={stripFrames}
        captions={dict.home.strip.frames}
        labels={dict.home.strip}
        placeholderText={dict.media.placeholder}
      />
      <Collections dict={dict} locale={locale} />
      <Maison dict={dict} />
    </>
  );
}
