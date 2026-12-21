import { describe, expect, it } from "vitest";
import { buildTripSummary, EMPTY_CHAT_DETAILS, type TripSelections } from "@/lib/trip";

const none: TripSelections = { destinationId: null, addonIds: [], dateLabel: null, adults: null, children: null, infants: null };

describe("trip summary", () => {
  it("uses what the chat mentioned when nothing is selected", () => {
    const s = buildTripSummary(none, { dates: "March", guests: "2", destinations: ["Cairo", "Luxor"], preferences: [] });
    expect(s).toEqual({ dates: "March", guests: "2", destinations: ["Cairo", "Luxor"], preferences: [] });
  });

  it("lets Step 1-3 selections win over the chat and merges places once", () => {
    const s = buildTripSummary(
      { destinationId: "sharm", addonIds: ["alexandria"], dateLabel: "March 4th, 2027", adults: 2, children: 1, infants: 1 },
      { dates: "March", guests: "5", destinations: ["cairo", "Luxor"], preferences: ["5-star hotels"] },
    );
    expect(s.dates).toBe("March 4th, 2027");
    expect(s.guests).toBe("2 Adults, 1 Children, 1 Infants");
    expect(s.destinations).toEqual(["Sharm El Sheikh", "Cairo", "Alexandria", "Luxor"]);
    expect(s.preferences).toEqual(["5-star hotels"]);
  });

  it("lists the Nile cruise stops and both day trips", () => {
    const s = buildTripSummary({ ...none, destinationId: "nile", addonIds: ["alexandria", "fayoum"], adults: 1 }, EMPTY_CHAT_DETAILS);
    expect(s.destinations).toEqual(["Aswan", "Luxor", "Alexandria", "Fayoum Oasis"]);
  });
});
