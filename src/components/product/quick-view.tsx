"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Eye, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { viewIds, type Product, type ViewId } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { Lightbox } from "@/components/gallery/lightbox";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { provenanceLabel } from "./provenance";
import { PriceTag } from "./price-tag";
import { WishlistButton } from "./wishlist-button";

interface QuickViewProps {
  product: Product;
  copy: Dictionary["products"]["items"][Product["slug"]];
  labels: Pick<
    Dictionary["products"],
    "quickView" | "viewPiece" | "priceTba" | "availability" | "save" | "saved" | "colour"
  >;
  viewer: Dictionary["viewer"];
  href: string;
  className?: string;
}

/** Inspect a piece without leaving the catalogue: images, price, save, open. */
export function QuickView({ product, copy, labels, viewer, href, className }: QuickViewProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<ViewId>("front");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const views = viewIds.filter((id) => product.views[id]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const trigger = triggerRef.current;
    document.documentElement.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && lightbox === null) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      trigger?.focus();
    };
  }, [lightbox, open]);

  const current = product.views[view] ?? product.views.front;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "type-eyebrow inline-flex items-center gap-2 bg-white/85 px-4 py-2.5 text-[0.625rem] text-[#120d0e] backdrop-blur-md transition-colors duration-500 hover:bg-white",
          className,
        )}
      >
        <Eye className="size-3.5" strokeWidth={1.25} aria-hidden />
        {labels.quickView}
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="qv"
                className="fixed inset-0 z-[250] flex items-end justify-center sm:items-center sm:p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="absolute inset-0 bg-[#070606]/70 backdrop-blur-[3px]" onClick={() => setOpen(false)} />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${labels.quickView}: ${copy.name}`}
                  className="tone-graphite relative grid max-h-[92dvh] w-full max-w-5xl overflow-y-auto sm:grid-cols-2"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="relative" style={{ background: product.backdrop }}>
                    {current && (
                      <button
                        type="button"
                        className="relative block w-full cursor-zoom-in"
                        style={{ aspectRatio: "4 / 5" }}
                        onClick={() => setLightbox(Math.max(0, views.indexOf(view)))}
                        aria-label={viewer.expand}
                      >
                        <ResponsiveImage
                          id={current.image}
                          alt={copy.name}
                          fill
                          fit="contain"
                          sizes="(min-width: 640px) 480px, 100vw"
                        />
                      </button>
                    )}
                    {current && provenanceLabel(current.kind, viewer) && (
                      <span className="type-eyebrow pointer-events-none absolute top-3 left-3 rounded-full bg-black/45 px-3 py-1.5 text-[0.5625rem] text-white/75 backdrop-blur-md">
                        {provenanceLabel(current.kind, viewer)}
                      </span>
                    )}
                    {views.length > 1 && (
                      <ul className="absolute right-3 bottom-3 left-3 scrollbar-none flex gap-1.5 overflow-x-auto">
                        {views.map((id) => (
                          <li key={id} className="shrink-0">
                            <button
                              type="button"
                              onClick={() => setView(id)}
                              aria-label={viewer.views[id]}
                              aria-pressed={view === id}
                              className={cn(
                                "relative block h-12 w-10 overflow-hidden border bg-white transition-opacity",
                                view === id ? "border-[#120d0e]" : "border-black/10 opacity-70 hover:opacity-100",
                              )}
                            >
                              <ResponsiveImage id={product.views[id]!.image} alt="" fill sizes="40px" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex flex-col p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                      <p className="type-eyebrow text-accent-text">{copy.line}</p>
                      <button
                        ref={closeRef}
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label={viewer.close}
                        className="-mt-2 -mr-2 inline-flex size-10 items-center justify-center"
                      >
                        <X className="size-4" strokeWidth={1.25} aria-hidden />
                      </button>
                    </div>
                    <h2 className="type-display-m mt-3">{copy.name}</h2>
                    <div className="mt-4 flex items-center gap-3">
                      <PriceTag price={product.price} tbaLabel={labels.priceTba} className="type-body" />
                      <span aria-hidden className="h-px w-6 bg-border-strong" />
                      <span className="type-eyebrow text-[0.625rem] text-muted-foreground">{labels.availability}</span>
                    </div>
                    <p className="type-body mt-6 text-muted-foreground">{copy.description}</p>
                    <div className="mt-auto flex flex-col gap-3 pt-8">
                      <WishlistButton slug={product.slug} labels={labels} variant="full" />
                      <Link
                        href={href}
                        className="type-eyebrow press inline-flex items-center justify-center gap-3 bg-foreground px-6 py-4 text-background transition-colors duration-500 hover:bg-accent hover:text-white"
                      >
                        {labels.viewPiece}
                        <ArrowUpRight className="size-3.5" strokeWidth={1.25} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
      <Lightbox
        items={views.map((id) => ({
          image: product.views[id]!.image,
          alt: `${copy.name} — ${viewer.views[id]}`,
          caption: viewer.views[id],
          badge: provenanceLabel(product.views[id]!.kind, viewer),
        }))}
        index={lightbox}
        onClose={() => setLightbox(null)}
        labels={viewer}
      />
    </>
  );
}
