import type { Dictionary } from "@/i18n/dictionaries/en";
import type { MediaId } from "./media";

export type CollectionSlug = keyof Dictionary["home"]["collections"]["items"];

/** Featured collections on the home page, in editorial order. */
export const featuredCollections: ReadonlyArray<{ slug: CollectionSlug; index: string; media: MediaId }> = [
  { slug: "ambition", index: "01", media: "collection-ambition" },
  { slug: "nocturne", index: "02", media: "collection-nocturne" },
  { slug: "atelier-blanc", index: "03", media: "collection-atelier-blanc" },
  { slug: "hanami", index: "04", media: "collection-hanami" },
];

export const stripFrames: ReadonlyArray<MediaId> = [
  "strip-01",
  "strip-02",
  "strip-03",
  "strip-04",
  "strip-05",
  "strip-06",
];
