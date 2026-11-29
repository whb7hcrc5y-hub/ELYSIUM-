"use client";

import { REPLAY_INTRO_EVENT } from "@/lib/intro/policy";

/** Plays the opening sequence again on request (it otherwise shows once). */
export function ReplayIntroButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(REPLAY_INTRO_EVENT))} className={className}>
      {label}
    </button>
  );
}
