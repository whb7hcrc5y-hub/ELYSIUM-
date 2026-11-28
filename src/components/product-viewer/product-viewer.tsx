"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Expand, Maximize2, Minimize2, Minus, Plus, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { viewIds, type Hotspot, type Product, type ViewId } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { Lightbox, type LightboxItem } from "@/components/gallery/lightbox";
import { ResponsiveImage } from "@/components/media/responsive-image";
import { INSPECT_EVENT, type InspectDetail } from "@/components/product/construction";
import { provenanceLabel } from "@/components/product/provenance";
import { ImageStage } from "./image-stage";
import type { ModelStageHandle, StageHandle } from "./types";
import { ZipperSequenceStage, ZipperTrack } from "./zipper-control";

// three.js + the GLB are fetched only when the 3D mode is opened.
const ModelStage = dynamic(() => import("./model-stage").then((m) => m.ModelStage), { ssr: false });

type Mode = "photos" | "turntable" | "model" | "zipper";

interface ProductViewerProps {
  product: Product;
  name: string;
  labels: Dictionary["viewer"];
}

function useFullscreen(target: React.RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false);
  const [native, setNative] = useState(false);

  useEffect(() => {
    const onChange = () => setActive(document.fullscreenElement === target.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [target]);

  const toggle = useCallback(async () => {
    const el = target.current;
    if (!el) return;
    if (document.fullscreenEnabled && el.requestFullscreen) {
      setNative(true);
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen().catch(() => setActive((v) => !v));
    } else {
      // iPhone Safari has no element fullscreen: use a fixed overlay instead.
      setNative(false);
      setActive((v) => !v);
    }
  }, [target]);

  useEffect(() => {
    if (!active || native) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setActive(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [active, native]);

  return { active, overlay: active && !native, toggle };
}

/**
 * Modular product viewer. The same shell drives every source:
 *   photos (zoomable stills) → 360° photo sequence → GLB model → zipper states.
 * A mode appears only when its assets exist in the product registry, so
 * dropping in a 3D model or a sequence upgrades the page without code changes.
 */
export function ProductViewer({ product, name, labels }: ProductViewerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<StageHandle>(null);
  const modelRef = useRef<ModelStageHandle>(null);
  const { active: fullscreen, overlay, toggle: toggleFullscreen } = useFullscreen(rootRef);

  const availableViews = viewIds.filter((id) => product.views[id]);
  const modes: Mode[] = [
    ...(product.turntable ? (["turntable"] as const) : []),
    "photos",
    ...(product.model ? (["model"] as const) : []),
    ...(product.zipper ? (["zipper"] as const) : []),
  ];
  const [mode, setMode] = useState<Mode>(modes[0]);
  const [view, setView] = useState<ViewId>(availableViews[0] ?? "front");
  const [zoomed, setZoomed] = useState(false);
  const [zipperOnModel, setZipperOnModel] = useState(false);
  const [zipperT, setZipperT] = useState(0);
  const pendingFocus = useRef<Hotspot | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [detail, setDetail] = useState<ViewId | null>(null);

  const image = product.views[view];
  const lightboxItems: LightboxItem[] = availableViews.map((id) => ({
    image: product.views[id]!.image,
    alt: `${name} — ${labels.views[id]}`,
    caption: labels.views[id],
    badge: provenanceLabel(product.views[id]!.kind, labels),
  }));
  const openLightbox = (id: ViewId) => setLightboxIndex(Math.max(0, availableViews.indexOf(id)));
  const onScaleChange = (s: number) => setZoomed(s > 1.05);

  // Apply a hotspot after the stage for its view has mounted.
  useEffect(() => {
    const h = pendingFocus.current;
    if (!h) return;
    pendingFocus.current = null;
    const id = requestAnimationFrame(() => stageRef.current?.focus(h));
    return () => cancelAnimationFrame(id);
  }, [mode, view]);

  const focusHotspot = (h: Hotspot) => {
    // Detail explorer: when a dedicated detail image exists, offer it too.
    setDetail(product.views[h.id as ViewId] ? (h.id as ViewId) : null);
    if (mode === "model" && h.position3d) {
      modelRef.current?.focus(h);
      return;
    }
    if (mode !== "photos" || view !== h.view) {
      pendingFocus.current = h;
      setMode("photos");
      setView(h.view);
      return;
    }
    stageRef.current?.focus(h);
  };

  // Construction notes elsewhere on the page can ask the viewer to show a detail.
  const inspectRef = useRef<(detail: InspectDetail) => void>(() => {});
  useEffect(() => {
    inspectRef.current = (detail) => {
      rootRef.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "center",
      });
      const hotspot = detail.hotspot && product.hotspots.find((h) => h.id === detail.hotspot);
      if (hotspot) focusHotspot(hotspot);
      else if (detail.view && product.views[detail.view]) {
        setDetail(null);
        setMode("photos");
        setView(detail.view);
      }
    };
  });
  useEffect(() => {
    const onInspect = (event: Event) => inspectRef.current((event as CustomEvent<InspectDetail>).detail);
    window.addEventListener(INSPECT_EVENT, onInspect);
    return () => window.removeEventListener(INSPECT_EVENT, onInspect);
  }, []);

  const active = mode === "model" ? modelRef : stageRef;
  const toolButton =
    "inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white/85 backdrop-blur-md transition-colors duration-500 hover:border-white/50 hover:text-white";

  return (
    <div
      ref={rootRef}
      className={cn(
        "tone-graphite flex flex-col",
        overlay && "fixed inset-0 z-[150] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
        fullscreen && !overlay && "h-full",
      )}
      aria-label={`${labels.label}: ${name}`}
      role="region"
    >
      <div
        className={cn(
          "relative overflow-hidden",
          mode !== "photos" && "bg-[radial-gradient(120%_90%_at_50%_30%,#2b2224_0%,#151112_55%,#0d0a0b_100%)]",
          fullscreen ? "flex-1" : "h-[min(64svh,44rem)] lg:h-[min(66vh,52rem)]",
        )}
        style={mode === "photos" ? { background: product.backdrop } : undefined}
      >
        {mode === "model" && product.model ? (
          <ModelStage ref={modelRef} model={product.model} labels={labels} onZipperAvailable={setZipperOnModel} />
        ) : mode === "zipper" && product.zipper ? (
          <ZipperSequenceStage
            sequence={product.zipper}
            alt={name}
            label={labels.zipperLabel}
            hint={labels.zipperHint}
          />
        ) : mode === "turntable" && product.turntable ? (
          <ImageStage
            key="turntable"
            ref={stageRef}
            source={{ kind: "turntable", sequence: product.turntable }}
            alt={name}
            hotspots={[]}
            labels={labels}
            onScaleChange={onScaleChange}
          />
        ) : image ? (
          <ImageStage
            key={view}
            ref={stageRef}
            source={{ kind: "still", image: image.image }}
            alt={`${name} — ${labels.views[view]}`}
            hotspots={product.hotspots.filter((h) => h.view === view)}
            labels={labels}
            priority={view === availableViews[0]}
            onScaleChange={(s) => {
              onScaleChange(s);
              if (s <= 1.01) setDetail(null);
            }}
          />
        ) : null}

        {mode === "model" && zipperOnModel && (
          <ZipperTrack
            label={labels.zipperLabel}
            hint={labels.zipperHint}
            value={zipperT}
            onChange={(t) => {
              setZipperT(t);
              modelRef.current?.setZipper(t);
            }}
            className="top-[18%] right-6 h-[56%]"
          />
        )}

        {mode === "photos" && image && provenanceLabel(image.kind, labels) && (
          <span className="type-eyebrow pointer-events-none absolute top-4 left-4 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[0.625rem] text-white/70 backdrop-blur-md">
            {provenanceLabel(image.kind, labels)}
          </span>
        )}

        {/* Detail explorer: the dedicated detail image for the chosen marker */}
        <AnimatePresence>
          {mode === "photos" && detail && product.views[detail] && (
            <motion.button
              key={detail}
              type="button"
              onClick={() => openLightbox(detail)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="group absolute bottom-16 left-4 flex items-center gap-3 border border-white/15 bg-black/55 p-2 pr-4 text-left backdrop-blur-md sm:bottom-4"
              aria-label={`${labels.expand}: ${labels.views[detail]}`}
            >
              <span className="relative block h-20 w-16 overflow-hidden">
                <ResponsiveImage id={product.views[detail]!.image} alt="" fill sizes="64px" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="type-eyebrow text-[0.5625rem] text-white/55">{labels.details}</span>
                <span className="type-caption text-white">{labels.views[detail]}</span>
                <span className="type-eyebrow flex items-center gap-1.5 text-[0.5625rem] text-white/70 group-hover:text-white">
                  <Expand className="size-3" strokeWidth={1.25} aria-hidden />
                  {labels.expand}
                </span>
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {mode !== "zipper" && (
            <>
              <button
                type="button"
                className={toolButton}
                onClick={() => active.current?.zoomBy(1.5)}
                aria-label={labels.zoomIn}
                title={labels.zoomIn}
              >
                <Plus className="size-4" strokeWidth={1.25} aria-hidden />
              </button>
              <button
                type="button"
                className={toolButton}
                onClick={() => active.current?.zoomBy(1 / 1.5)}
                aria-label={labels.zoomOut}
                title={labels.zoomOut}
              >
                <Minus className="size-4" strokeWidth={1.25} aria-hidden />
              </button>
              <button
                type="button"
                className={toolButton}
                onClick={() => active.current?.reset()}
                aria-label={labels.reset}
                title={labels.reset}
              >
                <RotateCcw className="size-4" strokeWidth={1.25} aria-hidden />
              </button>
            </>
          )}
          {mode === "photos" && image ? (
            <button
              type="button"
              className={toolButton}
              onClick={() => openLightbox(view)}
              aria-label={labels.expand}
              title={labels.expand}
            >
              <Expand className="size-4" strokeWidth={1.25} aria-hidden />
            </button>
          ) : (
            <button
              type="button"
              className={toolButton}
              onClick={() => void toggleFullscreen()}
              aria-label={fullscreen ? labels.exitFullscreen : labels.fullscreen}
              title={fullscreen ? labels.exitFullscreen : labels.fullscreen}
            >
              {fullscreen ? (
                <Minimize2 className="size-4" strokeWidth={1.25} aria-hidden />
              ) : (
                <Maximize2 className="size-4" strokeWidth={1.25} aria-hidden />
              )}
            </button>
          )}
        </div>

        <AnimatePresence>
          {zoomed && mode !== "model" && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.4 }}
              onClick={() => stageRef.current?.reset()}
              className="type-eyebrow absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white px-5 py-3 text-[0.625rem] whitespace-nowrap text-[#120d0e] shadow-lg"
            >
              {labels.backToFull}
            </motion.button>
          )}
        </AnimatePresence>

        {!zoomed && (
          <p className="type-caption pointer-events-none absolute bottom-4 left-4 hidden rounded-full bg-black/45 px-3 py-1 text-white/70 backdrop-blur-md sm:block">
            {mode === "turntable" || mode === "model"
              ? labels.rotateHint
              : mode === "zipper"
                ? labels.zipperHint
                : labels.hint}
          </p>
        )}
      </div>

      {/* Controls: modes, details (hotspots), views */}
      <div className="flex flex-col gap-4 border-t border-border px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {modes.length > 1 && (
            <div className="flex gap-1 rounded-full border border-border p-1" role="tablist" aria-label={labels.label}>
              {modes.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "type-eyebrow rounded-full px-4 py-2 text-[0.625rem] transition-colors duration-500",
                    mode === m ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {m === "photos"
                    ? labels.photos
                    : m === "turntable"
                      ? labels.turntable
                      : m === "model"
                        ? labels.open3d
                        : labels.zipperLabel}
                </button>
              ))}
            </div>
          )}
          {product.hotspots.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="type-eyebrow mr-1 text-[0.625rem] text-subtle-foreground">{labels.details}</span>
              {product.hotspots.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => focusHotspot(h)}
                  className="type-caption rounded-full border border-border-strong px-3.5 py-1.5 text-foreground/85 transition-colors duration-500 hover:border-accent-text hover:text-accent-text"
                >
                  {labels.hotspots[h.id]}
                </button>
              ))}
            </div>
          )}
        </div>

        <ul className="-mx-1 scrollbar-none flex gap-2 overflow-x-auto px-1" aria-label={labels.photos}>
          {viewIds.map((id) => {
            const img = product.views[id];
            const selected = mode === "photos" && view === id;
            return (
              <li key={id} className="shrink-0">
                <button
                  type="button"
                  disabled={!img}
                  aria-pressed={selected}
                  onClick={() => {
                    setMode("photos");
                    setView(id);
                  }}
                  className={cn(
                    "group flex w-[4.75rem] flex-col gap-1.5 text-left disabled:cursor-not-allowed",
                    selected ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "relative block h-[5.5rem] w-full overflow-hidden border transition-colors duration-500",
                      selected ? "border-foreground" : "border-border group-enabled:group-hover:border-border-strong",
                      !img && "border-dashed",
                    )}
                  >
                    {img ? (
                      <ResponsiveImage id={img.image} alt="" fill sizes="80px" />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center px-1 text-center text-[0.5625rem] leading-tight tracking-[0.12em] text-subtle-foreground uppercase">
                        {labels.forthcoming}
                      </span>
                    )}
                  </span>
                  <span className="truncate text-[0.625rem] tracking-[0.08em]">{labels.views[id]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <Lightbox items={lightboxItems} index={lightboxIndex} onClose={() => setLightboxIndex(null)} labels={labels} />
    </div>
  );
}
