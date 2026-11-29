"use client";

import { useSyncExternalStore } from "react";
import {
  getSoundPlaying,
  getSoundVolume,
  setSoundPlaying,
  setSoundVolume,
  subscribeSound,
} from "@/components/app/soundscape";
import { QUIET_KEY } from "@/lib/modes/modes";

function readQuiet() {
  return document.documentElement.getAttribute("data-quiet") === "on";
}
function subscribeQuiet(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-quiet"] });
  return () => observer.disconnect();
}

export function setQuiet(on: boolean) {
  const root = document.documentElement;
  if (on) root.setAttribute("data-quiet", "on");
  else root.removeAttribute("data-quiet");
  try {
    localStorage.setItem(QUIET_KEY, on ? "1" : "0");
  } catch {
    /* applies for this visit only */
  }
}

export function useQuiet(): boolean {
  return useSyncExternalStore(subscribeQuiet, readQuiet, () => false);
}

/** Soundscape state lives in the audio engine (components/app/soundscape.tsx). */
export function setSound(on: boolean) {
  setSoundPlaying(on);
}

export function useSound(): boolean {
  return useSyncExternalStore(subscribeSound, getSoundPlaying, () => false);
}

export function useSoundVolume(): number {
  return useSyncExternalStore(subscribeSound, getSoundVolume, () => 0.7);
}

export { setSoundVolume };
