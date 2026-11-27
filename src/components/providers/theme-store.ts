"use client";

import { useSyncExternalStore } from "react";
import { storageKeys } from "@/config/site";
import { isTheme, themeColors, type Theme } from "@/lib/theme/theme";

function read(): Theme {
  const value = document.documentElement.getAttribute("data-theme");
  return isTheme(value) ? value : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", themeColors[theme]));
}

export function setTheme(theme: Theme) {
  apply(theme);
  try {
    localStorage.setItem(storageKeys.theme, theme);
  } catch {
    // Storage unavailable — theme still applies for this page view.
  }
}

/** Follow OS changes only while the visitor has not chosen a theme explicitly. */
export function followSystemTheme(): () => void {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const listener = (event: MediaQueryListEvent) => {
    try {
      if (isTheme(localStorage.getItem(storageKeys.theme))) return;
    } catch {
      /* ignore */
    }
    apply(event.matches ? "dark" : "light");
  };
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export function useTheme(): Theme {
  // Server snapshot is "light"; the real value is applied pre-paint by the
  // inline script and picked up right after hydration.
  return useSyncExternalStore(subscribe, read, () => "light");
}
