import { siteConfig, storageKeys } from "@/config/site";

/**
 * The intro decision runs as an inline script before first paint so that the
 * splash covers the page from the very first frame (no flash of content) and
 * returning visitors never see it flicker. It sets `data-intro="pending"` on
 * <html>; the splash component reads that flag, plays, then removes it.
 *
 * Without JavaScript the flag is never set and the splash stays hidden. If the
 * app fails to hydrate, a failsafe timer releases the page after 8 seconds.
 */
/** Dispatched (e.g. from the footer) to play the opening again on demand. */
export const REPLAY_INTRO_EVENT = "elysium:replay-intro";
const { mode, version } = siteConfig.intro;

export const introInitScript = `(function(){try{var m=${JSON.stringify(mode)},k=${JSON.stringify(
  storageKeys.intro,
)},v=${JSON.stringify(String(version))},play=false;if(m==="always")play=true;else if(m==="session")play=sessionStorage.getItem(k)!==v;else if(m==="first-visit")play=localStorage.getItem(k)!==v;if(document.documentElement.getAttribute("data-quiet")==="on")play=false;if(play){var d=document.documentElement;d.setAttribute("data-intro","pending");setTimeout(function(){if(d.getAttribute("data-intro")==="pending")d.removeAttribute("data-intro")},8000)}}catch(e){}})();`;

/** Persist that the intro was seen, according to the configured policy. */
export function markIntroSeen(): void {
  try {
    const value = String(version);
    if (mode === "session") sessionStorage.setItem(storageKeys.intro, value);
    if (mode === "first-visit") localStorage.setItem(storageKeys.intro, value);
  } catch {
    // Storage may be unavailable (private mode); the intro simply replays.
  }
}
