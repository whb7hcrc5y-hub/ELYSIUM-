import { ResponsiveImage } from "@/components/media/responsive-image";
import { Reveal } from "@/components/ui/reveal";
import { images } from "@/content/images.generated";
import type { Dictionary } from "@/i18n/dictionaries/en";

const NUMERALS = ["I", "II", "III"];

/**
 * Brand story in three chapters. The embroidery detail is shown no larger
 * than its native resolution allows — a small, sharp print rather than a
 * large, soft one.
 */
export function Story({ dict }: { dict: Dictionary }) {
  const t = dict.home.story;
  const detail = images["elysium-black/embroidery"];

  return (
    <section className="container-luxe py-24 md:py-36">
      <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
            <Reveal>
              <p className="type-eyebrow text-muted-foreground">{t.label}</p>
              <h2 className="type-display-l mt-6 max-w-[12ch] text-balance">{t.title}</h2>
            </Reveal>
            <Reveal delay={0.15} className="mt-12">
              <figure className="w-full" style={{ maxWidth: detail.width * 1.25 }}>
                <div className="relative overflow-hidden ring-1 ring-border">
                  <ResponsiveImage
                    id="elysium-black/embroidery"
                    alt={dict.viewer.hotspots.embroidery}
                    sizes={`${Math.round(detail.width * 1.25)}px`}
                  />
                </div>
                <figcaption className="type-caption mt-3 text-muted-foreground">
                  {dict.viewer.hotspots.embroidery}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
        <ol className="space-y-20 lg:col-span-7 lg:col-start-6 lg:space-y-32 lg:pt-24">
          {t.chapters.map((chapter, i) => (
            <Reveal as="li" key={chapter.title} delay={i * 0.05}>
              <span className="font-display text-[clamp(3rem,6vw,5.5rem)] leading-none text-accent-text/80 italic">
                {NUMERALS[i]}
              </span>
              <h3 className="type-display-m mt-4">{chapter.title}</h3>
              <p className="type-lead mt-6 max-w-[36rem] text-muted-foreground">{chapter.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
