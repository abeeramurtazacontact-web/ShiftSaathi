import { describe, expect, it } from "vitest";

import { buildBrokerMessages, buildSearchPhrases } from "@/lib/home-hunt";

describe("home hunt brief", () => {
  it("generates English and Roman Urdu Google search links with location and budget", () => {
    const phrases = buildSearchPhrases({
      city: "Islamabad",
      area: "G-11",
      budget: 65000,
      propertyType: "2 bed flat",
      mustHaves: ["gas", "backup"],
    });

    expect(phrases).toHaveLength(4);
    expect(phrases.filter((p) => p.lang === "en")).toHaveLength(2);
    expect(phrases.filter((p) => p.lang === "roman")).toHaveLength(2);
    expect(phrases[0].query).toContain("G-11 Islamabad");
    expect(phrases[0].url).toContain("https://www.google.com/search?q=");
    expect(phrases[2].query).toContain("65 hazar");
  });

  it("builds broker WhatsApp messages in English, Roman Urdu, and Urdu", () => {
    const msgs = buildBrokerMessages({
      city: "Lahore",
      area: "Johar Town",
      budget: 50000,
      propertyType: "3 bed portion",
      mustHaves: ["parking", "quiet"],
    });

    expect(msgs.en).toContain("Johar Town, Lahore");
    expect(msgs.en).toContain("Parking");
    expect(msgs.roman).toContain("parking");
    expect(msgs.ur).toContain("پارکنگ");
    expect(msgs.ur).toContain("Johar Town, Lahore");
    expect(msgs.ur).toContain("پُرسکون گلی");
  });
});
