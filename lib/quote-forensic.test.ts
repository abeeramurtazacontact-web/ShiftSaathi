import { describe, expect, it } from "vitest";

import {
  FORENSIC_SAMPLES,
  analyzeQuoteText,
  forensicToMoverQuote,
} from "@/lib/quote-forensic";

describe("analyzeQuoteText (WhatsApp Quote Forensic Scanner)", () => {
  it("extracts headline price, high advance, trap phrases, and shadow bill from a messy Roman Urdu trap", () => {
    const report = analyzeQuoteText(FORENSIC_SAMPLES[0].text);
    expect(report.headlinePrice).toBe(52000);
    expect(report.advancePct).toBe(60);
    expect(report.advanceAmount).toBe(31200);
    expect(report.riskLevel).toBe("high");
    expect(report.trapSpans.length).toBeGreaterThanOrEqual(4);
    expect(report.hiddenAddons.length).toBeGreaterThanOrEqual(4);
    expect(report.shadowBillTotal).toBeGreaterThan(report.headlinePrice!);
    expect(report.trapGapPct).toBeGreaterThan(30);
    expect(report.included.packing).toBe(false);
    expect(report.included.acDismantle).toBe(false);
    expect(report.hasInsurance).toBe(false);
  });

  it("parses shorthand '38k', 'half advance', and 'no refund' accurately", () => {
    const report = analyzeQuoteText(FORENSIC_SAMPLES[1].text);
    expect(report.headlinePrice).toBe(38000);
    expect(report.advancePct).toBe(50);
    expect(report.trapSpans.some((s) => s.ruleId === "no-refund")).toBe(true);
    expect(report.trapSpans.some((s) => s.ruleId === "waiting-extra")).toBe(true);
  });

  it("recognizes a transparent all-inclusive written quote as low risk", () => {
    const report = analyzeQuoteText(FORENSIC_SAMPLES[2].text);
    expect(report.headlinePrice).toBe(78000);
    expect(report.advancePct).toBe(20);
    expect(report.isVerbalOrChat).toBe(false);
    expect(report.hasInsurance).toBe(true);
    expect(report.hiddenAddons).toHaveLength(0);
    expect(report.riskLevel).toBe("low");
  });

  it("supports lakh shorthand and Urdu numerals", () => {
    expect(analyzeQuoteText("1.2 lac total").headlinePrice).toBe(120000);
    expect(analyzeQuoteText("کل ریٹ ۶۵۰۰۰ روپے").headlinePrice).toBe(65000);
  });

  it("converts a forensic report cleanly to a MoverQuote", () => {
    const report = analyzeQuoteText(FORENSIC_SAMPLES[0].text);
    const quote = forensicToMoverQuote(report, "Scanned Mover");
    expect(quote.price).toBe(52000);
    expect(quote.advancePct).toBe(60);
    expect(quote.format).toBe("verbal");
    expect(quote.hasInsurance).toBe(false);
  });
});
