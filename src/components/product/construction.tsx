"use client";

import { ArrowUpRight } from "lucide-react";
import type { Hotspot, Product, ViewId } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** Ask the product viewer on this page to show a detail (see ProductViewer). */
export type InspectDetail = { hotspot?: Hotspot["id"]; view?: ViewId };
export const INSPECT_EVENT = "elysium:inspect";

const ORDER = ["collar", "embroidery", "lining", "zip", "waist"] as const;

/**
 * Garment construction, told as a short numbered story. Where a feature can
 * be seen on the current images, "Show on the garment" drives the viewer.
 */
export function Construction({
  product,
  labels,
}: {
  product: Product;
  labels: Dictionary["products"]["construction"];
}) {
  const targetFor = (key: (typeof ORDER)[number]): InspectDetail | null => {
    if (key === "collar") return product.views.collar ? { view: "collar" } : null;
    const id = key === "zip" ? "zipper" : key === "waist" ? null : key;
    return id && product.hotspots.some((h) => h.id === id) ? { hotspot: id } : null;
  };

  return (
    <section className="container-luxe border-t border-border py-16 md:py-24" aria-labelledby="construction-title">
      <h2 id="construction-title" className="type-eyebrow text-subtle-foreground">
        {labels.title}
      </h2>
      <ol className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
        {ORDER.map((key, i) => {
          const item = labels.items[key];
          const target = targetFor(key);
          return (
            <li key={key} className="border-t border-border-strong pt-5">
              <span className="font-display text-lg text-accent-text italic">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="type-heading mt-3">{item.title}</h3>
              <p className="type-body mt-3 text-muted-foreground">{item.text}</p>
              {target && (
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent<InspectDetail>(INSPECT_EVENT, { detail: target }))
                  }
                  className="type-eyebrow link-luxe mt-5 text-[0.625rem]"
                >
                  {labels.show}
                  <ArrowUpRight className="size-3" strokeWidth={1.25} aria-hidden />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
