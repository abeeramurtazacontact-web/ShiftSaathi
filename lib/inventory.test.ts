import { describe, expect, it } from "vitest";

import {
  DEFAULT_INVENTORY,
  decodeInventoryFromHash,
  encodeInventoryForHash,
  summarizeInventory,
  toEstimatePrefillMap,
  type InventoryItem,
} from "@/lib/inventory";

describe("inventory helpers", () => {
  it("computes total items, fragile count, dismantling count, and suggested boxes", () => {
    const sample: InventoryItem[] = [
      {
        id: "1",
        room: "bedroom",
        name: "King Bed",
        nameUr: "بیڈ",
        quantity: 1,
        fragile: false,
        needsDismantling: true,
        boxWeight: 0,
      },
      {
        id: "2",
        room: "kitchen",
        name: "Glassware",
        nameUr: "کچن گلاس",
        quantity: 3,
        fragile: true,
        needsDismantling: false,
        boxWeight: 1,
      },
      {
        id: "3",
        room: "misc",
        name: "Zero item",
        nameUr: "صفر",
        quantity: 0,
        fragile: true,
        needsDismantling: true,
        boxWeight: 2,
      },
    ];

    const summary = summarizeInventory(sample);
    expect(summary.totalItemCount).toBe(4);
    expect(summary.uniqueLines).toBe(2);
    expect(summary.fragileCount).toBe(3);
    expect(summary.dismantlingCount).toBe(1);
    expect(summary.suggestedBoxes).toBe(4); // ceil(3 + ceil(0.75)) = 4
    expect(summary.fragileList).toHaveLength(1);
    expect(summary.dismantleList).toHaveLength(1);
  });

  it("returns zero suggested boxes when inventory is empty", () => {
    const empty = DEFAULT_INVENTORY.map((i) => ({ ...i, quantity: 0 }));
    const summary = summarizeInventory(empty);
    expect(summary.totalItemCount).toBe(0);
    expect(summary.suggestedBoxes).toBe(0);
  });

  it("round-trips item counts through the URL hash for estimate prefill", () => {
    const encoded = encodeInventoryForHash(DEFAULT_INVENTORY);
    expect(encoded.length).toBeGreaterThan(0);
    const decoded = decodeInventoryFromHash(`#inventory=${encoded}`);
    const expected = toEstimatePrefillMap(DEFAULT_INVENTORY);
    expect(decoded).toEqual(expected);
  });

  it("returns null for malformed hash input", () => {
    expect(decodeInventoryFromHash("#inventory=%%%bad%%%")).toBeNull();
    expect(decodeInventoryFromHash("#other=123")).toBeNull();
  });
});
