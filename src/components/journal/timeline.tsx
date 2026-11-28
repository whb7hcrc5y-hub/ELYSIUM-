import { Reveal } from "@/components/ui/reveal";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** Collection timeline — only confirmed milestones; the next chapter is marked as in preparation. */
export function Timeline({ labels }: { labels: Dictionary["journal"] }) {
  return (
    <section aria-labelledby="timeline-title" className="mt-24 md:mt-32">
      <h2 id="timeline-title" className="type-eyebrow border-b border-border pb-4 text-muted-foreground">
        {labels.timelineTitle}
      </h2>
      <ol className="relative mt-12 grid gap-12 md:grid-cols-3 md:gap-10">
        <span aria-hidden className="absolute top-[0.4rem] right-0 left-0 hidden h-px bg-border-strong md:block" />
        {labels.timeline.map((item, i) => (
          <Reveal as="li" key={item.title} delay={i * 0.1} className="relative">
            <span
              aria-hidden
              className={`relative block size-3.5 rounded-full border ${i === labels.timeline.length - 1 ? "border-border-strong bg-background" : "border-accent-text bg-accent-text"}`}
            />
            <p className="type-eyebrow mt-6 text-accent-text">{item.when}</p>
            <h3 className="type-heading mt-3">{item.title}</h3>
            <p className="type-body mt-3 max-w-[30ch] text-muted-foreground">{item.text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
