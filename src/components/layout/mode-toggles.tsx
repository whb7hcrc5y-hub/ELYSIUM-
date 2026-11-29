"use client";

import { Feather, Volume2, VolumeX } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import {
  setQuiet,
  setSound,
  setSoundVolume,
  useQuiet,
  useSound,
  useSoundVolume,
} from "@/components/providers/modes-store";

type Labels = Dictionary["modes"];

export function QuietToggle({
  labels,
  showLabel,
  className,
}: {
  labels: Labels;
  showLabel?: boolean;
  className?: string;
}) {
  const quiet = useQuiet();
  return (
    <button
      type="button"
      onClick={() => setQuiet(!quiet)}
      aria-pressed={quiet}
      aria-label={showLabel ? undefined : labels.quiet}
      title={`${labels.quiet} — ${labels.quietHint}`}
      className={cn(
        "inline-flex items-center gap-2 transition-colors duration-500 hover:text-accent-text",
        quiet ? "text-[color:var(--gold)]" : "text-foreground",
        !showLabel && "size-10 justify-center",
        className,
      )}
    >
      <Feather className="size-4" strokeWidth={1.25} aria-hidden />
      {showLabel && <span className="type-eyebrow">{quiet ? labels.quietOn : labels.quietOff}</span>}
    </button>
  );
}

/** Play / stop plus a volume slider while playing. Never starts by itself. */
export function SoundToggle({
  labels,
  showLabel,
  className,
}: {
  labels: Labels;
  showLabel?: boolean;
  className?: string;
}) {
  const sound = useSound();
  const volume = useSoundVolume();
  const Icon = sound ? Volume2 : VolumeX;
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      {sound && (
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(volume * 100)}
          onChange={(event) => setSoundVolume(Number(event.target.value) / 100)}
          aria-label={labels.volume}
          title={labels.volume}
          className="h-1 w-20 cursor-pointer accent-[color:var(--gold)]"
        />
      )}
      <button
        type="button"
        onClick={() => setSound(!sound)}
        aria-pressed={sound}
        aria-label={showLabel ? undefined : labels.sound}
        title={`${labels.sound} — ${labels.soundHint}`}
        className={cn(
          "inline-flex items-center gap-2 transition-colors duration-500 hover:text-accent-text",
          sound ? "text-[color:var(--gold)]" : "text-foreground",
          !showLabel && "size-10 justify-center",
        )}
      >
        <Icon className="size-4" strokeWidth={1.25} aria-hidden />
        {showLabel && <span className="type-eyebrow">{sound ? labels.soundOn : labels.soundOff}</span>}
      </button>
    </span>
  );
}
