import { isLocale, type Locale } from "./config";

/** Prefix a locale-agnostic path ("/catalog") with a locale ("/fr/catalog"). */
export function localizePath(locale: Locale, path: string = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Remove the leading locale segment: "/fr/catalog" -> "/catalog". */
export function stripLocale(pathname: string): string {
  const segments = pathname.split("/");
  if (isLocale(segments[1])) {
    const rest = segments.slice(2).join("/");
    return rest ? `/${rest}` : "/";
  }
  return pathname || "/";
}

/** Swap the locale of a fully-qualified pathname, keeping the rest intact. */
export function switchLocalePath(pathname: string, next: Locale): string {
  return localizePath(next, stripLocale(pathname));
}
