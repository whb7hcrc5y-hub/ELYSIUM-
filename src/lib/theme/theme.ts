import { storageKeys } from "@/config/site";

export type Theme = "light" | "dark";

export const themes: readonly Theme[] = ["light", "dark"];

/** Browser chrome colour per theme (status bar, task switcher). */
export const themeColors: Record<Theme, string> = { light: "#ffffff", dark: "#0b0909" };

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/**
 * Runs synchronously in <head> before first paint: applies the stored theme or,
 * if the visitor never chose one, the OS preference. Prevents a theme flash.
 */
export const themeInitScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem(${JSON.stringify(
  storageKeys.theme,
)});if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.setAttribute("data-theme",t);d.style.colorScheme=t;var c=t==="dark"?${JSON.stringify(
  "#0b0909",
)}:${JSON.stringify("#ffffff")};document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",c)})}catch(e){}})();`;
