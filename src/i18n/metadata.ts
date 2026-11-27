import type { Metadata } from "next";
import { localeMeta, locales, type Locale } from "./config";
import { localizePath } from "./paths";

/** Canonical + hreflang alternates for a locale-agnostic path. */
export function localizedAlternates(locale: Locale, path: string = "/"): Metadata["alternates"] {
  return {
    canonical: localizePath(locale, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [localeMeta[l].htmlLang, localizePath(l, path)])),
      "x-default": localizePath("en", path),
    },
  };
}
