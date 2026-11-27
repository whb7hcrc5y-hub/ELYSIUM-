import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/paths";
import { Reveal } from "@/components/ui/reveal";

interface UpcomingPageProps {
  locale: Locale;
  eyebrow: string;
  title: string;
  body: string;
  status: string;
  backLabel: string;
  index: string;
}

/**
 * Honest, on-brand shell for sections whose functionality arrives in a later
 * phase. The route, navigation and metadata are real; the feature is not faked.
 */
export function UpcomingPage({ locale, eyebrow, title, body, status, backLabel, index }: UpcomingPageProps) {
  return (
    <section className="container-luxe flex min-h-[calc(100dvh-var(--header-h))] flex-col justify-between pt-10 pb-20 md:pt-16">
      <div className="type-eyebrow flex items-center gap-4 border-b border-border pb-4 text-muted-foreground">
        <span className="text-foreground tabular-nums">{index}</span>
        <span aria-hidden className="h-px w-8 bg-border-strong" />
        <span>{eyebrow}</span>
        <span className="ml-auto inline-flex items-center gap-2">
          <span aria-hidden className="size-1.5 rounded-full bg-accent-text" />
          {status}
        </span>
      </div>

      <Reveal className="py-20 md:py-28">
        <h1 className="type-display-xl max-w-[12ch] text-balance">{title}</h1>
        <p className="type-lead mt-10 max-w-[34rem] text-muted-foreground">{body}</p>
      </Reveal>

      <Link href={localizePath(locale)} className="type-eyebrow link-luxe self-start">
        <ArrowLeft className="size-3.5" strokeWidth={1.25} aria-hidden />
        {backLabel}
      </Link>
    </section>
  );
}
