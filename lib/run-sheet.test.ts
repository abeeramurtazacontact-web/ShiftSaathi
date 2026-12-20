import { describe, expect, it } from "vitest";

import {
  buildRunSheet,
  buildRunSheetShareText,
  getCountdownDays,
} from "@/lib/run-sheet";

describe("move day run sheet", () => {
  it("builds an intercity timeline with longer travel duration", () => {
    const localSteps = buildRunSheet({
      fromCity: "Lahore",
      toCity: "Lahore",
      moveDate: "",
      startHour: 8,
      distanceKm: 12,
      moveType: "2 Bedroom",
    });
    const intercitySteps = buildRunSheet({
      fromCity: "Lahore",
      toCity: "Islamabad",
      moveDate: "",
      startHour: 8,
      distanceKm: 375,
      moveType: "2 Bedroom",
    });

    expect(localSteps.length).toBeGreaterThanOrEqual(5);
    expect(intercitySteps.find((s) => s.id === "travel")?.title.en).toMatch(/intercity/i);
    expect(localSteps.find((s) => s.id === "travel")?.title.en).toMatch(/1h/i);
  });

  it("computes countdown days accurately relative to today", () => {
    expect(getCountdownDays("")).toBeNull();
    const today = new Date();
    const iso = (offset: number) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;
    };
    expect(getCountdownDays(iso(0))).toBe(0);
    expect(getCountdownDays(iso(5))).toBe(5);
    expect(getCountdownDays(iso(-2))).toBe(-2);
  });

  it("formats WhatsApp share text in English and Urdu", () => {
    const input = {
      fromCity: "Karachi",
      toCity: "Lahore",
      moveDate: "",
      startHour: 9,
      distanceKm: 1200,
      moveType: "3 Bedroom",
    };
    const steps = buildRunSheet(input);
    const en = buildRunSheetShareText(input, steps, "en");
    const ur = buildRunSheetShareText(input, steps, "ur");

    expect(en).toContain("Karachi");
    expect(en).toContain("Lahore");
    expect(ur.length).toBeGreaterThan(50);
  });
});
