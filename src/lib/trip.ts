export type DestinationId = "sharm" | "hurghada" | "nile";
export type AddonId = "alexandria" | "fayoum";

export interface TripOption<Id extends string> {
  id: Id;
  title: string;
  detail: string;
  places: string[];
}

export const DESTINATIONS: TripOption<DestinationId>[] = [
  { id: "sharm", title: "Sharm El Sheikh to Cairo", detail: "(Flight)", places: ["Sharm El Sheikh", "Cairo"] },
  { id: "hurghada", title: "Hurghada to Cairo", detail: "(Flight)", places: ["Hurghada", "Cairo"] },
  { id: "nile", title: "4-Day Nile Cruise", detail: "(Luxor & Aswan Flight)", places: ["Luxor", "Aswan"] },
];

export const ADDONS: TripOption<AddonId>[] = [
  { id: "alexandria", title: "Alexandria Day Trip", detail: "", places: ["Alexandria"] },
  { id: "fayoum", title: "Fayoum Oasis Day Trip", detail: "", places: ["Fayoum Oasis"] },
];

export interface TripSelections {
  destinationId: DestinationId | null;
  addonIds: AddonId[];
  /** Already formatted for display, or null when no date is picked. */
  dateLabel: string | null;
  adults: number | null;
  children: number | null;
}

/** Details the concierge picked up from the conversation. */
export interface ChatDetails {
  dates: string;
  guests: string;
  destinations: string[];
  preferences: string[];
}

export const EMPTY_CHAT_DETAILS: ChatDetails = { dates: "", guests: "", destinations: [], preferences: [] };

export interface GuestLabels {
  adult: string;
  adults: string;
  child: string;
  children: string;
}

const EN_GUESTS: GuestLabels = { adult: "adult", adults: "adults", child: "child", children: "children" };

export interface TripSummary {
  dates: string;
  guests: string;
  destinations: string[];
  preferences: string[];
}

export function destinationLabel(id: DestinationId | null): string {
  const d = DESTINATIONS.find((x) => x.id === id);
  return d ? `${d.title} ${d.detail}`.trim() : "";
}

export function addonLabels(ids: AddonId[]): string[] {
  return ADDONS.filter((a) => ids.includes(a.id)).map((a) => a.title);
}

/**
 * The live trip summary. Choices made in Steps 1-3 win over what the chat
 * mentioned; places from both are merged without duplicates.
 */
export function buildTripSummary(
  sel: TripSelections,
  chat: ChatDetails,
  labels: GuestLabels = EN_GUESTS,
): TripSummary {
  let guests = chat.guests;
  if (sel.adults !== null || (sel.children !== null && sel.children > 0)) {
    const parts: string[] = [];
    if (sel.adults !== null) parts.push(`${sel.adults} ${sel.adults === 1 ? labels.adult : labels.adults}`);
    if (sel.children !== null && sel.children > 0)
      parts.push(`${sel.children} ${sel.children === 1 ? labels.child : labels.children}`);
    guests = parts.join(", ");
  }

  const places: string[] = [];
  const add = (p: string) => {
    const t = p.trim();
    if (t && !places.some((x) => x.toLowerCase() === t.toLowerCase())) places.push(t);
  };
  DESTINATIONS.find((d) => d.id === sel.destinationId)?.places.forEach(add);
  ADDONS.filter((a) => sel.addonIds.includes(a.id)).forEach((a) => a.places.forEach(add));
  chat.destinations.forEach(add);

  return {
    dates: sel.dateLabel ?? chat.dates,
    guests,
    destinations: places,
    preferences: chat.preferences.map((p) => p.trim()).filter(Boolean),
  };
}
