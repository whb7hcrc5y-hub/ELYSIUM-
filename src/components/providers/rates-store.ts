"use client";

import { useEffect, useSyncExternalStore } from "react";
import { fetchRates, MAX_AGE_MS, REFRESH_AFTER_MS, type RateSnapshot } from "@/lib/currency/rates";

const KEY = "elysium-fx";
type State = { status: "idle" | "loading" | "ready" | "unavailable"; rates: RateSnapshot | null };

let state: State = { status: "idle", rates: null };
const listeners = new Set<() => void>();
const SERVER: State = { status: "idle", rates: null };
let inflight: Promise<void> | null = null;

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function readCache(): RateSnapshot | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RateSnapshot;
    return parsed && typeof parsed.fetchedAt === "number" && Date.now() - parsed.fetchedAt < MAX_AGE_MS ? parsed : null;
  } catch {
    return null;
  }
}

/** Load cached rates, refresh them when stale; never throws. */
export function ensureRates() {
  if (inflight || state.status === "loading") return;
  const cached = state.rates ?? readCache();
  if (cached) set({ status: "ready", rates: cached });
  if (cached && Date.now() - cached.fetchedAt < REFRESH_AFTER_MS) return;
  if (!cached) set({ status: "loading", rates: null });
  inflight = fetchRates()
    .then((rates) => {
      try {
        localStorage.setItem(KEY, JSON.stringify(rates));
      } catch {
        /* storage unavailable: keep in memory */
      }
      set({ status: "ready", rates });
    })
    .catch(() => set(cached ? { status: "ready", rates: cached } : { status: "unavailable", rates: null }))
    .finally(() => {
      inflight = null;
    });
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Current exchange-rate state; triggers a (cached) fetch on first use. */
export function useRates(enabled: boolean): State {
  useEffect(() => {
    if (enabled) ensureRates();
  }, [enabled]);
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER,
  );
}
