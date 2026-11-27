"use client";

import { useSyncExternalStore } from "react";
import { cookieNames } from "@/config/site";
import { defaultCurrency, isCurrency, type CurrencyCode } from "@/lib/currency/config";
import { readCookie, writeCookie } from "@/lib/cookies/client";

const listeners = new Set<() => void>();

/** Explicit choice → geo suggestion (set by the Proxy) → brand default. */
function read(): CurrencyCode {
  const chosen = readCookie(cookieNames.currency);
  if (isCurrency(chosen)) return chosen;
  const suggested = readCookie(cookieNames.suggestedCurrency);
  if (isCurrency(suggested)) return suggested;
  return defaultCurrency;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function setCurrency(currency: CurrencyCode) {
  writeCookie(cookieNames.currency, currency);
  listeners.forEach((listener) => listener());
}

export function useCurrency(): CurrencyCode {
  return useSyncExternalStore(subscribe, read, () => defaultCurrency);
}
