/**
 * Central brand & runtime configuration for ELYSIUM.
 * Values here are safe to import from both server and client code.
 */

export type IntroMode =
  /** Play on every full page load. */
  | "always"
  /** Play once per browser session. */
  | "session"
  /** Play only on the very first visit; remembered in localStorage (default). */
  | "first-visit"
  /** Never play. */
  | "never";

export const siteConfig = {
  name: "ELYSIUM",
  manifesto: "ELYSIUM was not born in a boardroom. It was born from ambition.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  established: 2026,
  intro: {
    mode: "first-visit" satisfies IntroMode as IntroMode,
    /** Bump to replay the intro for everyone after a rebrand/campaign launch. */
    version: 2,
    /**
     * Optional professionally produced scene (e.g. a person watering the
     * sakura), shown beside the branch in the full intro. `null` until real
     * footage exists — never replaced by a drawn or generated stand-in.
     */
    sceneVideo: null as { src: string; poster: string; type: string } | null,
  },
} as const;

/** Cookie & storage keys are versioned with the brand prefix to avoid collisions. */
export const storageKeys = {
  theme: "elysium-theme",
  intro: "elysium-intro",
} as const;

export const cookieNames = {
  locale: "elysium_locale",
  currency: "elysium_currency",
  suggestedCurrency: "elysium_currency_suggested",
} as const;

export const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
