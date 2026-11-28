"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
/* eslint-disable @next/next/no-img-element -- turntable frames and the lossless
   deep-zoom layer are plain images swapped frame by frame */
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { images, type ImageId } from "@/content/images.generated";
import type { Hotspot, TurntableSequence } from "@/content/products";
import { ResponsiveImage } from "@/components/media/responsive-image";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { usePanZoom } from "./use-pan-zoom";
import type { StageHandle } from "./types";

interface ImageStageProps {
  /** A single still, or a turntable sequence (36–72 frames per row). */
  source: { kind: "still"; image: ImageId } | { kind: "turntable"; sequence: TurntableSequence };
  alt: string;
  hotspots: Hotspot[];
  labels: Dictionary["viewer"];
  onScaleChange: (scale: number) => void;
  /** Horizontal swipe while not zoomed (stills only) — e.g. gallery paging. */
  onSwipe?: (direction: 1 | -1) => void;
  /** Above-the-fold image: eager, high-priority load. */
  priority?: boolean;
  onImageLoad?: () => void;
  ref?: Ref<StageHandle>;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * 2D stage: zoom / pan / pinch for a still, plus drag-to-turn for a real
 * multi-angle photo sequence. Hotspots are anchored to the image and stay
 * the same size while zooming.
 */
export function ImageStage({
  source,
  alt,
  hotspots,
  labels,
  onScaleChange,
  onSwipe,
  priority,
  onImageLoad,
  ref,
}: ImageStageProps) {
  const seq = source.kind === "turntable" ? source.sequence : null;
  const still = source.kind === "still" ? images[source.image] : null;
  const aspect = seq ? seq.width / seq.height : still ? still.width / still.height : 1;

  // ── Turntable state ────────────────────────────────────────────────
  const frame = useMotionValue(0);
  const [index, setIndex] = useState(0);
  const [row, setRow] = useState(seq ? Math.floor(seq.rows / 2) : 0);
  const dragStart = useRef({ frame: 0, row: 0 });
  useMotionValueEvent(frame, "change", (v) => {
    if (seq) setIndex(mod(Math.round(v), seq.framesPerRow));
  });

  const pxPerFrame = useRef(10);
  const swipeDx = useRef(0);
  const onUnzoomedDrag = useCallback(
    (phase: "start" | "move" | "end", dx: number, dy: number, vx: number) => {
      if (!seq) {
        if (!onSwipe) return false;
        if (phase === "start") swipeDx.current = 0;
        else if (phase === "move") swipeDx.current = dx;
        else if (Math.abs(swipeDx.current) > 60 || Math.abs(vx) > 600)
          onSwipe(swipeDx.current < 0 || vx < -600 ? 1 : -1);
        return true;
      }
      if (phase === "start") {
        frame.stop();
        dragStart.current = { frame: frame.get(), row };
      } else if (phase === "move") {
        frame.set(dragStart.current.frame - dx / pxPerFrame.current);
        if (seq.rows > 1) {
          const r = dragStart.current.row + Math.round(dy / 70);
          setRow(Math.min(seq.rows - 1, Math.max(0, r)));
        }
      } else if (Math.abs(vx) > 50) {
        animate(frame, frame.get() - (vx / pxPerFrame.current) * 0.35, {
          type: "tween",
          duration: 0.9,
          ease: [0.22, 1, 0.36, 1],
        });
      }
      return true;
    },
    [frame, onSwipe, row, seq],
  );

  const { attach, size, x, y, scale, maxScale, focus, zoomBy, reset, bind } = usePanZoom({
    aspect,
    nativeWidth: still?.width,
    onUnzoomedDrag,
    onScaleChange,
  });

  // Deep zoom: past the first level, the lossless native file fades in over
  // the responsive variant (loaded only then). At the resolution cap we say so.
  const [deep, setDeep] = useState(false);
  const [deepReady, setDeepReady] = useState(false);
  const [atMax, setAtMax] = useState(false);
  const [highlight, setHighlight] = useState<Hotspot["id"] | null>(null);
  const highlightTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(highlightTimer.current), []);
  useMotionValueEvent(scale, "change", (s) => {
    if (s > 1.15) setDeep(true);
    setAtMax(maxScale > 1.02 && s >= maxScale - 0.02);
  });
  useEffect(() => {
    if (seq && size.width) pxPerFrame.current = Math.max(4, (size.width * 1.3) / seq.framesPerRow);
  }, [size.width, seq]);

  // Preload the whole sequence once, quietly, after first paint.
  useEffect(() => {
    if (!seq) return;
    const images = seq.frames.map((src) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      return img;
    });
    return () => images.forEach((img) => (img.src = ""));
  }, [seq]);

  useImperativeHandle(
    ref,
    () => ({
      focus: (h) => {
        // Always answer visibly: zoom where the resolution allows it, and
        // highlight the marker with its name in every case.
        if (maxScale > 1.05) focus(h.x, h.y, Math.min(h.zoom, maxScale));
        setHighlight(h.id);
        window.clearTimeout(highlightTimer.current);
        highlightTimer.current = window.setTimeout(() => setHighlight(null), 3200);
      },
      reset: () => {
        reset();
        if (seq) animate(frame, Math.round(frame.get() / seq.framesPerRow) * seq.framesPerRow, { duration: 0.8 });
      },
      zoomBy,
    }),
    [focus, frame, maxScale, reset, seq, zoomBy],
  );

  const inverse = useTransform(scale, (s) => 1 / s);
  const frameSrc = seq ? seq.frames[row * seq.framesPerRow + index] : null;

  return (
    <div
      ref={attach}
      {...bind}
      onKeyDown={(event) => {
        if (seq && scale.get() <= 1.01 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
          event.preventDefault();
          animate(frame, Math.round(frame.get()) + (event.key === "ArrowLeft" ? -1 : 1), { duration: 0.25 });
          return;
        }
        bind.onKeyDown(event);
      }}
      tabIndex={0}
      data-cursor={seq ? "drag" : "zoom"}
      role="application"
      aria-roledescription={labels.label}
      aria-label={`${alt}. ${seq ? labels.rotateHint : labels.hint}`}
      className="relative h-full w-full cursor-grab touch-none overflow-hidden outline-offset-[-2px] select-none active:cursor-grabbing"
    >
      <motion.div
        className="absolute top-1/2 left-1/2 will-change-transform"
        style={{
          width: size.width,
          height: size.height,
          marginLeft: -size.width / 2,
          marginTop: -size.height / 2,
          x,
          y,
          scale,
        }}
      >
        {size.width > 0 && frameSrc && (
          <img
            src={frameSrc}
            alt={alt}
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          />
        )}
        {size.width > 0 && still && source.kind === "still" && (
          <>
            <ResponsiveImage
              id={source.image}
              alt={alt}
              fill
              fit="contain"
              priority={priority}
              onLoad={onImageLoad}
              draggable={false}
              sizes={`${Math.round(size.width)}px`}
              imgClassName="pointer-events-none"
            />
            {deep && (
              <img
                src={still.lossless}
                alt=""
                aria-hidden
                draggable={false}
                decoding="async"
                onLoad={() => setDeepReady(true)}
                className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${deepReady ? "opacity-100" : "opacity-0"}`}
              />
            )}
          </>
        )}
        {!seq &&
          hotspots.map((h) => (
            <motion.button
              key={h.id}
              type="button"
              aria-label={labels.hotspots[h.id]}
              title={labels.hotspots[h.id]}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => {
                if (maxScale > 1.05) focus(h.x, h.y, Math.min(h.zoom, maxScale));
                setHighlight(h.id);
              }}
              className="group absolute -mt-3.5 -ml-3.5 flex size-7 items-center justify-center"
              style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%`, scale: inverse }}
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-white/30 [animation-duration:2.4s] motion-reduce:animate-none" />
              <span
                className={`relative size-2.5 rounded-full bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.45),0_0_0_5px_rgb(255_255_255/0.22),0_2px_10px_rgb(0_0_0/0.5)] transition-transform duration-500 group-hover:scale-125 ${highlight === h.id ? "scale-150" : ""}`}
              />
              {highlight === h.id && (
                <span className="type-eyebrow absolute top-1/2 left-full ml-3 -translate-y-1/2 rounded-full bg-black/70 px-3 py-1.5 text-[0.5625rem] whitespace-nowrap text-white backdrop-blur-md">
                  {labels.hotspots[h.id]}
                </span>
              )}
            </motion.button>
          ))}
      </motion.div>
      {atMax && (
        <p className="type-caption pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 whitespace-nowrap text-white/75 backdrop-blur-md">
          {labels.maxDetail}
        </p>
      )}
    </div>
  );
}
