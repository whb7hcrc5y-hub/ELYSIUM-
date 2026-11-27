import { storageKeys } from "@/config/site";

export type Theme = "light" | "dark";

export const themes: readonly Theme[] = ["light", "dark"];

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/**
 * Runs synchronously in <head> before first paint: applies the stored theme or,
 * if the visitor never chose one, the OS preference. Prevents a theme flash.
 */
export const themeInitScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem(${JSON.stringify(
  storageKeys.theme,
)});if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.setAttribute("data-theme",t);d.style.colorScheme=t}catch(e){}})();`;
