import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * Primary (bottom) navigation. Order matters — it is the visual order.
 * `href` is locale-agnostic; it is prefixed with the active locale at render time.
 */
export const primaryNavigation = [
  { key: "catalog", href: "/catalog", icon: "catalog" },
  { key: "search", href: "/search", icon: "search" },
  { key: "authenticity", href: "/authenticity", icon: "authenticity" },
  { key: "account", href: "/account", icon: "account" },
] as const satisfies ReadonlyArray<{
  key: keyof Dictionary["nav"]["items"];
  href: `/${string}`;
  icon: string;
}>;

export type PrimaryNavItem = (typeof primaryNavigation)[number];
