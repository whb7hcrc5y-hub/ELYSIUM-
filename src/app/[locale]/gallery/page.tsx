import type { Metadata } from "next";
import { GalleryGrid, type GallerySection } from "@/components/gallery/gallery-grid";
import { provenanceLabel } from "@/components/product/provenance";
import { Reveal } from "@/components/ui/reveal";
import { products } from "@/content/products";
import { getDictionary } from "@/i18n/get-dictionary";
import { localizedAlternates } from "@/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    title: dict.gallery.eyebrow,
    description: dict.gallery.intro,
    alternates: localizedAlternates(locale, "/gallery"),
  };
}

export default async function GalleryPage() {
  const { dict } = await getDictionary();
  const v = dict.viewer;
  const black = products["elysium-black"];
  const white = products["elysium-white"];
  const blackName = dict.products.items["elysium-black"].name;
  const whiteName = dict.products.items["elysium-white"].name;
  const studioBadge = provenanceLabel("studio-render", v);

  const sections: GallerySection[] = [
    {
      title: dict.gallery.studio,
      items: [
        {
          image: "elysium-black/studio-pair",
          alt: `${blackName} — ${v.views.front}, ${v.views.collar}`,
          caption: blackName,
          badge: studioBadge,
          backdrop: black.backdrop,
          className: "md:col-span-12",
        },
        {
          image: "elysium-black/front",
          alt: `${blackName} — ${v.views.front}`,
          caption: `${blackName} · ${v.views.front}`,
          badge: studioBadge,
          backdrop: black.backdrop,
          className: "md:col-span-4",
        },
        {
          image: "elysium-black/collar",
          alt: `${blackName} — ${v.views.collar}`,
          caption: `${blackName} · ${v.views.collar}`,
          badge: studioBadge,
          backdrop: black.backdrop,
          className: "md:col-span-4",
        },
        {
          image: "elysium-white/front",
          alt: `${whiteName} — ${v.views.front}`,
          caption: whiteName,
          badge: provenanceLabel("concept-render", v),
          backdrop: white.backdrop,
          className: "md:col-span-4",
        },
      ],
    },
    {
      title: dict.gallery.details,
      items: (["embroidery", "zipper", "lining", "fabric"] as const).map((id) => ({
        image: black.views[id]!.image,
        alt: `${blackName} — ${v.views[id]}`,
        caption: v.views[id],
        badge: studioBadge,
        backdrop: black.backdrop,
        native: true,
        className: "col-span-1 md:col-span-3",
      })),
    },
  ];

  return (
    <section className="container-luxe pt-10 pb-28 md:pt-16">
      <div className="type-eyebrow flex items-center gap-4 border-b border-border pb-4 text-muted-foreground">
        <span className="text-foreground tabular-nums">05</span>
        <span aria-hidden className="h-px w-8 bg-border-strong" />
        <span>{dict.gallery.eyebrow}</span>
      </div>
      <Reveal className="grid gap-8 py-16 md:py-24 lg:grid-cols-12">
        <h1 className="type-display-xl lg:col-span-7">{dict.gallery.title}</h1>
        <p className="type-lead self-end text-muted-foreground lg:col-span-4 lg:col-start-9">{dict.gallery.intro}</p>
      </Reveal>

      <GalleryGrid sections={sections} labels={v} />

      <section className="mt-20 md:mt-28">
        <h2 className="type-eyebrow border-b border-border pb-4 text-muted-foreground">{dict.gallery.campaign}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-12">
          {["md:col-span-7 aspect-[4/5] md:aspect-[16/10]", "md:col-span-5 aspect-[4/5]"].map((cls, i) => (
            <div key={i} className={`tone-graphite relative flex items-end p-6 ${cls}`}>
              <span aria-hidden className="absolute inset-4 border border-white/10" />
              <p className="type-eyebrow relative text-[0.625rem] text-white/55">{dict.gallery.forthcoming}</p>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
