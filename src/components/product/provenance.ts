import type { ProductImage } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** Honest badge for images that are not photographs (shared server/client). */
export function provenanceLabel(kind: ProductImage["kind"], labels: Dictionary["viewer"]): string | undefined {
  return kind === "concept-render" ? labels.concept : kind === "studio-render" ? labels.studio : undefined;
}
