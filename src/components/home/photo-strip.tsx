"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useRef } from "react";
import type { MediaId } from "@/content/media";
import { EditorialMedia } from "@/components/media/editorial-media";

interface PhotoStripProps {
  frames: ReadonlyArray<MediaId>;
  captions: string[];
  labels: { label: string; title: string; previous: string; next: string; region: string };
  placeholderText: string;
}

/** Horizontal photographic band — native scroll with snap, plus arrow controls. */
export function PhotoStrip({ frames, captions, labels, placeholderText }: PhotoStripProps) {
  const trackRef = useRef<HTMLUListElement>(null);

  const scrollByPage = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: direction * track.clientWidth * 0.75, behavior: reduce ? "auto" : "smooth" });
  }, []);

  return (
    <section className="py-16 md:py-28">
      <div className="container-luxe mb-10 flex items-end justify-between gap-6 md:mb-14">
        <div>
          <p className="type-eyebrow text-muted-foreground">{labels.label}</p>
          <h2 className="type-display-m mt-4">{labels.title}</h2>
        </div>
        <div className="hidden gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            aria-label={labels.previous}
            className="inline-flex size-12 items-center justify-center rounded-full border border-border-strong transition-colors duration-500 hover:border-foreground"
          >
            <ArrowLeft className="size-4" strokeWidth={1.25} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            aria-label={labels.next}
            className="inline-flex size-12 items-center justify-center rounded-full border border-border-strong transition-colors duration-500 hover:border-foreground"
          >
            <ArrowRight className="size-4" strokeWidth={1.25} aria-hidden />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        tabIndex={0}
        aria-label={labels.region}
        className="scrollbar-none flex snap-x snap-mandatory scroll-px-[var(--gutter)] items-end gap-3 overflow-x-auto overscroll-x-contain px-[var(--gutter)] outline-offset-[-4px] md:gap-5"
      >
        {frames.map((id, index) => (
          <li
            key={id}
            className={
              index % 3 === 1
                ? "w-[72vw] shrink-0 snap-start sm:w-[44vw] lg:w-[30vw]"
                : "w-[60vw] shrink-0 snap-start sm:w-[34vw] lg:w-[22vw]"
            }
          >
            <EditorialMedia
              id={id}
              alt={captions[index] ?? ""}
              label={String(index + 1).padStart(2, "0")}
              placeholderText={placeholderText}
              sizes="(min-width: 1024px) 30vw, 72vw"
            />
            <p className="type-caption mt-3 flex gap-3 text-muted-foreground">
              <span className="text-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
              {captions[index]}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
