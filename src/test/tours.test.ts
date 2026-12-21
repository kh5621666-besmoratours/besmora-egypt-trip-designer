import { describe, expect, it } from "vitest";
import { TOURS, liveTour, plannerSelectionForTour } from "@/lib/tours";

describe("tours", () => {
  it("has the seven tours", () => {
    expect(TOURS).toHaveLength(7);
  });

  it("pre-selects flight day trips and the Nile cruise as the Step 1 choice", () => {
    expect(plannerSelectionForTour("sharm-el-sheikh-to-cairo-day-trip")).toEqual({ destinationId: "sharm", addonIds: [] });
    expect(plannerSelectionForTour("hurghada-to-cairo-day-trip")).toEqual({ destinationId: "hurghada", addonIds: [] });
    expect(plannerSelectionForTour("nile-cruise-4-days")).toEqual({ destinationId: "nile", addonIds: [] });
  });

  it("pre-selects overland day trips as Step 2 add-ons", () => {
    expect(plannerSelectionForTour("cairo-to-alexandria-day-trip")).toEqual({ destinationId: null, addonIds: ["alexandria"] });
    expect(plannerSelectionForTour("cairo-to-fayoum-oasis-day-trip")).toEqual({ destinationId: null, addonIds: ["fayoum"] });
  });

  it("sends the 7-day and 10-day packages to the booking form instead of the planner", () => {
    expect(plannerSelectionForTour("7-day-classic-egypt")).toBeNull();
    expect(plannerSelectionForTour("10-day-grand-egypt-odyssey")).toBeNull();
  });

  it("shows the owner's edits over the built-in tour content", () => {
    const base = TOURS[0]!;
    const t = liveTour(base, {
      bankDetails: "",
      tours: [{ slug: base.slug, adult: 350, child: 250, infant: 150, gallery: ["a.jpg", ""], overview: null, itinerary: null, included: ["Only this"], excluded: [] }],
    });
    expect(t.rates).toEqual({ adult: 350, child: 250, infant: 150 });
    expect(t.gallery).toEqual(["a.jpg"]);
    expect(t.included).toEqual(["Only this"]);
    expect(t.excluded).toEqual(base.excluded);
  });
});
