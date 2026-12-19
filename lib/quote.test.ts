import { describe, expect, it } from "vitest";

import { estimateCost } from "@/lib/estimate";
import { computeQuoteVerdict } from "@/lib/quote";
import type { MoveInput } from "@/types";

const input: MoveInput = {
  fromCity: "Lahore",
  toCity: "Islamabad",
  moveType: "2 Bedroom",
  items: [
    { id: "King Bed & Mattress", name: "King Bed & Mattress", category: "Bedroom", quantity: 1 },
    { id: "Sofa Set (3+2)", name: "Sofa Set (3+2)", category: "Living Room", quantity: 1 },
  ],
  moveDate: "2026-03-10",
  distanceKm: 380,
  floors: 2,
  hasElevator: false,
  needPacking: true,
  needInsurance: false,
};

const estimate = estimateCost(input);

describe("computeQuoteVerdict", () => {
  it("calls a quote inside the range fair", () => {
    const mid = Math.round((estimate.low + estimate.high) / 2);
    expect(computeQuoteVerdict(mid, estimate).verdict).toBe("fair");
  });

  it("calls a very low quote low", () => {
    expect(computeQuoteVerdict(Math.round(estimate.low * 0.5), estimate).verdict).toBe("low");
  });

  it("calls a very high quote high", () => {
    expect(computeQuoteVerdict(Math.round(estimate.high * 1.5), estimate).verdict).toBe("high");
  });

  it("keeps the marker within the 0–100 track", () => {
    for (const q of [0, estimate.low, estimate.total, estimate.high, estimate.high * 3]) {
      const v = computeQuoteVerdict(q, estimate);
      expect(v.markerPct).toBeGreaterThanOrEqual(0);
      expect(v.markerPct).toBeLessThanOrEqual(100);
      expect(v.fairStartPct).toBeLessThan(v.fairEndPct);
    }
  });

  it("always returns three negotiation questions", () => {
    expect(computeQuoteVerdict(estimate.total, estimate).questions).toHaveLength(3);
  });

  it("computes a signed percentage difference", () => {
    const high = computeQuoteVerdict(Math.round(estimate.total * 1.2), estimate);
    expect(high.differencePct).toBeGreaterThan(0);
    const low = computeQuoteVerdict(Math.round(estimate.total * 0.5), estimate);
    expect(low.differencePct).toBeLessThan(0);
  });
});
