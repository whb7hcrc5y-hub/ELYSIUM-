import type { Money } from "@/lib/currency/money";
import type { ImageId } from "./images.generated";

/**
 * Product registry. Everything the product page and the viewer need is
 * declared here, so new photography or a 3D model is a data change only.
 *
 * Asset status (see docs/PRODUCT-ASSETS.md):
 * - ELYSIUM Black: studio image supplied by the design team (stage 3) —
 *   two collar presentations; views and details are native-resolution crops
 *   of it (scripts/process-images.mjs). The source is a generated image, so
 *   it is labelled "Studio render" until photography replaces it.
 * - ELYSIUM White: retouched concept render (scripts/retouch-concepts.py).
 * - Back/side views, editorial campaign, 360°, GLB and zipper states are
 *   still to be produced; their slots are absent / `null`.
 */

export const productSlugs = ["elysium-black", "elysium-white"] as const;
export type ProductSlug = (typeof productSlugs)[number];

export const viewIds = [
  "front",
  "collar",
  "back",
  "left",
  "right",
  "embroidery",
  "zipper",
  "lining",
  "fabric",
] as const;
export type ViewId = (typeof viewIds)[number];

export interface ProductImage {
  /** Image in the generated manifest (sizes, AVIF/WebP, lossless source). */
  image: ImageId;
  /** Honest provenance, shown to customers when not a photograph. */
  kind: "photograph" | "studio-render" | "concept-render";
}

/** Normalised point of interest on a view image (0–1), plus target zoom. */
export interface Hotspot {
  id: "embroidery" | "lining" | "zipper";
  view: ViewId;
  x: number;
  y: number;
  zoom: number;
  /** Same detail on the 3D model (model space), when a model exists. */
  position3d?: [number, number, number];
}

/** 36–72 frames per row; several rows allow vertical viewing angles. */
export interface TurntableSequence {
  /** Frame URLs, row-major: rows × framesPerRow. */
  frames: string[];
  framesPerRow: number;
  rows: number;
  width: number;
  height: number;
}

export interface ProductModel {
  /** GLB/GLTF, loaded only when the customer opens the 3D view. */
  src: string;
  poster?: string;
  /** Name of an animation clip that opens the zipper (0 = closed, end = open). */
  zipperClip?: string;
}

/** Professionally shot garment states from closed (0) to fully open (last). */
export interface ZipperSequence {
  frames: string[];
  width: number;
  height: number;
  /** Zipper path on the image, normalised: x and the y range the pull travels. */
  track: { x: number; from: number; to: number };
}

export interface Product {
  slug: ProductSlug;
  views: Partial<Record<ViewId, ProductImage>>;
  /** Shown on hover in product cards (a second angle), when available. */
  hoverView?: ViewId;
  turntable: TurntableSequence | null;
  model: ProductModel | null;
  zipper: ZipperSequence | null;
  hotspots: Hotspot[];
  /** Approved retail price in the base currency (BYN); null = not announced. */
  price: Money | null;
  /** Background of the product images, so frames blend seamlessly. */
  backdrop: string;
  /** Swatch colours for UI accents. */
  swatch: { exterior: string; lining: string; embroidery: string };
}

/** Approved retail price, both colourways: 297,40 BYN. */
const RETAIL_PRICE: Money = { amountMinor: 29740, currency: "BYN" };

export const products: Record<ProductSlug, Product> = {
  "elysium-black": {
    slug: "elysium-black",
    views: {
      front: { image: "elysium-black/front", kind: "studio-render" },
      collar: { image: "elysium-black/collar", kind: "studio-render" },
      embroidery: { image: "elysium-black/embroidery", kind: "studio-render" },
      zipper: { image: "elysium-black/zipper", kind: "studio-render" },
      lining: { image: "elysium-black/lining", kind: "studio-render" },
      fabric: { image: "elysium-black/fabric", kind: "studio-render" },
    },
    hoverView: "collar",
    turntable: null,
    model: null,
    zipper: null,
    hotspots: [
      { id: "embroidery", view: "front", x: 0.73, y: 0.2, zoom: 2.6 },
      { id: "zipper", view: "front", x: 0.5, y: 0.1, zoom: 2.6 },
      { id: "lining", view: "collar", x: 0.51, y: 0.15, zoom: 2.6 },
    ],
    price: RETAIL_PRICE,
    backdrop: "#ffffff",
    swatch: { exterior: "#0d0b0c", lining: "#c48e9c", embroidery: "#ec8fac" },
  },
  "elysium-white": {
    slug: "elysium-white",
    views: {
      front: { image: "elysium-white/front", kind: "concept-render" },
    },
    turntable: null,
    model: null,
    zipper: null,
    hotspots: [
      { id: "embroidery", view: "front", x: 0.78, y: 0.22, zoom: 2.4 },
      { id: "lining", view: "front", x: 0.495, y: 0.1, zoom: 2.2 },
      { id: "zipper", view: "front", x: 0.495, y: 0.45, zoom: 2.2 },
    ],
    price: RETAIL_PRICE,
    backdrop: "#2a2a2a",
    swatch: { exterior: "#f3f1ee", lining: "#d41f30", embroidery: "#c8202f" },
  },
};

export function isProductSlug(value: string): value is ProductSlug {
  return (productSlugs as readonly string[]).includes(value);
}
