import type { AddonId, DestinationId } from "./trip";

export type TourSlug =
  | "sharm-el-sheikh-to-cairo-day-trip"
  | "hurghada-to-cairo-day-trip"
  | "cairo-to-alexandria-day-trip"
  | "cairo-to-fayoum-oasis-day-trip"
  | "7-day-classic-egypt"
  | "10-day-grand-egypt-odyssey";

export type Transport = "Domestic Flight" | "Private Overland" | "International Arrival";
export type TourPhoto = "sharm" | "hurghada" | "alexandria" | "fayoum" | "giza" | "abusimbel";

export interface ItineraryStop {
  label: string;
  title: string;
  text: string;
}

export interface Tour {
  slug: TourSlug;
  group: "One-Day Trips" | "Multi-Day International Packages";
  title: string;
  subtitle: string;
  duration: string;
  transport: Transport;
  photo: TourPhoto;
  photoAlt: string;
  places: string[];
  summary: string;
  overview: string[];
  itinerary: ItineraryStop[];
  included: string[];
  excluded: string[];
}

const COMMON_EXCLUDED = [
  "Entry visa for Egypt",
  "Personal expenses",
  "Gratuities",
  "Anything not listed under What's Included",
];

export const TOURS: Tour[] = [
  {
    slug: "sharm-el-sheikh-to-cairo-day-trip",
    group: "One-Day Trips",
    title: "Sharm El Sheikh to Cairo Day Trip",
    subtitle: "Domestic Flight",
    duration: "1 Day",
    transport: "Domestic Flight",
    photo: "sharm",
    photoAlt: "Turquoise Red Sea bay at Sharm El Sheikh",
    places: ["Sharm El Sheikh", "Cairo", "Giza"],
    summary:
      "Fly from the Red Sea to Cairo for the Pyramids, the Sphinx and the Egyptian Museum with a private Egyptologist.",
    overview: [
      "Swap the beach for five thousand years of history in a single day. A round-trip domestic flight takes you from Sharm El Sheikh to Cairo, where your private Egyptologist guide and vehicle are waiting.",
      "You stand before the Giza Pyramids and the Sphinx, sit down to lunch, and walk the galleries of the Egyptian Museum before flying back to Sharm El Sheikh the same evening.",
    ],
    itinerary: [
      {
        label: "Morning",
        title: "Flight from Sharm El Sheikh to Cairo",
        text: "Private transfer from your hotel to Sharm El Sheikh airport and domestic flight to Cairo, where your Egyptologist guide meets you.",
      },
      {
        label: "Late morning",
        title: "Giza Pyramids and the Sphinx",
        text: "Explore the Giza plateau with your guide: the Great Pyramid, its neighbours and the Sphinx.",
      },
      { label: "Midday", title: "Lunch", text: "Lunch at a local restaurant in Cairo." },
      {
        label: "Afternoon",
        title: "Egyptian Museum",
        text: "A guided visit through the museum's collection of pharaonic treasures.",
      },
      {
        label: "Evening",
        title: "Return flight to Sharm El Sheikh",
        text: "Transfer to Cairo airport, flight back to Sharm El Sheikh and private transfer to your hotel.",
      },
    ],
    included: [
      "Round-trip domestic flights Sharm El Sheikh – Cairo",
      "Giza Pyramids and the Sphinx",
      "Egyptian Museum",
      "Private Egyptologist guide",
      "Lunch",
      "Private transfers in Sharm El Sheikh and Cairo",
    ],
    excluded: ["International flights", ...COMMON_EXCLUDED],
  },
  {
    slug: "hurghada-to-cairo-day-trip",
    group: "One-Day Trips",
    title: "Hurghada to Cairo Day Trip",
    subtitle: "Domestic Flight",
    duration: "1 Day",
    transport: "Domestic Flight",
    photo: "hurghada",
    photoAlt: "Passenger jet on the apron at Hurghada",
    places: ["Hurghada", "Cairo", "Giza"],
    summary:
      "A round-trip flight from Hurghada to Cairo for the Pyramids, the Sphinx and the Egyptian Museum with a private guide.",
    overview: [
      "See Cairo's greatest sights without giving up your Red Sea stay. Round-trip domestic flights from Hurghada turn a long road journey into a comfortable day out.",
      "A private guide and private transfers take care of every step, from your hotel door to the Giza Pyramids, the Sphinx and the Egyptian Museum, and back again.",
    ],
    itinerary: [
      {
        label: "Morning",
        title: "Flight from Hurghada to Cairo",
        text: "Private transfer from your hotel to Hurghada airport and domestic flight to Cairo, where your private guide meets you.",
      },
      {
        label: "Late morning",
        title: "Giza Pyramids and the Sphinx",
        text: "Tour the Giza plateau with your guide and see the Pyramids and the Sphinx up close.",
      },
      {
        label: "Afternoon",
        title: "Egyptian Museum",
        text: "A guided walk through the highlights of the Egyptian Museum.",
      },
      {
        label: "Evening",
        title: "Return flight to Hurghada",
        text: "Transfer to Cairo airport, flight back to Hurghada and private transfer to your hotel.",
      },
    ],
    included: [
      "Round-trip domestic flights Hurghada – Cairo",
      "Giza Pyramids and the Sphinx",
      "Egyptian Museum",
      "Private guide",
      "Private transfers in Hurghada and Cairo",
    ],
    excluded: ["International flights", "Meals", ...COMMON_EXCLUDED],
  },
  {
    slug: "cairo-to-alexandria-day-trip",
    group: "One-Day Trips",
    title: "Cairo to Alexandria Day Trip",
    subtitle: "Private Overland Transfer",
    duration: "1 Day",
    transport: "Private Overland",
    photo: "alexandria",
    photoAlt: "Citadel of Qaitbay on the Alexandria seafront",
    places: ["Cairo", "Alexandria"],
    summary:
      "A private air-conditioned drive from Cairo to the Mediterranean: Qaitbay Citadel, Bibliotheca Alexandrina, the Catacombs and a seafood lunch.",
    overview: [
      "Leave Cairo behind in a comfortable private air-conditioned vehicle and head for Egypt's Mediterranean capital.",
      "Alexandria layers Greek, Roman and modern Egypt along one seafront: the Qaitbay Citadel, the Bibliotheca Alexandrina and the Catacombs, with a Mediterranean seafood lunch in between.",
    ],
    itinerary: [
      {
        label: "Morning",
        title: "Private transfer from Cairo",
        text: "Pick-up from your Cairo hotel and private drive to Alexandria in an air-conditioned vehicle.",
      },
      {
        label: "Late morning",
        title: "Catacombs",
        text: "Descend into Alexandria's ancient catacombs.",
      },
      {
        label: "Midday",
        title: "Qaitbay Citadel",
        text: "Visit the fortress on the harbour and take in the views over the Mediterranean.",
      },
      {
        label: "Lunch",
        title: "Mediterranean seafood lunch",
        text: "Fresh seafood at a restaurant by the sea.",
      },
      {
        label: "Afternoon",
        title: "Bibliotheca Alexandrina",
        text: "See the modern library built in the spirit of the ancient one.",
      },
      {
        label: "Evening",
        title: "Return to Cairo",
        text: "Private drive back to your hotel in Cairo.",
      },
    ],
    included: [
      "Private A/C vehicle transfer from Cairo and back",
      "Qaitbay Citadel",
      "Bibliotheca Alexandrina",
      "Catacombs",
      "Mediterranean seafood lunch",
    ],
    excluded: ["Flights", ...COMMON_EXCLUDED],
  },
  {
    slug: "cairo-to-fayoum-oasis-day-trip",
    group: "One-Day Trips",
    title: "Cairo to Fayoum Oasis Day Trip",
    subtitle: "Private Overland Transfer",
    duration: "1 Day",
    transport: "Private Overland",
    photo: "fayoum",
    photoAlt: "Waterfalls at Wadi El Rayan in Fayoum Oasis",
    places: ["Cairo", "Fayoum Oasis"],
    summary:
      "A private 4x4 day from Cairo to Wadi El Rayan waterfalls, Magic Lake and Wadi Al-Hitan, the Valley of the Whales.",
    overview: [
      "Trade the city for open desert. A private 4x4 overland transfer takes you from Cairo into the Fayoum Oasis.",
      "The day links the Wadi El Rayan waterfalls, the shifting colours of Magic Lake and the fossil beds of Wadi Al-Hitan, the Valley of the Whales, with a desert safari across the dunes.",
    ],
    itinerary: [
      {
        label: "Morning",
        title: "Private 4x4 transfer from Cairo",
        text: "Pick-up from your Cairo hotel and private overland drive to the Fayoum Oasis.",
      },
      {
        label: "Late morning",
        title: "Wadi El Rayan waterfalls",
        text: "Stop at the waterfalls between the two lakes of Wadi El Rayan.",
      },
      {
        label: "Midday",
        title: "Desert safari and Magic Lake",
        text: "Drive across the dunes by 4x4 to Magic Lake.",
      },
      {
        label: "Afternoon",
        title: "Wadi Al-Hitan (Valley of the Whales)",
        text: "Walk among the fossil whale skeletons lying in the open desert.",
      },
      {
        label: "Evening",
        title: "Return to Cairo",
        text: "Private drive back to your hotel in Cairo.",
      },
    ],
    included: [
      "Private 4x4 / overland transfer from Cairo and back",
      "Wadi El Rayan waterfalls",
      "Magic Lake",
      "Wadi Al-Hitan (Valley of the Whales)",
      "Desert safari",
    ],
    excluded: ["Flights", "Meals", ...COMMON_EXCLUDED],
  },
  {
    slug: "7-day-classic-egypt",
    group: "Multi-Day International Packages",
    title: "7-Day Classic Egypt Package",
    subtitle: "International Arrival in Cairo",
    duration: "7 Days",
    transport: "International Arrival",
    photo: "giza",
    photoAlt: "The Pyramids of Giza and the Sphinx in morning light",
    places: ["Cairo", "Giza", "Luxor", "Aswan"],
    summary:
      "VIP arrival in Cairo, the Pyramids, domestic flights to Luxor and Aswan, a Nile cruise or hotels, and private guiding throughout.",
    overview: [
      "The essential Egypt in one week, starting the moment you land: VIP airport meet and assist in Cairo, then the Pyramids and the city's great sights.",
      "Domestic flights carry you south to Luxor and Aswan, where you travel by Nile cruise or stay in hotels, with full private guiding from the first day to the last.",
    ],
    itinerary: [
      {
        label: "Day 1",
        title: "Arrival in Cairo",
        text: "VIP airport meet and assist on your international arrival, and private transfer to your hotel.",
      },
      {
        label: "Day 2",
        title: "Pyramids and Cairo",
        text: "The Giza Pyramids and the Sphinx with your private guide, followed by Cairo touring.",
      },
      {
        label: "Day 3",
        title: "Cairo to Luxor",
        text: "Domestic flight to Luxor. Begin touring with your guide and settle into your Nile cruise or hotel.",
      },
      {
        label: "Day 4",
        title: "Luxor",
        text: "A full day among Luxor's temples and tombs with your private guide.",
      },
      {
        label: "Day 5",
        title: "Along the Nile to Aswan",
        text: "Continue south towards Aswan by Nile cruise, or travel between your hotels.",
      },
      {
        label: "Day 6",
        title: "Aswan and return to Cairo",
        text: "Guided touring in Aswan, then a domestic flight back to Cairo.",
      },
      {
        label: "Day 7",
        title: "Departure",
        text: "Private transfer to Cairo airport for your international flight.",
      },
    ],
    included: [
      "VIP airport meet & assist in Cairo",
      "Giza Pyramids and Cairo tours",
      "Domestic flights to Luxor & Aswan",
      "Nile cruise or hotels",
      "Full private guiding",
      "Private transfers",
    ],
    excluded: ["International flights to and from Cairo", ...COMMON_EXCLUDED],
  },
  {
    slug: "10-day-grand-egypt-odyssey",
    group: "Multi-Day International Packages",
    title: "10-Day Grand Egypt Odyssey",
    subtitle: "International Arrival in Cairo",
    duration: "10 Days",
    transport: "International Arrival",
    photo: "abusimbel",
    photoAlt: "The colossal statues of Abu Simbel at sunrise",
    places: ["Cairo", "Luxor", "Aswan", "Abu Simbel", "Red Sea", "Alexandria"],
    summary:
      "VIP reception in Cairo, then Cairo, Luxor, Aswan and Abu Simbel in depth, with a Red Sea or Alexandria extension and luxury stays.",
    overview: [
      "Our most complete journey through Egypt. After a VIP airport reception in Cairo, you explore the capital, Luxor, Aswan and Abu Simbel in depth.",
      "The trip closes with an extension of your choice, to the Red Sea or to Alexandria, with luxury accommodations and private transfers all the way.",
    ],
    itinerary: [
      {
        label: "Day 1",
        title: "Arrival in Cairo",
        text: "VIP airport reception on your international arrival, and private transfer to your luxury hotel.",
      },
      {
        label: "Day 2",
        title: "Giza and Cairo",
        text: "The Giza Pyramids and the Sphinx, followed by Cairo touring.",
      },
      {
        label: "Day 3",
        title: "Cairo in depth",
        text: "A second day for the capital's museums, monuments and old quarters.",
      },
      {
        label: "Day 4",
        title: "Cairo to Luxor",
        text: "Travel south to Luxor and begin exploring.",
      },
      { label: "Day 5", title: "Luxor", text: "A full day among Luxor's temples and tombs." },
      { label: "Day 6", title: "Luxor to Aswan", text: "Continue along the Nile to Aswan." },
      { label: "Day 7", title: "Aswan", text: "Touring in and around Aswan." },
      { label: "Day 8", title: "Abu Simbel", text: "Visit the great temples of Abu Simbel." },
      {
        label: "Day 9",
        title: "Red Sea or Alexandria extension",
        text: "Unwind on the Red Sea coast, or discover Alexandria on the Mediterranean.",
      },
      {
        label: "Day 10",
        title: "Departure",
        text: "Private transfer to Cairo airport for your international flight.",
      },
    ],
    included: [
      "VIP airport reception in Cairo",
      "Comprehensive touring of Cairo, Luxor, Aswan and Abu Simbel",
      "Red Sea or Alexandria extension",
      "Luxury accommodations",
      "Private transfers",
    ],
    excluded: ["International flights to and from Cairo", ...COMMON_EXCLUDED],
  },
];

export function findTour(slug: string): Tour | undefined {
  return TOURS.find((t) => t.slug === slug);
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
    case "cairo-to-alexandria-day-trip":
      return { destinationId: null, addonIds: ["alexandria"] };
    case "cairo-to-fayoum-oasis-day-trip":
      return { destinationId: null, addonIds: ["fayoum"] };
    default:
      return null;
  }
}

/** The tour page each trip designer card opens. */
export const CARD_TOUR: Partial<Record<DestinationId | AddonId, TourSlug>> = {
  sharm: "sharm-el-sheikh-to-cairo-day-trip",
  hurghada: "hurghada-to-cairo-day-trip",
  nile: "7-day-classic-egypt",
  alexandria: "cairo-to-alexandria-day-trip",
  fayoum: "cairo-to-fayoum-oasis-day-trip",
};
