export interface Rates {
  adult: number;
  child: number | null;
  infant: number | null;
}

export interface Guests {
  adults: number;
  children: number;
  infants: number;
}

export type TourKind = "day" | "multi";
export type PaymentMethod = "swift" | "cash";

/** Total for one tour, or null when a needed child or infant rate has not been set yet. */
export function priceTour(rates: Rates, g: Guests): number | null {
  if (g.children > 0 && rates.child === null) return null;
  if (g.infants > 0 && rates.infant === null) return null;
  return rates.adult * g.adults + (rates.child ?? 0) * g.children + (rates.infant ?? 0) * g.infants;
}

/** Total for several tours, or null when any of them cannot be priced. */
export function priceTrip(all: Rates[], g: Guests): number | null {
  let sum = 0;
  for (const r of all) {
    const t = priceTour(r, g);
    if (t === null) return null;
    sum += t;
  }
  return sum;
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / 86_400_000);
}

/**
 * One-day trips booked 3 days or fewer before the tour date may be paid in cash on
 * pickup/arrival; everything else is by direct bank wire transfer (SWIFT).
 */
export function paymentMethod(kinds: TourKind[], travelDate: string | null, today: string): PaymentMethod {
  if (kinds.length === 0 || kinds.includes("multi") || !travelDate) return "swift";
  return daysBetween(today, travelDate) <= 3 ? "cash" : "swift";
}

export function formatUsd(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}
