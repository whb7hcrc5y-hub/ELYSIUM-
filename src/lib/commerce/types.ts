/**
 * ELYSIUM Private Client — domain model for the commerce phase.
 *
 * These types describe what the backend phase will provide. Nothing here is
 * simulated: there is no authentication, payment, stock or order tracking in
 * the current build. Today only the device-local wishlist and bag exist
 * (components/providers/*-store.ts); on sign-in they will be merged into the
 * customer record below.
 */
import type { ProductSlug } from "@/content/products";
import type { Locale } from "@/i18n/config";
import type { CurrencyCode } from "@/lib/currency/config";
import type { Money } from "@/lib/currency/money";
import type { Theme } from "@/lib/theme/theme";

export interface ClientPreferences {
  locale: Locale;
  currency: CurrencyCode;
  theme: Theme | "system";
  quietLuxury: boolean;
  soundscape: boolean;
}

export interface Customer {
  id: string;
  email: string;
  name?: string;
  preferences: ClientPreferences;
  wishlist: ProductSlug[];
  createdAt: string;
}

export interface BagLine {
  product: ProductSlug;
  quantity: number;
  /** Added once sizes are confirmed for the product. */
  size?: string;
}

export type OrderStatus = "placed" | "confirmed" | "in_atelier" | "shipped" | "delivered" | "cancelled" | "returned";

export interface TrackingEvent {
  at: string;
  status: OrderStatus;
  location?: string;
  note?: string;
}

export interface Shipment {
  carrier: string;
  trackingNumber: string;
  events: TrackingEvent[];
}

export interface Order {
  id: string;
  customerId: string;
  lines: Array<BagLine & { unitPrice: Money }>;
  /** Charged in the base currency; display conversions are informational. */
  total: Money;
  status: OrderStatus;
  placedAt: string;
  shipment?: Shipment;
}
