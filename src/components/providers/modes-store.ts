"use client";

import { useSyncExternalStore } from "react";
import { QUIET_KEY, SOUND_KEY } from "@/lib/modes/modes";

const soundListeners = new Set<() => void>();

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

function readSound() {
  try {
    return localStorage.getItem(SOUND_KEY) === "1";
  } catch {
    return false;
  }
}
function subscribeSound(onChange: () => void) {
  soundListeners.add(onChange);
  return () => soundListeners.delete(onChange);
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
  soundListeners.forEach((l) => l());
}

export function useSound(): boolean {
  return useSyncExternalStore(subscribeSound, readSound, () => false);
}
