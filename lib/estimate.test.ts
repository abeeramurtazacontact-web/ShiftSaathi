import { describe, expect, it } from "vitest";

import { buildFallbackPlan, estimateCost } from "@/lib/estimate";
import type { MoveInput, MoveItem } from "@/types";

function baseInput(overrides: Partial<MoveInput> = {}): MoveInput {
  const items: MoveItem[] = [
    { id: "King Bed & Mattress", name: "King Bed & Mattress", category: "Bedroom", quantity: 1 },
    { id: "Sofa Set (3+2)", name: "Sofa Set (3+2)", category: "Living Room", quantity: 1 },
  ];
  return {
    fromCity: "Lahore",
    toCity: "Islamabad",
    moveType: "2 Bedroom",
    items,
    moveDate: "2026-03-10",
    distanceKm: 380,
    floors: 2,
    hasElevator: false,
    needPacking: true,
    needInsurance: false,
    ...overrides,
  };
}

describe("estimateCost — range shape", () => {
  it("always returns a low-to-high range, never a single number", () => {
    const est = estimateCost(baseInput());
    expect(est.low).toBeLessThan(est.total);
    expect(est.total).toBeLessThan(est.high);
    expect(est.low).toBeGreaterThan(0);
  });

  it("returns deterministic output for the same input", () => {
    const a = estimateCost(baseInput());
    const b = estimateCost(baseInput());
    expect(a.total).toBe(b.total);
  });
});

describe("estimateCost — distance sensitivity", () => {
  it("charges more for 200 km than for 10 km", () => {
    const near = estimateCost(baseInput({ distanceKm: 10, fromCity: "Lahore", toCity: "Lahore" }));
    const far = estimateCost(baseInput({ distanceKm: 200, fromCity: "Lahore", toCity: "Lahore" }));
    expect(far.total).toBeGreaterThan(near.total);
  });

  it("intercity is pricier than a same-distance local move", () => {
    const local = estimateCost(baseInput({ fromCity: "Lahore", toCity: "Lahore", distanceKm: 200 }));
    const intercity = estimateCost(baseInput({ fromCity: "Lahore", toCity: "Multan", distanceKm: 200 }));
    expect(intercity.total).toBeGreaterThan(local.total);
  });
});

describe("estimateCost — size sensitivity", () => {
  it("a full house costs more than a studio/1-bedroom", () => {
    const small = estimateCost(baseInput({ moveType: "1 Bedroom" }));
    const big = estimateCost(baseInput({ moveType: "Full House" }));
    expect(big.total).toBeGreaterThan(small.total);
  });
});

describe("estimateCost — floors & lift", () => {
  it("stairs without a lift cost more than with a lift", () => {
    const withLift = estimateCost(baseInput({ floors: 4, hasElevator: true }));
    const noLift = estimateCost(baseInput({ floors: 4, hasElevator: false }));
    expect(noLift.total).toBeGreaterThan(withLift.total);
  });
});

describe("estimateCost — items", () => {
  it("more (bulky) items raise the packing cost", () => {
    const few = estimateCost(baseInput({ items: [] }));
    const many = estimateCost(
      baseInput({
        items: Array.from({ length: 12 }).map((_, i) => ({
          id: `item-${i}`,
          name: `Item ${i}`,
          category: "Custom",
          quantity: 2,
        })),
      })
    );
    expect(many.total).toBeGreaterThan(few.total);
  });
});

describe("estimateCost — transparency fields", () => {
  it("exposes a confidence label, rate card and formula", () => {
    const est = estimateCost(baseInput());
    expect(est.confidence).toBeDefined();
    expect(["high", "medium", "low"]).toContain(est.confidence!.level);
    expect(est.rateCard && est.rateCard.length).toBeGreaterThan(0);
    expect(est.formula).toContain("Total =");
  });

  it("lowers confidence when the distance is assumed", () => {
    const known = estimateCost(baseInput());
    const assumed = estimateCost(baseInput(), { distanceAssumed: true });
    expect(assumed.confidence!.score).toBeLessThan(known.confidence!.score);
  });
});

describe("buildFallbackPlan", () => {
  it("produces a structured markdown plan without AI", () => {
    const est = estimateCost(baseInput());
    const plan = buildFallbackPlan(baseInput(), est);
    expect(plan).toContain("## Moving Day");
    expect(plan).toContain("## Packing Tips for Pakistani Households");
  });
});
