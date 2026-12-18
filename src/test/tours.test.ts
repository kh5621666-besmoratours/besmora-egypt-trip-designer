import { describe, expect, it } from "vitest";
import { TOURS, plannerSelectionForTour } from "@/lib/tours";

describe("tour booking", () => {
  it("has the six tour pages", () => {
    expect(TOURS).toHaveLength(6);
  });

  it("pre-selects flight day trips as the Step 1 destination", () => {
    expect(plannerSelectionForTour("sharm-el-sheikh-to-cairo-day-trip")).toEqual({ destinationId: "sharm", addonIds: [] });
    expect(plannerSelectionForTour("hurghada-to-cairo-day-trip")).toEqual({ destinationId: "hurghada", addonIds: [] });
  });

  it("pre-selects overland day trips as Step 2 add-ons", () => {
    expect(plannerSelectionForTour("cairo-to-alexandria-day-trip")).toEqual({ destinationId: null, addonIds: ["alexandria"] });
    expect(plannerSelectionForTour("cairo-to-fayoum-oasis-day-trip")).toEqual({ destinationId: null, addonIds: ["fayoum"] });
  });

  it("sends multi-day packages to the inquiry form instead of the planner", () => {
    expect(plannerSelectionForTour("7-day-classic-egypt")).toBeNull();
    expect(plannerSelectionForTour("10-day-grand-egypt-odyssey")).toBeNull();
    expect(plannerSelectionForTour(undefined)).toBeNull();
  });
});
