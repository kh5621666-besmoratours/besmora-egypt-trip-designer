export type DestinationId = "sharm" | "hurghada" | "nile";
export type AddonId = "alexandria" | "fayoum";

export const DESTINATIONS: { id: DestinationId; places: string[] }[] = [
  { id: "sharm", places: ["Sharm El Sheikh", "Cairo"] },
  { id: "hurghada", places: ["Hurghada", "Cairo"] },
  { id: "nile", places: ["Aswan", "Luxor"] },
];

export const ADDONS: { id: AddonId; places: string[] }[] = [
  { id: "alexandria", places: ["Alexandria"] },
  { id: "fayoum", places: ["Fayoum Oasis"] },
];

export interface TripSelections {
  destinationId: DestinationId | null;
  addonIds: AddonId[];
  /** Already formatted for display, or null when no date is picked. */
  dateLabel: string | null;
  adults: number | null;
  children: number | null;
  infants: number | null;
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
  adults: string;
  children: string;
  infants: string;
}

const EN_GUESTS: GuestLabels = { adults: "Adults", children: "Children", infants: "Infants" };

export interface TripSummary {
  dates: string;
  guests: string;
  destinations: string[];
  preferences: string[];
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
  const parts: string[] = [];
  if (sel.adults !== null) parts.push(`${sel.adults} ${labels.adults}`);
  if (sel.children) parts.push(`${sel.children} ${labels.children}`);
  if (sel.infants) parts.push(`${sel.infants} ${labels.infants}`);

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
    guests: parts.length ? parts.join(", ") : chat.guests,
    destinations: places,
    preferences: chat.preferences.map((p) => p.trim()).filter(Boolean),
  };
}
