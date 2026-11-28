import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import { fontVariables } from "../fonts";
import "../globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { IntroSplash } from "@/components/brand/intro-splash";
import { SakuraLayer } from "@/components/sakura/sakura-layer";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { InstallHint } from "@/components/app/install-hint";
import { ServiceWorkerRegistrar } from "@/components/app/service-worker";
import { Soundscape } from "@/components/app/soundscape";
import { BackToTop } from "@/components/ui/back-to-top";
import { LuxeCursor } from "@/components/ui/luxe-cursor";
import { siteConfig } from "@/config/site";
import { localeMeta, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { introInitScript } from "@/lib/intro/policy";
import { quietInitScript } from "@/lib/modes/modes";
import { themeInitScript } from "@/lib/theme/theme";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: dict.meta.title, template: `%s — ${siteConfig.name}` },
    description: dict.meta.description,
    applicationName: siteConfig.name,
    // Static file (public/) so it works for both server and static builds.
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    },
    appleWebApp: { capable: true, title: siteConfig.name, statusBarStyle: "default" },
    formatDetection: { telephone: false },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: dict.meta.title,
      description: dict.meta.description,
      locale: localeMeta[locale].intl.replace("-", "_"),
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0909" },
  ],
};

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const { locale, dict } = await getDictionary();

  return (
    <html
      lang={localeMeta[locale].htmlLang}
      data-theme="light"
      data-scroll-behavior="smooth"
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + quietInitScript + introInitScript }} />
      </head>
      <body className="min-h-dvh">
        <AppProviders locale={locale}>
          <a
            href="#main"
            className="type-eyebrow sr-only z-[100] bg-background px-4 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            {dict.header.home}
          </a>
          <IntroSplash skipLabel={dict.intro.skip} tagline={dict.intro.tagline} />
          <SakuraLayer />
          <div className="relative z-10 flex min-h-dvh flex-col">
            <SiteHeader labels={dict.header} modes={dict.modes} bag={dict.bag} />
            <main id="main" className="flex-1">
              {/* Route changes crossfade (View Transitions API, no-op where unsupported). */}
              <ViewTransition default="page">{children}</ViewTransition>
            </main>
            <SiteFooter dict={dict} locale={locale} />
          </div>
          <BottomNav label={dict.nav.label} items={dict.nav.items} />
          <BackToTop label={dict.ui.backToTop} />
          <LuxeCursor labels={dict.cursor} />
          <Soundscape />
          <InstallHint t={dict.install} />
          <ServiceWorkerRegistrar />
        </AppProviders>
      </body>
    </html>
  );
}
