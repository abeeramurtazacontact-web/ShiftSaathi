import type { CostEstimate, CostFactor, EstimateResult, MoveInput } from "@/types";
import { estimateCost, buildFallbackPlan, type EstimateOptions } from "@/lib/estimate";
import { getGemini, isAIConfigured, GEMINI_MODEL } from "@/lib/gemini";

interface AIPayload {
  breakdown?: Record<string, number>;
  factors?: CostFactor[];
  summary?: string;
  planMarkdown?: string;
}

const CLAMP_MIN = 0.6;
const CLAMP_MAX = 1.5;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildSystemInstruction() {
  return [
    "You are ShiftSaathi, a moving-cost estimator and relocation planner for the Pakistan market.",
    "You know typical Pakistani packers & movers prices: 14-26 ft trucks, Mazda, loading labour, packing material (cartons/bubble wrap), and common intercity routes (Karachi-Lahore, Lahore-Islamabad). Treat these as illustrative market ranges, not published rates.",
    "Adjust the provided baseline numbers only modestly using your general knowledge. Never invent wildly different figures.",
    "Return Pakistan-specific, practical advice (weather, K-Electric/LESCO/IESCO, SNGPL/SSGC, NADRA, flat vs house living).",
  ].join(" ");
}

function buildUserPrompt(input: MoveInput, baseline: CostEstimate) {
  const baselineLines = baseline.breakdown
    .map((l) => `- ${l.key} (${l.label}): ${Math.round(l.amount)} PKR`)
    .join("\n");
  const itemList =
    input.items.length > 0
      ? input.items.map((i) => `${i.name} x${i.quantity}`).join(", ")
      : "not specified";

  return `Plan a house move in Pakistan and refine the cost estimate.

MOVE DETAILS
- From: ${input.fromCity}
- To: ${input.toCity}
- Move type: ${input.moveType}
- Distance: ~${Math.round(input.distanceKm)} km
- Move date: ${input.moveDate || "not decided"}
- Floors: ${input.floors ?? 0}, Lift available: ${input.hasElevator ? "yes" : "no"}
- Packing service requested: ${input.needPacking !== false ? "yes" : "no"}
- Insurance requested: ${input.needInsurance ? "yes" : "no"}
- Items: ${itemList}

BASELINE ESTIMATE (PKR) — total ${Math.round(baseline.total)} (range ${Math.round(
    baseline.low
  )} - ${Math.round(baseline.high)})
${baselineLines}

Return ONLY valid JSON matching this structure:
{
  "breakdown": { "transport": number, "packing": number, "labour": number, "loading": number, "insurance": number },
  "factors": [{ "label": string, "impact": "increase" | "decrease" | "neutral", "note": string }],
  "summary": string,
  "planMarkdown": string
}

Rules:
- Keep each breakdown value within 60%-150% of the baseline value for that key.
- "summary": 2-3 sentences explaining the estimate and the biggest cost driver, mentioning PKR figures.
- "factors": 3-5 factors affecting this specific move.
- "planMarkdown": a rich GitHub-flavoured markdown plan with these exact H2 sections: "## 30 Days Before", "## 21 Days Before", "## 14 Days Before", "## 7 Days Before", "## Moving Day", "## After the Move", "## Packing Tips for Pakistani Households". Use concise bullet points tailored to this move.`;
}

const RESPONSE_SCHEMA = {
  type: "object" as const,
  properties: {
    breakdown: {
      type: "object" as const,
      properties: {
        transport: { type: "number" as const },
        packing: { type: "number" as const },
        labour: { type: "number" as const },
        loading: { type: "number" as const },
        insurance: { type: "number" as const },
      },
      required: ["transport", "packing", "labour", "loading", "insurance"],
    },
    factors: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          label: { type: "string" as const },
          impact: { type: "string" as const },
          note: { type: "string" as const },
        },
        required: ["label", "impact", "note"],
      },
    },
    summary: { type: "string" as const },
    planMarkdown: { type: "string" as const },
  },
  required: ["breakdown", "factors", "summary", "planMarkdown"],
};

/**
 * Ask Gemini to refine the baseline estimate and write a personalised plan.
 * Returns null when AI is unavailable or fails, so callers can fall back.
 */
export async function refineWithAI(
  input: MoveInput,
  baseline: CostEstimate
): Promise<EstimateResult | null> {
  if (!isAIConfigured()) return null;
  const client = getGemini();
  if (!client) return null;

  try {
    const interaction = await client.interactions.create({
      model: GEMINI_MODEL,
      input: buildUserPrompt(input, baseline),
      system_instruction: buildSystemInstruction(),
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: RESPONSE_SCHEMA,
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AIPayload;
    return mergeAI(input, baseline, parsed);
  } catch (error) {
    console.error("[ShiftSaathi] Gemini estimation failed, using fallback:", error);
    return null;
  }
}

function mergeAI(
  input: MoveInput,
  baseline: CostEstimate,
  ai: AIPayload
): EstimateResult {
  const lines = baseline.breakdown.map((line) => {
    const proposed = ai.breakdown?.[line.key];
    if (typeof proposed !== "number" || !Number.isFinite(proposed) || proposed < 0) {
      return line;
    }
    const clamped = clamp(proposed, line.amount * CLAMP_MIN, line.amount * CLAMP_MAX);
    return { ...line, amount: Math.round(clamped) };
  });

  const total = lines.reduce((sum, l) => sum + l.amount, 0);
  const factors: CostFactor[] =
    Array.isArray(ai.factors) && ai.factors.length > 0
      ? ai.factors
          .filter((f) => f && typeof f.label === "string")
          .slice(0, 6)
          .map((f): CostFactor => ({
            label: String(f.label),
            impact:
              f.impact === "increase" || f.impact === "decrease"
                ? f.impact
                : "neutral",
            note: String(f.note ?? ""),
          }))
      : baseline.factors;

  const summary =
    typeof ai.summary === "string" && ai.summary.trim().length > 0
      ? ai.summary.trim()
      : baseline.summary;

  const estimate: CostEstimate = {
    ...baseline,
    total: baseline.basis?.kind === "real_quotes" ? baseline.total : Math.round(total),
    low: baseline.basis?.kind === "real_quotes" ? baseline.low : Math.round(total * 0.85),
    high: baseline.basis?.kind === "real_quotes" ? baseline.high : Math.round(total * 1.28),
    breakdown: lines,
    factors,
    summary,
    source: "ai",
  };

  const planMarkdown =
    typeof ai.planMarkdown === "string" && ai.planMarkdown.includes("##")
      ? ai.planMarkdown.trim()
      : buildFallbackPlan(input, estimate);

  return { estimate, planMarkdown, aiOffline: false };
}

/** Compute an estimate: Gemini-refined when configured, otherwise the built-in model. */
export async function computeEstimate(
  input: MoveInput,
  opts?: EstimateOptions
): Promise<EstimateResult> {
  const baseline = estimateCost(input, opts);
  const refined = await refineWithAI(input, baseline);
  if (refined) return refined;
  return {
    estimate: baseline,
    planMarkdown: buildFallbackPlan(input, baseline),
    aiOffline: true,
  };
}
