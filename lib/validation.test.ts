import { describe, expect, it } from "vitest";
import {
  leadSchema,
  moverApplicationSchema,
  submitQuoteSchema,
} from "./validation";

describe("validation schemas", () => {
  it("accepts a valid anonymous quote submission", () => {
    const res = submitQuoteSchema.safeParse({
      cityFrom: "Lahore",
      cityTo: "Islamabad",
      homeSize: "2 Bedroom",
      pricePkr: 52000,
      month: "2026-12",
      hasLift: false,
      floors: 2,
      notes: "No packing included",
    });
    expect(res.success).toBe(true);
  });

  it("rejects out-of-range prices or unsupported cities", () => {
    expect(
      submitQuoteSchema.safeParse({
        cityFrom: "UnknownTown",
        cityTo: "Islamabad",
        homeSize: "2 Bedroom",
        pricePkr: 52000,
        month: "2026-12",
      }).success
    ).toBe(false);

    expect(
      submitQuoteSchema.safeParse({
        cityFrom: "Lahore",
        cityTo: "Islamabad",
        homeSize: "2 Bedroom",
        pricePkr: 100,
        month: "2026-12",
      }).success
    ).toBe(false);
  });

  it("enforces zero PII when lead consent is false", () => {
    const noConsentWithEmail = leadSchema.safeParse({
      cityFrom: "Lahore",
      cityTo: "Karachi",
      homeSize: "2 Bedroom",
      consent: false,
      contactEmail: "test@example.com",
    });
    expect(noConsentWithEmail.success).toBe(false);

    const noConsentAnonymous = leadSchema.safeParse({
      cityFrom: "Lahore",
      cityTo: "Karachi",
      homeSize: "2 Bedroom",
      consent: false,
    });
    expect(noConsentAnonymous.success).toBe(true);

    const consentWithoutContact = leadSchema.safeParse({
      cityFrom: "Lahore",
      cityTo: "Karachi",
      homeSize: "2 Bedroom",
      consent: true,
    });
    expect(consentWithoutContact.success).toBe(false);
  });

  it("validates mover pilot application payloads", () => {
    const ok = moverApplicationSchema.safeParse({
      company: "City Movers",
      city: "Lahore",
      services: ["Local shifting", "Packing & cartons"],
      phone: "0300-1234567",
      email: "ops@example.com",
    });
    expect(ok.success).toBe(true);

    const bad = moverApplicationSchema.safeParse({
      company: "A",
      city: "Lahore",
      services: [],
      phone: "12",
      email: "not-an-email",
    });
    expect(bad.success).toBe(false);
  });
});
