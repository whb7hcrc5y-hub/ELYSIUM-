import { baseCurrency, currencies, type CurrencyCode } from "./config";

/**
 * Exchange rates for displaying BYN prices in other currencies.
 *
 * Sources, in order (both are public and allow browser requests):
 *   1. National Bank of the Republic of Belarus — the official BYN rate.
 *   2. open.er-api.com — fallback market reference.
 * If neither answers, callers fall back to the base price in BYN.
 *
 * Rates are cached on the device for a few hours; a cached rate older than
 * MAX_AGE is never shown.
 */

export interface RateSnapshot {
  /** How many units of the currency one BYN buys. */
  perBase: Partial<Record<CurrencyCode, number>>;
  /** Date the rate applies to (ISO, yyyy-mm-dd). */
  date: string;
  source: "nbrb" | "er-api";
  fetchedAt: number;
}

export const REFRESH_AFTER_MS = 6 * 60 * 60 * 1000;
export const MAX_AGE_MS = 72 * 60 * 60 * 1000;

const targets = (Object.keys(currencies) as CurrencyCode[]).filter((c) => c !== baseCurrency);

async function getJson(url: string, timeoutMs = 6000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

const isPositive = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;

/** NBRB: GET /exrates/rates/{CODE}?parammode=2 → { Cur_Scale, Cur_OfficialRate, Date } (BYN per Cur_Scale units). */
async function fromNbrb(): Promise<RateSnapshot> {
  const results = await Promise.all(
    targets.map(async (code) => {
      const data = (await getJson(`https://api.nbrb.by/exrates/rates/${code}?parammode=2`)) as {
        Cur_Scale?: unknown;
        Cur_OfficialRate?: unknown;
        Date?: unknown;
      };
      if (!isPositive(data.Cur_Scale) || !isPositive(data.Cur_OfficialRate)) throw new Error("bad NBRB payload");
      return { code, perBase: data.Cur_Scale / data.Cur_OfficialRate, date: String(data.Date ?? "").slice(0, 10) };
    }),
  );
  return {
    perBase: Object.fromEntries(results.map((r) => [r.code, r.perBase])),
    date: results[0]?.date || new Date().toISOString().slice(0, 10),
    source: "nbrb",
    fetchedAt: Date.now(),
  };
}

/** open.er-api.com: GET /v6/latest/BYN → { result, rates: { EUR, USD }, time_last_update_unix }. */
async function fromErApi(): Promise<RateSnapshot> {
  const data = (await getJson(`https://open.er-api.com/v6/latest/${baseCurrency}`)) as {
    result?: unknown;
    rates?: Record<string, unknown>;
    time_last_update_unix?: unknown;
  };
  if (data.result !== "success" || !data.rates) throw new Error("bad er-api payload");
  const perBase: RateSnapshot["perBase"] = {};
  for (const code of targets) {
    const value = data.rates[code];
    if (!isPositive(value)) throw new Error(`missing ${code}`);
    perBase[code] = value;
  }
  const ts = isPositive(data.time_last_update_unix) ? data.time_last_update_unix * 1000 : Date.now();
  return { perBase, date: new Date(ts).toISOString().slice(0, 10), source: "er-api", fetchedAt: Date.now() };
}

export async function fetchRates(): Promise<RateSnapshot> {
  try {
    return await fromNbrb();
  } catch {
    return await fromErApi();
  }
}

/** Convert an amount in base-currency minor units; null when no usable rate. */
export function convertFromBase(
  amountMinor: number,
  to: CurrencyCode,
  rates: RateSnapshot | null,
): { amount: number; converted: boolean } | null {
  const baseUnits = amountMinor / 10 ** currencies[baseCurrency].minorUnits;
  if (to === baseCurrency) return { amount: baseUnits, converted: false };
  const rate = rates?.perBase[to];
  if (!rate || !rates || Date.now() - rates.fetchedAt > MAX_AGE_MS) return null;
  return { amount: baseUnits * rate, converted: true };
}
