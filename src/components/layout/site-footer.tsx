import Link from "next/link";
import { Emblem } from "@/components/brand/emblem";
import { ReplayIntroButton } from "@/components/brand/replay-intro";
import { primaryNavigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizePath } from "@/i18n/paths";
import { QuietToggle, SoundToggle } from "./mode-toggles";
import { CurrencySelect, LocaleSelect, ThemeToggle } from "./preference-controls";

export function SiteFooter({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const t = dict.footer;

  return (
    <footer className="tone-graphite ambient ambient-clip relative border-t border-border pb-[calc(var(--nav-h)+env(safe-area-inset-bottom)+2.5rem)] md:pb-32">
      <div className="container-luxe pt-16 md:pt-24">
        <p
          aria-hidden
          className="wordmark-wave font-wordmark text-[clamp(3rem,17.6vw,20rem)] leading-[0.85] tracking-[0.04em] select-none"
        >
          ELYSIUM
        </p>

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5">
            <Emblem variant="framed" className="mb-6 w-12" />
            <p className="font-display text-2xl leading-snug">{t.tagline}</p>
            <p lang="en" className="type-body mt-4 max-w-[38ch] text-muted-foreground italic">
              “{siteConfig.manifesto}”
            </p>
          </div>

          <nav aria-label={t.maison} className="md:col-span-2">
            <p className="type-eyebrow text-subtle-foreground">{t.maison}</p>
            <ul className="mt-5 space-y-3">
              <li>
                <Link href={`${localizePath(locale)}#collections`} className="type-body link-luxe">
                  {dict.header.collections}
                </Link>
              </li>
              <li>
                <Link href={`${localizePath(locale)}#maison`} className="type-body link-luxe">
                  {dict.header.maison}
                </Link>
              </li>
              <li>
                <Link href={localizePath(locale, "/gallery")} className="type-body link-luxe">
                  {dict.header.gallery}
                </Link>
              </li>
              <li>
                <Link href={localizePath(locale, "/journal")} className="type-body link-luxe">
                  {dict.header.journal}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label={t.services} className="md:col-span-2">
            <p className="type-eyebrow text-subtle-foreground">{t.services}</p>
            <ul className="mt-5 space-y-3">
              {primaryNavigation.map((item) => (
                <li key={item.key}>
                  <Link href={localizePath(locale, item.href)} className="type-body link-luxe">
                    {dict.nav.items[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="type-eyebrow text-subtle-foreground">{t.preferences}</p>
            <div className="mt-4 divide-y divide-border border-y border-border">
              <LocaleSelect label={dict.header.language} className="justify-between py-3" />
              <CurrencySelect label={dict.header.currency} className="justify-between py-3" />
              <div className="flex items-center justify-between py-1">
                <span className="type-eyebrow text-subtle-foreground">{dict.header.theme}</span>
                <ThemeToggle labels={dict.header} showLabel className="py-2" />
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="type-eyebrow text-subtle-foreground">{dict.modes.quiet}</span>
                <QuietToggle labels={dict.modes} showLabel className="py-2" />
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="type-eyebrow text-subtle-foreground">{dict.modes.sound}</span>
                <SoundToggle labels={dict.modes} showLabel className="py-2" />
              </div>
            </div>
          </div>
        </div>

        <div className="type-caption mt-16 flex flex-col gap-2 border-t border-border pt-6 text-subtle-foreground sm:flex-row sm:justify-between">
          <span>
            © {siteConfig.established} {siteConfig.name}. {t.rights}
          </span>
          <span className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <ReplayIntroButton
              label={dict.ui.replayIntro}
              className="type-caption link-luxe text-subtle-foreground hover:text-foreground"
            />
            <span className="type-eyebrow">{dict.intro.tagline}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
