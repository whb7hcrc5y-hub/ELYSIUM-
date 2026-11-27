import type { CurrencyCode } from "@/lib/currency/config";

/**
 * Product registry. Everything the product page and the viewer need is
 * declared here, so new photography or a 3D model is a data change only.
 *
 * Asset status (see docs/PRODUCT-ASSETS.md):
 * - `front` images are retouched CONCEPT RENDERS supplied by the design team
 *   (lining and embroidery colours corrected to specification). They are
 *   labelled as such in the UI and must be replaced by photography.
 * - All other views, the 360° sequence, the GLB model and the zipper
 *   sequence are still to be produced; their slots are `null`.
 */

export const productSlugs = ["elysium-black", "elysium-white"] as const;
export type ProductSlug = (typeof productSlugs)[number];

export const viewIds = ["front", "back", "left", "right", "embroidery", "lining", "fabric"] as const;
export type ViewId = (typeof viewIds)[number];

export interface ProductImage {
  src: string;
  width: number;
  height: number;
  /** Honest provenance, shown to customers when not a photograph. */
  kind: "photograph" | "concept-render";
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
  turntable: TurntableSequence | null;
  model: ProductModel | null;
  zipper: ZipperSequence | null;
  hotspots: Hotspot[];
  /** Price lists in minor units per currency; absent = not yet announced. */
  prices: Partial<Record<CurrencyCode, number>>;
  /** Swatch colours for UI accents. */
  swatch: { exterior: string; lining: string; embroidery: string };
}

export const products: Record<ProductSlug, Product> = {
  "elysium-black": {
    slug: "elysium-black",
    views: {
      front: { src: "/media/products/elysium-black/front.jpg", width: 1480, height: 1810, kind: "concept-render" },
      fabric: { src: "/media/products/elysium-black/fabric.jpg", width: 1252, height: 528, kind: "concept-render" },
    },
    turntable: null,
    model: null,
    zipper: null,
    hotspots: [
      { id: "embroidery", view: "front", x: 0.77, y: 0.215, zoom: 3.2 },
      { id: "lining", view: "front", x: 0.47, y: 0.17, zoom: 2.6 },
      { id: "zipper", view: "front", x: 0.455, y: 0.43, zoom: 2.4 },
    ],
    prices: {},
    swatch: { exterior: "#0d0b0c", lining: "#e0a9b6", embroidery: "#e7a6b5" },
  },
  "elysium-white": {
    slug: "elysium-white",
    views: {
      front: { src: "/media/products/elysium-white/front.jpg", width: 904, height: 932, kind: "concept-render" },
    },
    turntable: null,
    model: null,
    zipper: null,
    hotspots: [
      { id: "embroidery", view: "front", x: 0.78, y: 0.22, zoom: 3.2 },
      { id: "lining", view: "front", x: 0.495, y: 0.1, zoom: 2.6 },
      { id: "zipper", view: "front", x: 0.495, y: 0.45, zoom: 2.4 },
    ],
    prices: {},
    swatch: { exterior: "#f3f1ee", lining: "#6e1228", embroidery: "#b3142f" },
  },
};

export function isProductSlug(value: string): value is ProductSlug {
  return (productSlugs as readonly string[]).includes(value);
}
