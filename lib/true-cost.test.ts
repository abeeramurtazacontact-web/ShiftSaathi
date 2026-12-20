import { describe, expect, it } from "vitest";

import {
  calculateHomeCost,
  calculateMonthlyCommute,
  compareHomes,
  type HomeOption,
} from "@/lib/true-cost";

const baseA: HomeOption = {
  id: "a",
  label: "Home A",
  rent: 50000,
  securityDeposit: 100000,
  advanceMonths: 1,
  maintenance: 2000,
  utilities: 10000,
  backupPower: 2000,
  commuteKmOneWay: 3,
  commuteDaysPerMonth: 22,
  commuteMode: "car",
  moveCost: 24000,
};

const baseB: HomeOption = {
  id: "b",
  label: "Home B",
  rent: 42000,
  securityDeposit: 84000,
  advanceMonths: 2,
  maintenance: 2000,
  utilities: 10000,
  backupPower: 2000,
  commuteKmOneWay: 4,
  commuteDaysPerMonth: 22,
  commuteMode: "car",
  moveCost: 24000,
};

describe("true-cost calculations", () => {
  it("computes upfront cash, real monthly cost, and 12-month total accurately", () => {
    const result = calculateHomeCost(baseA);
    const commute = calculateMonthlyCommute(baseA);
    expect(commute).toBe(3 * 2 * 22 * 26);
    expect(result.upfrontCash).toBe(100000 + 50000 * 1 + 24000);
    expect(result.monthlyRecurring).toBe(50000 + 2000 + 10000 + 2000 + commute);
    expect(result.realMonthlyCost).toBe(result.monthlyRecurring + 2000);
    expect(result.twelveMonthTotal).toBe(result.monthlyRecurring * 12 + 24000);
  });

  it("changes the ranking sensibly when commute distance increases", () => {
    const closeComparison = compareHomes([baseA, baseB]);
    expect(closeComparison.winner.home.id).toBe("b");

    const farB: HomeOption = { ...baseB, commuteKmOneWay: 25 };
    const farComparison = compareHomes([baseA, farB]);
    expect(farComparison.winner.home.id).toBe("a");
    expect(farComparison.yearlySaving).toBeGreaterThan(0);
    expect(farComparison.commuteKmToFlip).not.toBeNull();
  });

  it("treats walk / remote mode as zero commute cost", () => {
    expect(
      calculateMonthlyCommute({
        commuteKmOneWay: 20,
        commuteDaysPerMonth: 25,
        commuteMode: "walk",
      })
    ).toBe(0);
  });

  it("handles negative or non-finite inputs safely as zero", () => {
    const result = calculateHomeCost({
      ...baseA,
      rent: -100,
      maintenance: Number.NaN,
      commuteKmOneWay: -5,
    });
    expect(result.monthlyCommute).toBe(0);
    expect(result.realMonthlyCost).toBe(14000);
  });
});
