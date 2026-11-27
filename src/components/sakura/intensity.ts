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
  full: { desktop: 26, mobile: 13 },
  calm: { desktop: 12, mobile: 7 },
  subtle: { desktop: 6, mobile: 4 },
};
