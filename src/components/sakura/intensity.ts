import { stripLocale } from "@/i18n/paths";

export type SakuraIntensity = "full" | "calm" | "subtle";

/** Full on the home page, quieter on content pages, minimal in the catalog. */
export function intensityForPath(pathname: string): SakuraIntensity {
  const path = stripLocale(pathname);
  if (path === "/") return "full";
  if (path.startsWith("/catalog") || path.startsWith("/search")) return "subtle";
  return "calm";
}

export const petalBudget: Record<SakuraIntensity, { desktop: number; mobile: number }> = {
  full: { desktop: 18, mobile: 10 },
  calm: { desktop: 9, mobile: 6 },
  subtle: { desktop: 4, mobile: 3 },
};
