import type { Metadata } from "next";
import { Collections } from "@/components/home/collections";
import { Hero } from "@/components/home/hero";
import { Maison } from "@/components/home/maison";
import { Manifesto } from "@/components/home/manifesto";
import { PhotoStrip } from "@/components/home/photo-strip";
import { ProductsShowcase } from "@/components/home/products-showcase";
import { Story } from "@/components/home/story";
import { SectionSakura } from "@/components/sakura/section-sakura";
import { ToneBridge } from "@/components/ui/tone-bridge";
import { stripFrames } from "@/content/collections";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getDictionary();
  return { alternates: localizedAlternates(locale, "/") };
}

/*
 * Tonal rhythm: graphite (hero) → wine (manifesto) → ivory/base (products,
 * frames, collections) → graphite (maison, footer). Bridges blend the tones.
 */
const GRAPHITE = "#141011";
const WINE = "#2a0912";
const BASE = "var(--background)";

export default async function HomePage() {
  const { locale, dict } = await getDictionary();

  return (
    <>
      <Hero dict={dict} locale={locale} />
      <ToneBridge from={GRAPHITE} to={WINE} />
      <div className="tone-wine ambient ambient-clip">
        <SectionSakura intensity="calm" />
        <div className="relative z-10">
          <Manifesto dict={dict} />
        </div>
      </div>
      <ToneBridge from={WINE} to={BASE} />
      <ProductsShowcase dict={dict} locale={locale} />
      <Story dict={dict} />
      <PhotoStrip
        frames={stripFrames}
        captions={dict.home.strip.frames}
        labels={dict.home.strip}
        placeholderText={dict.media.placeholder}
      />
      <Collections dict={dict} locale={locale} />
      <ToneBridge from={BASE} to={GRAPHITE} />
      <div className="tone-graphite ambient ambient-clip">
        <SectionSakura intensity="subtle" />
        <div className="relative z-10">
          <Maison dict={dict} />
        </div>
      </div>
    </>
  );
}
