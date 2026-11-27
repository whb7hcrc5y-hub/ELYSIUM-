/**
 * Photography registry — the single place where campaign & product imagery is
 * wired in. Each slot declares its intrinsic size and a tone used for the
 * placeholder until a real photograph is delivered.
 *
 * To publish a photograph: put the file in /public/media/<folder>/ and set
 * `src` (e.g. "/media/campaign/hero-main.jpg"). Nothing else needs to change.
 */
export type MediaTone = "wine" | "ink" | "bone" | "stone" | "blush";

export interface MediaSlot {
  /** Public path of the photograph, or null while it is being produced. */
  src: string | null;
  width: number;
  height: number;
  tone: MediaTone;
  /** CSS object-position for art direction, e.g. "50% 30%". */
  focus?: string;
}

export const media = {
  "hero-main": { src: null, width: 1600, height: 2000, tone: "wine" },
  "hero-detail": { src: null, width: 900, height: 1200, tone: "bone" },
  "strip-01": { src: null, width: 900, height: 1200, tone: "ink" },
  "strip-02": { src: null, width: 1200, height: 1500, tone: "bone" },
  "strip-03": { src: null, width: 1000, height: 1500, tone: "stone" },
  "strip-04": { src: null, width: 1200, height: 1200, tone: "wine" },
  "strip-05": { src: null, width: 900, height: 1200, tone: "blush" },
  "strip-06": { src: null, width: 1200, height: 1500, tone: "ink" },
  "collection-ambition": { src: null, width: 1600, height: 2000, tone: "ink" },
  "collection-nocturne": { src: null, width: 1200, height: 1600, tone: "wine" },
  "collection-atelier-blanc": { src: null, width: 1600, height: 1280, tone: "bone" },
  "collection-hanami": { src: null, width: 1200, height: 1500, tone: "blush" },
} as const satisfies Record<string, MediaSlot>;

export type MediaId = keyof typeof media;
