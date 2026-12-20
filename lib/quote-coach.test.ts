import { describe, expect, it } from "vitest";

import { analyzeMoverQuote, type MoverQuote } from "@/lib/quote-coach";

const riskyQuote: MoverQuote = {
  id: "r1",
  label: "Shady Mover",
  price: 45000,
  advancePct: 60,
  format: "verbal",
  hasInsurance: false,
  included: {
    transport: true,
    labour: true,
    packing: false,
    stairs: false,
    waiting: false,
    acDismantle: false,
  },
  notes: "",
};

const solidQuote: MoverQuote = {
  id: "s1",
  label: "Clear Mover",
  price: 75000,
  advancePct: 15,
  format: "written",
  hasInsurance: true,
  included: {
    transport: true,
    labour: true,
    packing: true,
    stairs: true,
    waiting: true,
    acDismantle: true,
  },
  notes: "",
};

describe("analyzeMoverQuote", () => {
  it("flags a verbal-only, high-advance quote with clear reasons", () => {
    const res = analyzeMoverQuote(riskyQuote);
    const codes = res.flags.map((f) => f.code);
    expect(codes).toContain("verbal_only");
    expect(codes).toContain("high_advance");
    expect(codes).toContain("no_packing");
    expect(codes).toContain("no_stairs");
    expect(codes).toContain("no_waiting");
    expect(codes).toContain("no_insurance");
    expect(res.riskLevel).toBe("high");
    expect(res.advanceAmount).toBe(27000);
  });

  it("scores a written, low-advance, fully covered quote as low risk", () => {
    const res = analyzeMoverQuote(solidQuote, { low: 65000, high: 90000 });
    expect(res.flags).toHaveLength(0);
    expect(res.riskLevel).toBe("low");
    expect(res.rangeVerdict).toBe("fair");
  });

  it("flags quotes outside the estimate range", () => {
    const low = analyzeMoverQuote(solidQuote, { low: 85000, high: 110000 });
    expect(low.rangeVerdict).toBe("below");
    expect(low.flags.some((f) => f.code === "below_range")).toBe(true);

    const high = analyzeMoverQuote(solidQuote, { low: 40000, high: 60000 });
    expect(high.rangeVerdict).toBe("above");
    expect(high.flags.some((f) => f.code === "above_range")).toBe(true);
  });

  it("builds call scripts in English, Urdu, and Roman Urdu plus a WhatsApp prompt", () => {
    const res = analyzeMoverQuote(riskyQuote);
    expect(res.callScript.en.length).toBeGreaterThanOrEqual(5);
    expect(res.callScript.ur.length).toBeGreaterThanOrEqual(5);
    expect(res.callScript.roman.length).toBeGreaterThanOrEqual(5);
    expect(res.whatsappMessage).toContain("written itemised quote");
  });
});
