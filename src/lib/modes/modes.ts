/**
 * Viewing modes remembered on the device:
 * - Quiet Luxury: a calmer site — no petals, no ambient motion, no cursor
 *   effects, no opening sequence. Applied before first paint (no flash).
 * - Soundscape: an optional ambient sound, OFF by default; it starts only when
 *   the visitor presses play and is never resumed automatically after a reload
 *   (see components/app/soundscape.tsx). Only the volume is remembered.
 */
export const QUIET_KEY = "elysium-quiet";

export const quietInitScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(
  QUIET_KEY,
)})==="1")document.documentElement.setAttribute("data-quiet","on")}catch(e){}})();`;
