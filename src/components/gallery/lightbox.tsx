"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ImageId } from "@/content/images.generated";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { ImageStage } from "@/components/product-viewer/image-stage";
import type { StageHandle } from "@/components/product-viewer/types";

export interface LightboxItem {
  image: ImageId;
  alt: string;
  caption?: string;
  /** Provenance badge, e.g. "Studio render". */
  badge?: string;
}

interface LightboxProps {
  items: LightboxItem[];
  /** Open at this index; null = closed. */
  index: number | null;
  onClose: () => void;
  labels: Dictionary["viewer"];
}

/**
 * Full-screen gallery with deep zoom. Paging: arrows, keyboard, swipe.
 * Zoom: wheel, pinch, double-tap, buttons; drag to move. Esc closes.
 * Rendered in a portal above everything; focus returns on close.
 */
export function Lightbox({ items, index, onClose, labels }: LightboxProps) {
  const open = index !== null;
  const [current, setCurrent] = useState(index ?? 0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const [zoomed, setZoomed] = useState(false);
  const stageRef = useRef<StageHandle>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Re-sync when opened at a new index (render-time adjustment, no effect).
  const [openedAt, setOpenedAt] = useState(index);
  if (index !== openedAt) {
    setOpenedAt(index);
    if (index !== null) {
      setCurrent(index);
      setZoomed(false);
    }
  }

  const go = useCallback(
    (step: 1 | -1) => {
      if (items.length < 2) return;
      setDirection(step);
      setZoomed(false);
      setCurrent((c) => (c + step + items.length) % items.length);
    },
    [items.length],
  );

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.documentElement.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      previous?.focus?.();
    };
  }, [go, onClose, open]);

  if (typeof document === "undefined") return null;
  const item = items[current];
  const tool =
    "inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors duration-500 hover:border-white/50 hover:text-white";

  return createPortal(
    <AnimatePresence>
      {open && item && (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={labels.gallery}
          className="fixed inset-0 z-[300] flex flex-col bg-[#070606] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <p className="type-eyebrow flex min-w-0 items-center gap-3 text-[0.625rem] text-white/60">
              <span className="tabular-nums">
                {labels.counter.replace("{current}", String(current + 1)).replace("{total}", String(items.length))}
              </span>
              {item.caption && <span className="truncate text-white/80">{item.caption}</span>}
              {item.badge && (
                <span className="hidden rounded-full border border-white/15 px-2.5 py-1 sm:inline">{item.badge}</span>
              )}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className={cn(tool, "hidden sm:inline-flex")}
                onClick={() => stageRef.current?.zoomBy(1.5)}
                aria-label={labels.zoomIn}
              >
                <Plus className="size-4" strokeWidth={1.25} aria-hidden />
              </button>
              <button
                type="button"
                className={cn(tool, "hidden sm:inline-flex")}
                onClick={() => stageRef.current?.zoomBy(1 / 1.5)}
                aria-label={labels.zoomOut}
              >
                <Minus className="size-4" strokeWidth={1.25} aria-hidden />
              </button>
              {zoomed && (
                <button
                  type="button"
                  className={tool}
                  onClick={() => stageRef.current?.reset()}
                  aria-label={labels.backToFull}
                >
                  <RotateCcw className="size-4" strokeWidth={1.25} aria-hidden />
                </button>
              )}
              <button ref={closeRef} type="button" className={tool} onClick={onClose} aria-label={labels.close}>
                <X className="size-4" strokeWidth={1.25} aria-hidden />
              </button>
            </div>
          </div>

          <div className="relative min-h-0 flex-1">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={current}
                custom={direction}
                className="absolute inset-0"
                initial={{ opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -60 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <ImageStage
                  ref={stageRef}
                  source={{ kind: "still", image: item.image }}
                  alt={item.alt}
                  hotspots={[]}
                  labels={labels}
                  priority
                  onScaleChange={(s) => setZoomed(s > 1.05)}
                  onSwipe={go}
                  onImageLoad={() => setLoaded((l) => (l[current] ? l : { ...l, [current]: true }))}
                />
              </motion.div>
            </AnimatePresence>
            {!loaded[current] && (
              <p
                aria-live="polite"
                className="type-eyebrow pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 text-[0.625rem] text-white/60"
              >
                <span className="size-3 animate-spin rounded-full border border-white/25 border-t-white/80 motion-reduce:animate-none" />
                {labels.loading}
              </p>
            )}
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label={labels.previous}
                  className={cn(
                    tool,
                    "absolute top-1/2 left-3 hidden -translate-y-1/2 bg-black/30 backdrop-blur-md md:inline-flex",
                  )}
                >
                  <ChevronLeft className="size-5" strokeWidth={1.25} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label={labels.next}
                  className={cn(
                    tool,
                    "absolute top-1/2 right-3 hidden -translate-y-1/2 bg-black/30 backdrop-blur-md md:inline-flex",
                  )}
                >
                  <ChevronRight className="size-5" strokeWidth={1.25} aria-hidden />
                </button>
              </>
            )}
          </div>

          {items.length > 1 && (
            <ul className="scrollbar-none flex justify-start gap-2 overflow-x-auto px-4 py-3 sm:justify-center sm:px-6">
              {items.map((it, i) => (
                <li key={`${it.image}-${i}`} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDirection(i > current ? 1 : -1);
                      setZoomed(false);
                      setCurrent(i);
                    }}
                    aria-label={it.caption ?? it.alt}
                    aria-current={i === current}
                    className={cn(
                      "relative block h-16 w-12 overflow-hidden border transition-[border-color,opacity] duration-500",
                      i === current ? "border-white opacity-100" : "border-white/15 opacity-55 hover:opacity-90",
                    )}
                  >
                    <ResponsiveImage id={it.image} alt="" fill sizes="48px" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
