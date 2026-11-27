"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { Hotspot, TurntableSequence } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { usePanZoom } from "./use-pan-zoom";
import type { StageHandle } from "./types";

interface ImageStageProps {
  /** A single still, or a turntable sequence (36–72 frames per row). */
  source:
    { kind: "still"; src: string; width: number; height: number } | { kind: "turntable"; sequence: TurntableSequence };
  alt: string;
  hotspots: Hotspot[];
  labels: Dictionary["viewer"];
  onScaleChange: (scale: number) => void;
  ref?: Ref<StageHandle>;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * 2D stage: zoom / pan / pinch for a still, plus drag-to-turn for a real
 * multi-angle photo sequence. Hotspots are anchored to the image and stay
 * the same size while zooming.
 */
export function ImageStage({ source, alt, hotspots, labels, onScaleChange, ref }: ImageStageProps) {
  const seq = source.kind === "turntable" ? source.sequence : null;
  const aspect = seq ? seq.width / seq.height : source.kind === "still" ? source.width / source.height : 1;

  // ── Turntable state ────────────────────────────────────────────────
  const frame = useMotionValue(0);
  const [index, setIndex] = useState(0);
  const [row, setRow] = useState(seq ? Math.floor(seq.rows / 2) : 0);
  const dragStart = useRef({ frame: 0, row: 0 });
  useMotionValueEvent(frame, "change", (v) => {
    if (seq) setIndex(mod(Math.round(v), seq.framesPerRow));
  });

  const pxPerFrame = useRef(10);
  const onUnzoomedDrag = useCallback(
    (phase: "start" | "move" | "end", dx: number, dy: number, vx: number) => {
      if (!seq) return false;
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
    [frame, row, seq],
  );

  const { attach, size, x, y, scale, focus, zoomBy, reset, bind } = usePanZoom({
    aspect,
    onUnzoomedDrag,
    onScaleChange,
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
      focus: (h) => focus(h.x, h.y, h.zoom),
      reset: () => {
        reset();
        if (seq) animate(frame, Math.round(frame.get() / seq.framesPerRow) * seq.framesPerRow, { duration: 0.8 });
      },
      zoomBy,
    }),
    [focus, frame, reset, seq, zoomBy],
  );

  const inverse = useTransform(scale, (s) => 1 / s);
  const src = seq ? seq.frames[row * seq.framesPerRow + index] : source.kind === "still" ? source.src : "";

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
        {src && size.width > 0 && (
          <Image
            src={src}
            alt={alt}
            fill
            unoptimized
            priority
            draggable={false}
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="pointer-events-none object-contain"
          />
        )}
        {!seq &&
          hotspots.map((h) => (
            <motion.button
              key={h.id}
              type="button"
              aria-label={labels.hotspots[h.id]}
              title={labels.hotspots[h.id]}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => focus(h.x, h.y, h.zoom)}
              className="group absolute -mt-3.5 -ml-3.5 flex size-7 items-center justify-center"
              style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%`, scale: inverse }}
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-white/30 [animation-duration:2.4s] motion-reduce:animate-none" />
              <span className="relative size-2.5 rounded-full bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.45),0_0_0_5px_rgb(255_255_255/0.22),0_2px_10px_rgb(0_0_0/0.5)] transition-transform duration-500 group-hover:scale-125" />
            </motion.button>
          ))}
      </motion.div>
    </div>
  );
}
