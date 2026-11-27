import Image from "next/image";
import { media, type MediaId, type MediaSlot, type MediaTone } from "@/content/media";
import { cn } from "@/lib/cn";

const toneClass: Record<MediaTone, { bg: string; fg: string }> = {
  wine: { bg: "bg-[#33091a]", fg: "text-white/55" },
  ink: { bg: "bg-[#151213]", fg: "text-white/50" },
  bone: { bg: "bg-[#e9e3dd]", fg: "text-[#0b0a0a]/45" },
  stone: { bg: "bg-[#b9aea7]", fg: "text-[#0b0a0a]/50" },
  blush: { bg: "bg-[#ecd5da]", fg: "text-[#3d0a17]/50" },
};

interface EditorialMediaProps {
  id: MediaId;
  alt: string;
  /** Short label printed on the placeholder (e.g. look or frame name). */
  label?: string;
  placeholderText: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
}

/**
 * Photograph frame with a fixed aspect ratio (no layout shift). Until the
 * registry provides a `src`, renders a deliberate, labelled placeholder —
 * an "art-direction proof" rather than stock or generated imagery.
 */
export function EditorialMedia({
  id,
  alt,
  label,
  placeholderText,
  sizes,
  priority,
  className,
  imageClassName,
}: EditorialMediaProps) {
  const slot: MediaSlot = media[id];
  const tone = toneClass[slot.tone];
  const { src } = slot;

  return (
    <div
      className={cn("relative overflow-hidden", !src && cn(tone.bg, "grain"), className)}
      style={{ aspectRatio: `${slot.width} / ${slot.height}` }}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imageClassName)}
          style={slot.focus ? { objectPosition: slot.focus } : undefined}
        />
      ) : (
        <div role="img" aria-label={alt} className={cn("absolute inset-0", imageClassName)}>
          {/* Registration marks */}
          <span aria-hidden className={cn("absolute inset-4 sm:inset-5", tone.fg)}>
            <span className="absolute top-0 left-0 h-3 w-3 border-t border-l border-current" />
            <span className="absolute top-0 right-0 h-3 w-3 border-t border-r border-current" />
            <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-current" />
            <span className="absolute right-0 bottom-0 h-3 w-3 border-r border-b border-current" />
          </span>
          <span aria-hidden className={cn("type-eyebrow absolute top-8 left-8 sm:top-10 sm:left-10", tone.fg)}>
            {label}
          </span>
          <span
            aria-hidden
            className={cn(
              "absolute right-8 bottom-8 left-8 flex items-end justify-between gap-4 sm:right-10 sm:bottom-10 sm:left-10",
              tone.fg,
            )}
          >
            <span className="font-display text-sm italic">{placeholderText}</span>
            <span className="type-eyebrow tabular-nums">{id.toUpperCase()}</span>
          </span>
        </div>
      )}
    </div>
  );
}
