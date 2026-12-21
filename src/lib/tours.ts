import type { AddonId, DestinationId } from "./trip";
import type { Rates, TourKind } from "./pricing";

export const TOUR_SLUGS = [
  "sharm-el-sheikh-to-cairo-day-trip",
  "hurghada-to-cairo-day-trip",
  "cairo-to-alexandria-day-trip",
  "cairo-to-fayoum-oasis-day-trip",
  "nile-cruise-4-days",
  "7-day-classic-egypt",
  "10-day-grand-egypt-odyssey",
] as const;
export type TourSlug = (typeof TOUR_SLUGS)[number];

export type TransportKey = "trFlight" | "trOverland" | "trIntl" | "trCruise";
export type TitleKey = "tt1" | "tt2" | "tt3" | "tt4" | "tt5" | "tt6" | "tt7";
export type DurationKey = "d1" | "d4" | "d7" | "d10";

export interface ItineraryStop {
  label: string;
  title: string;
  text: string;
}

export interface Tour {
  slug: TourSlug;
  kind: TourKind;
  title: string;
  titleKey: TitleKey;
  durationKey: DurationKey;
  transportKey: TransportKey;
  photoAlt: string;
  places: string[];
  summary: string;
  overview: string[];
  itinerary: ItineraryStop[];
  included: string[];
  excluded: string[];
}

const CAIRO_INCLUDED = [
  "Hotel-to-hotel A/C transfers with a Ministry of Tourism licensed driver",
  "Round-trip domestic flights",
  "Giza Pyramids & Grand Egyptian Museum (GEM) tickets",
  "Private Egyptologist guide",
  "Lunch",
  "3 artisan centers: Spices & Herbs, Natural Perfumes/Oils, Papyrus Institute",
];
const CAIRO_EXCLUDED = ["Camel ride", "Morning Nile felucca", "Drinks", "Tipping", "Personal expenses"];
const cairoDay = (from: string): ItineraryStop[] => [
  { label: "Morning", title: `Hotel pick-up and flight from ${from} to Cairo`, text: `A/C transfer from your hotel to ${from} airport and domestic flight to Cairo, where your private Egyptologist guide meets you.` },
  { label: "Late morning", title: "Giza Pyramids", text: "Explore the Giza plateau and its pyramids with your guide." },
  { label: "Midday", title: "Lunch", text: "Lunch at a local restaurant." },
  { label: "Afternoon", title: "Grand Egyptian Museum (GEM)", text: "A guided visit to the Grand Egyptian Museum." },
  { label: "Afternoon", title: "Artisan centers", text: "Visits to three artisan centers: Spices & Herbs, Natural Perfumes/Oils and the Papyrus Institute." },
  { label: "Evening", title: `Return flight to ${from}`, text: `Transfer to Cairo airport, flight back to ${from} and A/C transfer to your hotel.` },
];
const CRUISE_DAYS = (n: number): ItineraryStop[] => [
  { label: `Day ${n}`, title: "Aswan – board the Nile cruise", text: "Arrive in Aswan and board your 5-Star Deluxe Nile cruise." },
  { label: `Day ${n + 1}`, title: "Sailing the Nile", text: "Cruise north from Aswan towards Luxor." },
  { label: `Day ${n + 2}`, title: "Luxor", text: "Arrive in Luxor aboard the cruise." },
  { label: `Day ${n + 3}`, title: "Disembark in Luxor", text: "The cruise ends in Luxor." },
];

export const TOURS: Tour[] = [
  {
    slug: "sharm-el-sheikh-to-cairo-day-trip",
    kind: "day",
    title: "Sharm El Sheikh to Cairo One-Day Trip",
    titleKey: "tt1",
    durationKey: "d1",
    transportKey: "trFlight",
    photoAlt: "Sharm El Sheikh to Cairo day trip",
    places: ["Sharm El Sheikh", "Cairo", "Giza"],
    summary: "Hotel-to-hotel by domestic flight: the Giza Pyramids and the Grand Egyptian Museum with a private Egyptologist guide.",
    overview: [
      "Swap the beach for five thousand years of history in a single day. A round-trip domestic flight takes you from Sharm El Sheikh to Cairo, hotel to hotel.",
      "With your private Egyptologist guide you visit the Giza Pyramids and the Grand Egyptian Museum, have lunch, and stop at three artisan centers before flying back the same evening.",
    ],
    itinerary: cairoDay("Sharm El Sheikh"),
    included: CAIRO_INCLUDED,
    excluded: CAIRO_EXCLUDED,
  },
  {
    slug: "hurghada-to-cairo-day-trip",
    kind: "day",
    title: "Hurghada to Cairo One-Day Trip",
    titleKey: "tt2",
    durationKey: "d1",
    transportKey: "trFlight",
    photoAlt: "Hurghada to Cairo day trip",
    places: ["Hurghada", "Cairo", "Giza"],
    summary: "Hotel-to-hotel by domestic flight from Hurghada: the Giza Pyramids and the Grand Egyptian Museum with a private Egyptologist guide.",
    overview: [
      "See Cairo's greatest sights without giving up your Red Sea stay. Round-trip domestic flights from Hurghada turn a long road journey into a comfortable day out, hotel to hotel.",
      "With your private Egyptologist guide you visit the Giza Pyramids and the Grand Egyptian Museum, have lunch, and stop at three artisan centers before flying back the same evening.",
    ],
    itinerary: cairoDay("Hurghada"),
    included: CAIRO_INCLUDED,
    excluded: CAIRO_EXCLUDED,
  },
  {
    slug: "cairo-to-alexandria-day-trip",
    kind: "day",
    title: "Alexandria Day Trip",
    titleKey: "tt3",
    durationKey: "d1",
    transportKey: "trOverland",
    photoAlt: "Alexandria day trip",
    places: ["Cairo", "Alexandria"],
    summary: "A private air-conditioned drive from Cairo to the Mediterranean: Qaitbay Citadel, Bibliotheca Alexandrina, the Catacombs and a seafood lunch.",
    overview: [
      "Leave Cairo behind in a comfortable private air-conditioned vehicle and head for Egypt's Mediterranean capital.",
      "Alexandria layers Greek, Roman and modern Egypt along one seafront: the Qaitbay Citadel, the Bibliotheca Alexandrina and the Catacombs, with a Mediterranean seafood lunch in between.",
    ],
    itinerary: [
      { label: "Morning", title: "Private transfer from Cairo", text: "Pick-up from your Cairo hotel and private drive to Alexandria in an air-conditioned vehicle." },
      { label: "Late morning", title: "Catacombs", text: "Descend into Alexandria's ancient catacombs." },
      { label: "Midday", title: "Qaitbay Citadel", text: "Visit the fortress on the harbour and take in the views over the Mediterranean." },
      { label: "Lunch", title: "Mediterranean seafood lunch", text: "Fresh seafood at a restaurant by the sea." },
      { label: "Afternoon", title: "Bibliotheca Alexandrina", text: "See the modern library built in the spirit of the ancient one." },
      { label: "Evening", title: "Return to Cairo", text: "Private drive back to your hotel in Cairo." },
    ],
    included: ["Private A/C vehicle transfer from Cairo and back", "Qaitbay Citadel", "Bibliotheca Alexandrina", "Catacombs", "Mediterranean seafood lunch"],
    excluded: ["Drinks", "Tipping", "Personal expenses"],
  },
  {
    slug: "cairo-to-fayoum-oasis-day-trip",
    kind: "day",
    title: "Fayoum Oasis Day Trip",
    titleKey: "tt4",
    durationKey: "d1",
    transportKey: "trOverland",
    photoAlt: "Fayoum Oasis day trip",
    places: ["Cairo", "Fayoum Oasis"],
    summary: "A private 4x4 safari day from Cairo to Wadi El Rayan waterfalls, Magic Lake and Wadi Al-Hitan, the Valley of the Whales.",
    overview: [
      "Trade the city for open desert. A private 4x4 overland transfer takes you from Cairo into the Fayoum Oasis.",
      "The day links the Wadi El Rayan waterfalls, the shifting colours of Magic Lake and the fossil beds of Wadi Al-Hitan, the Valley of the Whales, with a desert safari across the dunes.",
    ],
    itinerary: [
      { label: "Morning", title: "Private 4x4 transfer from Cairo", text: "Pick-up from your Cairo hotel and private overland drive to the Fayoum Oasis." },
      { label: "Late morning", title: "Wadi El Rayan waterfalls", text: "Stop at the waterfalls between the two lakes of Wadi El Rayan." },
      { label: "Midday", title: "Desert safari and Magic Lake", text: "Drive across the dunes by 4x4 to Magic Lake." },
      { label: "Afternoon", title: "Wadi Al-Hitan (Valley of the Whales)", text: "Walk among the fossil whale skeletons lying in the open desert." },
      { label: "Evening", title: "Return to Cairo", text: "Private drive back to your hotel in Cairo." },
    ],
    included: ["Private 4x4 / overland transfer from Cairo and back", "Wadi El Rayan waterfalls", "Magic Lake", "Wadi Al-Hitan (Valley of the Whales)", "Desert safari"],
    excluded: ["Drinks", "Tipping", "Personal expenses"],
  },
  {
    slug: "nile-cruise-4-days",
    kind: "multi",
    title: "5-Star Deluxe Nile Cruise (4 Days / 3 Nights)",
    titleKey: "tt5",
    durationKey: "d4",
    transportKey: "trCruise",
    photoAlt: "5-Star Deluxe Nile cruise",
    places: ["Aswan", "Luxor"],
    summary: "Four days and three nights on a 5-Star Deluxe Nile cruise, starting in Aswan and ending in Luxor.",
    overview: [
      "Sail the Nile the classic way: four days and three nights aboard a 5-Star Deluxe cruise ship.",
      "The cruise starts in Aswan and ends in Luxor, passing the temples and riverbanks of Upper Egypt along the way.",
    ],
    itinerary: CRUISE_DAYS(1),
    included: ["4 days / 3 nights aboard a 5-Star Deluxe Nile cruise", "Cruise from Aswan to Luxor"],
    excluded: ["International flights", "Egypt entry visa", "Tipping", "Personal expenses"],
  },
  {
    slug: "7-day-classic-egypt",
    kind: "multi",
    title: "7-Day Classic Egypt Package",
    titleKey: "tt6",
    durationKey: "d7",
    transportKey: "trIntl",
    photoAlt: "7-Day Classic Egypt package",
    places: ["Cairo", "Giza", "Aswan", "Luxor"],
    summary: "VIP Cairo airport transfers, two Cairo tours with lunch, domestic flights and a 4-day 5-Star Deluxe Nile cruise from Aswan to Luxor.",
    overview: [
      "The essential Egypt in one week. VIP airport transfers in Cairo, two hotel nights and two guided Cairo tours with lunch: the Pyramids and the Grand Egyptian Museum, then Old Cairo, the Citadel and Khan El Khalili.",
      "Domestic flights carry you south for a 4-day / 3-night 5-Star Deluxe Nile cruise that starts in Aswan and ends in Luxor.",
    ],
    itinerary: [
      { label: "Day 1", title: "Arrival in Cairo", text: "VIP airport transfer to your Cairo hotel." },
      { label: "Day 2", title: "Pyramids and the Grand Egyptian Museum", text: "Cairo tour with lunch: the Giza Pyramids and the Grand Egyptian Museum (GEM)." },
      { label: "Day 3", title: "Old Cairo, the Citadel and Khan El Khalili", text: "Cairo tour with lunch, then a domestic flight to Aswan to board the Nile cruise." },
      { label: "Day 4", title: "Sailing the Nile", text: "Cruise north from Aswan towards Luxor aboard your 5-Star Deluxe ship." },
      { label: "Day 5", title: "Luxor", text: "Arrive in Luxor aboard the cruise." },
      { label: "Day 6", title: "Luxor to Cairo", text: "Disembark in Luxor and take a domestic flight back to Cairo." },
      { label: "Day 7", title: "Departure", text: "VIP transfer to Cairo airport." },
    ],
    included: [
      "VIP Cairo airport transfers",
      "2 Cairo hotel nights",
      "2 Cairo tours with lunch (Day 1: Pyramids / GEM; Day 2: Old Cairo / Citadel / Khan El Khalili)",
      "Domestic flights",
      "4 days / 3 nights 5-Star Deluxe Nile cruise, starting in Aswan and ending in Luxor",
    ],
    excluded: ["International flights", "Egypt entry visa"],
  },
  {
    slug: "10-day-grand-egypt-odyssey",
    kind: "multi",
    title: "10-Day Grand Egypt Odyssey",
    titleKey: "tt7",
    durationKey: "d10",
    transportKey: "trIntl",
    photoAlt: "10-Day Grand Egypt Odyssey",
    places: ["Cairo", "Giza", "Fayoum Oasis", "Alexandria", "Aswan", "Luxor"],
    summary: "Everything in the 7-Day Classic package, plus full-day private trips to both Fayoum Oasis and Alexandria with extra Cairo hotel nights.",
    overview: [
      "Our most complete journey: everything in the 7-Day Classic Egypt Package, with more time in the north.",
      "Extra Cairo hotel nights make room for two full-day private trips, one to the Fayoum Oasis and one to Alexandria, before the Nile cruise from Aswan to Luxor.",
    ],
    itinerary: [
      { label: "Day 1", title: "Arrival in Cairo", text: "VIP airport transfer to your Cairo hotel." },
      { label: "Day 2", title: "Pyramids and the Grand Egyptian Museum", text: "Cairo tour with lunch: the Giza Pyramids and the Grand Egyptian Museum (GEM)." },
      { label: "Day 3", title: "Old Cairo, the Citadel and Khan El Khalili", text: "Cairo tour with lunch." },
      { label: "Day 4", title: "Fayoum Oasis", text: "Full-day private trip to the Fayoum Oasis." },
      { label: "Day 5", title: "Alexandria", text: "Full-day private trip to Alexandria." },
      { label: "Day 6", title: "Cairo to Aswan", text: "Domestic flight to Aswan to board the Nile cruise." },
      { label: "Day 7", title: "Sailing the Nile", text: "Cruise north from Aswan towards Luxor aboard your 5-Star Deluxe ship." },
      { label: "Day 8", title: "Luxor", text: "Arrive in Luxor aboard the cruise." },
      { label: "Day 9", title: "Luxor to Cairo", text: "Disembark in Luxor and take a domestic flight back to Cairo." },
      { label: "Day 10", title: "Departure", text: "VIP transfer to Cairo airport." },
    ],
    included: [
      "Everything in the 7-Day Classic Egypt Package",
      "Full-day private trip to Fayoum Oasis",
      "Full-day private trip to Alexandria",
      "Extra Cairo hotel nights",
    ],
    excluded: ["International flights", "Egypt entry visa"],
  },
];

export function findTour(slug: string): Tour | undefined {
  return TOURS.find((t) => t.slug === slug);
}

/** A tour's stored, owner-editable data. */
export interface TourRow extends Rates {
  slug: string;
  gallery: string[];
  overview: string[] | null;
  itinerary: ItineraryStop[] | null;
  included: string[] | null;
  excluded: string[] | null;
}

export interface Catalog {
  tours: TourRow[];
  bankDetails: string;
}

export interface LiveTour extends Tour {
  rates: Rates | null;
  gallery: string[];
}

/** Built-in tour content with the owner's edits from the admin area on top. */
export function liveTour(tour: Tour, catalog: Catalog): LiveTour {
  const row = catalog.tours.find((r) => r.slug === tour.slug);
  if (!row) return { ...tour, rates: null, gallery: [] };
  return {
    ...tour,
    overview: row.overview?.length ? row.overview : tour.overview,
    itinerary: row.itinerary?.length ? row.itinerary : tour.itinerary,
    included: row.included?.length ? row.included : tour.included,
    excluded: row.excluded?.length ? row.excluded : tour.excluded,
    rates: { adult: row.adult, child: row.child, infant: row.infant },
    gallery: row.gallery.filter(Boolean),
  };
}

/** What "Book This Tour" pre-selects in the trip designer; null when the tour has no planner option. */
export function plannerSelectionForTour(
  slug: string | undefined,
): { destinationId: DestinationId | null; addonIds: AddonId[] } | null {
  switch (slug) {
    case "sharm-el-sheikh-to-cairo-day-trip":
      return { destinationId: "sharm", addonIds: [] };
    case "hurghada-to-cairo-day-trip":
      return { destinationId: "hurghada", addonIds: [] };
    case "nile-cruise-4-days":
      return { destinationId: "nile", addonIds: [] };
    case "cairo-to-alexandria-day-trip":
      return { destinationId: null, addonIds: ["alexandria"] };
    case "cairo-to-fayoum-oasis-day-trip":
      return { destinationId: null, addonIds: ["fayoum"] };
    default:
      return null;
  }
}

/** The tour behind each trip designer card. */
export const CARD_TOUR: Record<DestinationId | AddonId, TourSlug> = {
  sharm: "sharm-el-sheikh-to-cairo-day-trip",
  hurghada: "hurghada-to-cairo-day-trip",
  nile: "nile-cruise-4-days",
  alexandria: "cairo-to-alexandria-day-trip",
  fayoum: "cairo-to-fayoum-oasis-day-trip",
};

export const COMPANY = {
  name: "BESMORA TOURS GLOBAL LLC",
  location: "Albuquerque, New Mexico, USA",
  phone: "+1 (505) 423-8484",
  phoneHref: "tel:+15054238484",
  whatsappHref: "https://wa.me/15054238484",
  email: "info@besmoratours.com",
};
