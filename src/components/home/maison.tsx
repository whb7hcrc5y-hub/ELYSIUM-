import type { Dictionary } from "@/i18n/dictionaries/en";
import { Reveal } from "@/components/ui/reveal";

const numerals = ["I", "II", "III"];

export function Maison({ dict }: { dict: Dictionary }) {
  const t = dict.home.maison;

  return (
    <section id="maison" className="scroll-mt-[var(--header-h)] bg-surface py-24 md:py-40">
      <div className="container-luxe">
        <Reveal>
          <p className="type-eyebrow text-muted-foreground">{t.label}</p>
          <h2 className="type-display-l mt-6 max-w-[16ch] text-balance">{t.title}</h2>
        </Reveal>
        <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-3 md:gap-10">
          {t.blocks.map((block, i) => (
            <Reveal key={block.title} delay={i * 0.12} className="border-t border-border-strong pt-6">
              <span className="font-display text-lg text-accent-text italic">{numerals[i]}.</span>
              <h3 className="type-heading mt-4">{block.title}</h3>
              <p className="type-body mt-4 max-w-[34ch] text-muted-foreground">{block.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
