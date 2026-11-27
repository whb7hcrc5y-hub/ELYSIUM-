"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import type { ZipperSequence } from "@/content/products";
import { cn } from "@/lib/cn";

interface ZipperTrackProps {
  label: string;
  hint: string;
  value: number;
  onChange: (t: number) => void;
  className?: string;
  /** Track geometry in % of the parent (follows the zipper on the image). */
  style?: React.CSSProperties;
}

/**
 * Vertical zipper pull. Drag down to open, up to close; keyboard and screen
 * readers get a proper slider. It only drives real assets (a 3D clip or a
 * photographed sequence) — it is never rendered without them.
 */
export function ZipperTrack({ label, hint, value, onChange, className, style }: ZipperTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const fromPointer = useCallback(
    (clientY: number) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect) return;
      onChange(Math.min(1, Math.max(0, (clientY - rect.top) / rect.height)));
    },
    [onChange],
  );

  return (
    <div
      ref={trackRef}
      className={cn("absolute w-10 -translate-x-1/2 touch-none", className)}
      style={style}
      onPointerDown={(event) => {
        event.stopPropagation();
        dragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        fromPointer(event.clientY);
      }}
      onPointerMove={(event) => dragging.current && fromPointer(event.clientY)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <span aria-hidden className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/30" />
      <span
        aria-hidden
        className="absolute left-1/2 w-px -translate-x-1/2 bg-[color:var(--gold)]"
        style={{ top: 0, height: `${value * 100}%` }}
      />
      <button
        type="button"
        role="slider"
        aria-label={label}
        aria-valuetext={`${Math.round(value * 100)}% — ${hint}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-orientation="vertical"
        onKeyDown={(event) => {
          const step = event.shiftKey ? 0.25 : 0.05;
          if (event.key === "ArrowDown" || event.key === "ArrowRight") onChange(Math.min(1, value + step));
          else if (event.key === "ArrowUp" || event.key === "ArrowLeft") onChange(Math.max(0, value - step));
          else if (event.key === "Home") onChange(0);
          else if (event.key === "End") onChange(1);
          else return;
          event.preventDefault();
        }}
        className="absolute left-1/2 flex h-9 w-6 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-[3px] border border-white/60 bg-gradient-to-b from-[#e8e4df] to-[#8d8782] shadow-[0_6px_18px_-6px_rgb(0_0_0/0.6)] active:cursor-grabbing"
        style={{ top: `${value * 100}%` }}
      >
        <span className="h-4 w-1 rounded-full bg-black/35" />
      </button>
    </div>
  );
}

/** Photographed zipper states: the frame follows the pull. */
export function ZipperSequenceStage({
  sequence,
  alt,
  label,
  hint,
}: {
  sequence: ZipperSequence;
  alt: string;
  label: string;
  hint: string;
}) {
  const [t, setT] = useState(0);
  const index = Math.round(t * (sequence.frames.length - 1));
  const { track } = sequence;

  return (
    <div className="relative mx-auto h-full" style={{ aspectRatio: `${sequence.width} / ${sequence.height}` }}>
      {sequence.frames.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt={i === index ? alt : ""}
          aria-hidden={i !== index}
          fill
          unoptimized
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={cn("object-contain", i === index ? "opacity-100" : "opacity-0")}
        />
      ))}
      <ZipperTrack
        label={label}
        hint={hint}
        value={t}
        onChange={setT}
        style={{ left: `${track.x * 100}%`, top: `${track.from * 100}%`, height: `${(track.to - track.from) * 100}%` }}
      />
    </div>
  );
}
