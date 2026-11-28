"use client";

import { useSyncExternalStore } from "react";
import { isProductSlug, type ProductSlug } from "@/content/products";

/**
 * Wishlist kept on this device (localStorage), shared across tabs.
 * When client accounts arrive, this store becomes the guest cart-of-interest
 * and is merged into the account on sign-in.
 */
const KEY = "elysium-wishlist";
const listeners = new Set<() => void>();
const EMPTY: readonly ProductSlug[] = [];
let cacheRaw: string | null = null;
let cacheValue: readonly ProductSlug[] = EMPTY;

function read(): readonly ProductSlug[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cacheRaw) return cacheValue;
  cacheRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cacheValue = Array.isArray(parsed)
      ? parsed.filter((v): v is ProductSlug => typeof v === "string" && isProductSlug(v))
      : EMPTY;
  } catch {
    cacheValue = EMPTY;
  }
  return cacheValue;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (event: StorageEvent) => event.key === KEY && onChange();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function toggleWishlist(slug: ProductSlug) {
  const current = read();
  const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return; // storage unavailable (private mode): nothing to persist
  }
  listeners.forEach((l) => l());
}

export function useWishlist(): readonly ProductSlug[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
