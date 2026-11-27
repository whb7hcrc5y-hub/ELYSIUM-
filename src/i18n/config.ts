/**
 * Locale registry. English is the primary market language and the fallback.
 * Adding a locale: add it here, create `dictionaries/<code>.ts`, register it in
 * `get-dictionary.ts`. TypeScript will flag any missing translation keys.
 */
export const locales = ["en", "ru", "fr", "es", "it"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeMeta: Record<Locale, { nativeName: string; htmlLang: string; intl: string }> = {
  en: { nativeName: "English", htmlLang: "en", intl: "en-GB" },
  ru: { nativeName: "Русский", htmlLang: "ru", intl: "ru-RU" },
  fr: { nativeName: "Français", htmlLang: "fr", intl: "fr-FR" },
  es: { nativeName: "Español", htmlLang: "es", intl: "es-ES" },
  it: { nativeName: "Italiano", htmlLang: "it", intl: "it-IT" },
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}
