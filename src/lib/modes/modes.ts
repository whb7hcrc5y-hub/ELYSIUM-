/**
 * Viewing modes remembered on the device:
 * - Quiet Luxury: a calmer site — no petals, no ambient motion, no cursor
 *   effects, no opening sequence. Applied before first paint (no flash).
 * - Soundscape: an optional ambient sound, OFF by default; it can only start
 *   after a user gesture (browser autoplay rules).
 */
export const QUIET_KEY = "elysium-quiet";
export const SOUND_KEY = "elysium-sound";

export const quietInitScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(
  QUIET_KEY,
)})==="1")document.documentElement.setAttribute("data-quiet","on")}catch(e){}})();`;
