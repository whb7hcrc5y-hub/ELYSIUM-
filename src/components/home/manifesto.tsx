import { siteConfig } from "@/config/site";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { Reveal } from "@/components/ui/reveal";

export function Manifesto({ dict }: { dict: Dictionary }) {
  const t = dict.home.manifesto;
  // The manifesto is the brand's signature and stays in its original English.
  const [first, ...rest] = siteConfig.manifesto.split(". ");
  const second = rest.join(". ");

  return (
    <section className="container-luxe py-24 md:py-40">
      <div className="grid gap-y-12 lg:grid-cols-12 lg:gap-x-10">
        <Reveal className="lg:col-span-2">
          <p className="type-eyebrow flex items-center gap-4 text-muted-foreground">
            <span aria-hidden className="h-px w-8 bg-accent-text" />
            {t.label}
          </p>
        </Reveal>
        <div className="lg:col-span-10">
          <Reveal>
            <blockquote lang="en" className="type-display-l max-w-[18ch] text-balance">
              <span className="block">{first}.</span>
              <span className="mt-2 block text-accent-text italic">{second}</span>
            </blockquote>
          </Reveal>
          {t.translation && (
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-[40ch] font-display text-xl text-muted-foreground italic md:text-2xl">
                {t.translation}
              </p>
            </Reveal>
          )}
          <Reveal delay={0.2} className="mt-14 grid gap-8 md:mt-20 md:grid-cols-10">
            <p className="type-lead text-muted-foreground md:col-span-5 md:col-start-5">{t.body}</p>
            <p className="type-eyebrow text-foreground md:col-span-5 md:col-start-5">— {t.signature}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
