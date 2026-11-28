"use client";

import { useSyncExternalStore } from "react";
import { isProductSlug } from "@/content/products";
import type { BagLine } from "@/lib/commerce/types";

/**
 * Shopping bag kept on this device (localStorage, synced across tabs).
 * It reserves nothing and charges nothing — checkout arrives with the
 * commerce phase, which will take these lines as its input.
 */
const KEY = "elysium-bag";
const MAX_QTY = 9;
const listeners = new Set<() => void>();
const EMPTY: readonly BagLine[] = [];
let cacheRaw: string | null = null;
let cacheValue: readonly BagLine[] = EMPTY;

function read(): readonly BagLine[] {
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
      ? parsed.flatMap((l): BagLine[] => {
          const line = l as Partial<BagLine>;
          return typeof line.product === "string" && isProductSlug(line.product) && Number.isInteger(line.quantity)
            ? [{ product: line.product, quantity: Math.min(MAX_QTY, Math.max(1, line.quantity!)) }]
            : [];
        })
      : EMPTY;
  } catch {
    cacheValue = EMPTY;
  }
  return cacheValue;
}

function write(lines: readonly BagLine[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    return;
  }
  listeners.forEach((l) => l());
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

export function addToBag(product: BagLine["product"]) {
  const lines = read();
  const existing = lines.find((l) => l.product === product);
  write(
    existing
      ? lines.map((l) => (l.product === product ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + 1) } : l))
      : [...lines, { product, quantity: 1 }],
  );
}

export function setQuantity(product: BagLine["product"], quantity: number) {
  if (quantity < 1) return removeFromBag(product);
  write(read().map((l) => (l.product === product ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l)));
}

export function removeFromBag(product: BagLine["product"]) {
  write(read().filter((l) => l.product !== product));
}

export function useBag(): readonly BagLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const BAG_MAX_QUANTITY = MAX_QTY;
