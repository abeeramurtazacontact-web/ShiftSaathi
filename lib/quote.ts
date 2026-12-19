import type { CostEstimate, QuoteVerdict } from "@/types";

/** The three plain-language questions to ask any mover before agreeing. */
export const NEGOTIATION_QUESTIONS = [
  "Is this all-in — transport, packing material, labour and loading/unloading?",
  "Is transit insurance included, and what happens if something breaks?",
  "Are there extra charges for stairs, no lift, waiting time or tolls?",
];

/** Position (0–100) of a value within a linear scale. */
function position(value: number, min: number, max: number) {
  if (max <= min) return 50;
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
}

/**
 * Place a mover's quote against the estimated range.
 *
 * The bar spans 70% of the low estimate to 130% of the high estimate, so a
 * quote far below or far above still lands visibly inside the track.
 */
export function computeQuoteVerdict(
  quote: number,
  estimate: CostEstimate
): QuoteVerdict {
  const safeQuote = Number.isFinite(quote) ? Math.max(0, quote) : 0;
  const domainMin = estimate.low * 0.7;
  const domainMax = estimate.high * 1.3;

  const fairStartPct = position(estimate.low, domainMin, domainMax);
  const fairEndPct = position(estimate.high, domainMin, domainMax);
  const markerPct = position(safeQuote, domainMin, domainMax);

  const verdict: QuoteVerdict["verdict"] =
    safeQuote < estimate.low
      ? "low"
      : safeQuote > estimate.high
        ? "high"
        : "fair";

  const differencePct =
    estimate.total > 0
      ? Math.round(((safeQuote - estimate.total) / estimate.total) * 100)
      : 0;

  return {
    verdict,
    quote: Math.round(safeQuote),
    markerPct: Math.round(markerPct),
    fairStartPct: Math.round(fairStartPct),
    fairEndPct: Math.round(fairEndPct),
    differencePct,
    questions: NEGOTIATION_QUESTIONS,
  };
}
