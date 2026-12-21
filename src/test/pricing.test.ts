import { describe, expect, it } from "vitest";
import { paymentMethod, priceTour, priceTrip } from "@/lib/pricing";

const cairoDay = { adult: 350, child: 250, infant: 150 };
const alexandria = { adult: 500, child: null, infant: null };

describe("pricing", () => {
  it("charges Adult $350, Child $250, Infant $150 on the Cairo day trips", () => {
    expect(priceTour(cairoDay, { adults: 2, children: 1, infants: 1 })).toBe(1100);
  });

  it("prices adults only when no child or infant travels", () => {
    expect(priceTour(alexandria, { adults: 2, children: 0, infants: 0 })).toBe(1000);
  });

  it("gives no total while a needed child or infant rate is still empty", () => {
    expect(priceTour(alexandria, { adults: 2, children: 1, infants: 0 })).toBeNull();
    expect(priceTrip([cairoDay, alexandria], { adults: 1, children: 0, infants: 1 })).toBeNull();
  });

  it("adds up several tours", () => {
    expect(priceTrip([cairoDay, alexandria], { adults: 2, children: 0, infants: 0 })).toBe(1700);
  });
});

describe("payment rules", () => {
  const today = "2027-03-10";
  it("one-day trip booked 4+ days ahead: bank wire (SWIFT)", () => {
    expect(paymentMethod(["day"], "2027-03-14", today)).toBe("swift");
  });
  it("one-day trip booked 3 days or fewer ahead: cash accepted", () => {
    expect(paymentMethod(["day"], "2027-03-13", today)).toBe("cash");
    expect(paymentMethod(["day", "day"], "2027-03-10", today)).toBe("cash");
  });
  it("multi-day packages: always bank wire (SWIFT)", () => {
    expect(paymentMethod(["multi"], "2027-03-11", today)).toBe("swift");
    expect(paymentMethod(["day", "multi"], "2027-03-11", today)).toBe("swift");
  });
  it("no date yet: bank wire (SWIFT)", () => {
    expect(paymentMethod(["day"], null, today)).toBe("swift");
  });
});
