import { describe, expect, it } from "vitest";

import { parseMoveText } from "@/lib/parse";

describe("parseMoveText — English", () => {
  const parsed = parseMoveText(
    "Moving a 2 bedroom flat from Lahore to Islamabad next month, 3rd floor, no lift, with a fridge and a sofa."
  );

  it("detects the language as English", () => {
    expect(parsed.language).toBe("en");
  });

  it("reads the route cities", () => {
    expect(parsed.fromCity).toBe("Lahore");
    expect(parsed.toCity).toBe("Islamabad");
  });

  it("reads the home size", () => {
    expect(parsed.moveType).toBe("2 Bedroom");
  });

  it("reads floors and the missing lift", () => {
    expect(parsed.floors).toBe(3);
    expect(parsed.hasElevator).toBe(false);
  });

  it("recognises items", () => {
    expect(parsed.itemNames).toContain("Refrigerator");
    expect(parsed.itemNames).toContain("Sofa Set (3+2)");
  });
});

describe("parseMoveText — Roman Urdu", () => {
  const parsed = parseMoveText(
    "Lahore se Islamabad 2 bedroom ghar shift karna hai, teesri manzil, lift nahi, fridge aur sofa."
  );

  it("detects Roman Urdu", () => {
    expect(parsed.language).toBe("roman");
  });

  it("still reads the route and size", () => {
    expect(parsed.fromCity).toBe("Lahore");
    expect(parsed.toCity).toBe("Islamabad");
    expect(parsed.moveType).toBe("2 Bedroom");
  });
});

describe("parseMoveText — Urdu script", () => {
  const parsed = parseMoveText(
    "لاہور سے اسلام آباد دو بیڈ روم گھر، تیسری منزل، لفٹ نہیں، فرج اور صوفہ۔"
  );

  it("detects Urdu", () => {
    expect(parsed.language).toBe("ur");
  });

  it("reads the cities", () => {
    expect(parsed.fromCity).toBe("Lahore");
    expect(parsed.toCity).toBe("Islamabad");
  });
});

describe("parseMoveText — gaps", () => {
  it("reports what is missing when it cannot find cities", () => {
    const parsed = parseMoveText("moving a big house with a sofa and a bed");
    expect(parsed.missing).toContain("from city");
    expect(parsed.missing).toContain("to city");
  });

  it("never throws on empty input", () => {
    const parsed = parseMoveText("");
    expect(parsed.language).toBe("en");
    expect(parsed.missing.length).toBeGreaterThan(0);
  });
});
