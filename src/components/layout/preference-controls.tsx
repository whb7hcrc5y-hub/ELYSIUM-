"use client";

import { ChevronDown, Moon, Sun } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useId } from "react";
import { cookieNames } from "@/config/site";
import { isLocale, localeMeta, locales } from "@/i18n/config";
import { switchLocalePath } from "@/i18n/paths";
import { currencyCodes, isCurrency } from "@/lib/currency/config";
import { currencySymbol } from "@/lib/currency/money";
import { writeCookie } from "@/lib/cookies/client";
import { cn } from "@/lib/cn";
import { setCurrency, useCurrency } from "@/components/providers/currency-store";
import { useLocale } from "@/components/providers/locale-context";
import { setTheme, useTheme } from "@/components/providers/theme-store";

function SelectShell({
  label,
  hideLabel,
  children,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  children: (id: string) => React.ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <label htmlFor={id} className={cn("type-eyebrow text-subtle-foreground", hideLabel && "sr-only")}>
        {label}
      </label>
      <div className="relative inline-flex items-center">
        {children(id)}
        <ChevronDown aria-hidden className="pointer-events-none absolute right-0 size-3 opacity-60" strokeWidth={1.5} />
      </div>
    </div>
  );
}

const selectClass =
  "type-eyebrow cursor-pointer appearance-none bg-transparent py-1 pr-5 text-foreground outline-none transition-colors hover:text-accent-text [&>option]:bg-background [&>option]:text-foreground";

export function LocaleSelect({
  label,
  hideLabel,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <SelectShell label={label} hideLabel={hideLabel} className={className}>
      {(id) => (
        <select
          id={id}
          className={selectClass}
          value={locale}
          onChange={(event) => {
            const next = event.target.value;
            if (!isLocale(next) || next === locale) return;
            writeCookie(cookieNames.locale, next);
            router.push(switchLocalePath(pathname, next) + window.location.hash, { scroll: false });
          }}
        >
          {locales.map((code) => (
            <option key={code} value={code}>
              {localeMeta[code].nativeName}
            </option>
          ))}
        </select>
      )}
    </SelectShell>
  );
}

export function CurrencySelect({
  label,
  hideLabel,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const currency = useCurrency();

  return (
    <SelectShell label={label} hideLabel={hideLabel} className={className}>
      {(id) => (
        <select
          id={id}
          className={selectClass}
          value={currency}
          onChange={(event) => {
            if (isCurrency(event.target.value)) setCurrency(event.target.value);
          }}
        >
          {currencyCodes.map((code) => {
            const symbol = currencySymbol(code, localeMeta[locale].intl);
            return (
              <option key={code} value={code}>
                {symbol === code ? code : `${code} ${symbol}`}
              </option>
            );
          })}
        </select>
      )}
    </SelectShell>
  );
}

export function ThemeToggle({
  labels,
  showLabel,
  className,
}: {
  labels: { toggleTheme: string; light: string; dark: string };
  showLabel?: boolean;
  className?: string;
}) {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={labels.toggleTheme}
      aria-pressed={theme === "dark"}
      className={cn(
        "inline-flex items-center gap-2 text-foreground transition-colors duration-500 hover:text-accent-text",
        !showLabel && "size-10 justify-center",
        className,
      )}
    >
      <Icon className="size-4" strokeWidth={1.25} aria-hidden />
      {showLabel && <span className="type-eyebrow">{theme === "dark" ? labels.dark : labels.light}</span>}
    </button>
  );
}
