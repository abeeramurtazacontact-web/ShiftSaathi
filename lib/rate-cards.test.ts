import { describe, expect, it } from "vitest";
import {
  buildEstimateBasis,
  FALLBACK_RATE_CARDS,
  formatMonthLabel,
  getFallbackRateCard,
  selectRateCard,
  toDistanceBand,
} from "@/lib/rate-cards";
import { estimateCost } from "@/lib/estimate";

describe("rate-cards", () => {
  it("picks exact city active rate card before wildcard", () => {
    const picked = selectRateCard(FALLBACK_RATE_CARDS, "Karachi");
    expect(picked?.city).toBe("Karachi");
  });

  it("falls back to wildcard rate card for smaller cities", () => {
    const picked = getFallbackRateCard("Multan");
    expect(picked.city).toBe("*");
  });

  it("prefers real quotes basis only when count >= 5 with valid percentiles", () => {
    const basis = buildEstimateBasis({
      quoteStats: {
        count: 7,
        median: 75000,
        p25: 68000,
        p75: 82000,
        latest_month: "Nov 2026",
      },
      rateCard: getFallbackRateCard("Lahore"),
      rateCardFromDb: true,
    });
    expect(basis.kind).toBe("real_quotes");
    expect(basis.label).toBe("Based on 7 real quotes (Nov 2026)");
  });

  it("falls back to rate card dated X when < 5 quotes", () => {
    const card = getFallbackRateCard("Lahore");
    const basis = buildEstimateBasis({
      quoteStats: { count: 3, median: null, p25: null, p75: null, latest_month: null },
      rateCard: card,
      rateCardFromDb: true,
    });
    expect(basis.kind).toBe("rate_card");
    expect(basis.label).toBe(`Rate card dated ${card.effective_date}`);
  });

  it("uses Illustrative basis when rate card is bundled fallback", () => {
    const basis = buildEstimateBasis({
      rateCard: getFallbackRateCard("Lahore"),
      rateCardFromDb: false,
    });
    expect(basis.kind).toBe("illustrative");
    expect(basis.label).toBe("Illustrative");
  });

  it("classifies coarse distance bands and formats months", () => {
    expect(toDistanceBand(12)).toBe("0-40km");
    expect(toDistanceBand(120)).toBe("41-150km");
    expect(toDistanceBand(380)).toBe("151-450km");
    expect(toDistanceBand(700)).toBe("451-900km");
    expect(toDistanceBand(1200)).toBe("900km+");
    expect(formatMonthLabel("2026-11")).toBe("Nov 2026");
  });

  it("grounds estimate range in real quotes when quoteStats has >= 5 trimmed quotes", () => {
    const res = estimateCost(
      {
        fromCity: "Lahore",
        toCity: "Islamabad",
        moveType: "2 Bedroom",
        items: [],
        moveDate: "",
        distanceKm: 375,
        floors: 2,
        hasElevator: false,
        needPacking: true,
        needInsurance: false,
      },
      {
        quoteStats: {
          count: 6,
          median: 76000,
          p25: 69000,
          p75: 84000,
          latest_month: "Nov 2026",
        },
      }
    );
    expect(res.basis?.kind).toBe("real_quotes");
    expect(res.total).toBe(76000);
    expect(res.low).toBe(69000);
    expect(res.high).toBe(84000);
  });
});
