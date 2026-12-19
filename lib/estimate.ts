import type {
  BreakdownLine,
  Confidence,
  CostEstimate,
  CostFactor,
  MoveInput,
  MoveType,
  RateLine,
} from "@/types";
import { formatPKR } from "@/lib/utils";

/** Human-readable formula, surfaced in the "How we calculate this" panel. */
export const COST_FORMULA =
  "Total = Transport + Packing material + Labour + Loading/unloading + Insurance (optional)";

/** Illustrative rate card — explanatory, NOT live market data. */
export function buildRateCard(
  isLocal: boolean,
  rooms: number
): RateLine[] {
  const truck = truckClass(rooms);
  return [
    {
      key: "transport",
      label: "Transport / Vehicle",
      rate: isLocal
        ? `Rs 70/km + Rs ${(5000 + 3500 * rooms).toLocaleString("en-PK")} base`
        : `Rs ${truck.rate}/km (${truck.label})`,
      basis: isLocal ? "Intra-city truck & fuel" : "Intercity freight",
    },
    {
      key: "packing",
      label: "Packing material",
      rate: "Rs 4,500 per room + Rs 150 per item (min Rs 3,500)",
      basis: "Cartons, bubble wrap, tape & covers",
    },
    {
      key: "labour",
      label: "Labour (packing crew)",
      rate: "Rs 3,500 + Rs 2,500 per room",
      basis: "Trained packers & helpers",
    },
    {
      key: "loading",
      label: "Loading & unloading",
      rate: "Rs 2,500 + Rs 2,000 per room; +Rs 800 per floor without a lift",
      basis: "Carrying in and out",
    },
    {
      key: "insurance",
      label: "Insurance (optional)",
      rate: "1.5% of declared goods value",
      basis: "Transit cover",
    },
  ];
}

/**
 * Derive a confidence label from how complete the inputs are.
 * Missing details widen the true uncertainty, so we say so plainly.
 */
export function computeConfidence(
  input: MoveInput,
  opts?: { distanceAssumed?: boolean }
): Confidence {
  let score = 100;
  const missing: string[] = [];

  const distanceKnown =
    !opts?.distanceAssumed && typeof input.distanceKm === "number" && input.distanceKm > 0;
  if (!distanceKnown) {
    score -= 18;
    missing.push("An exact distance");
  }
  if (!input.items || input.items.length === 0) {
    score -= 22;
    missing.push("Your item list");
  }
  if (!input.moveDate) {
    score -= 12;
    missing.push("A move date");
  }
  if (input.floors === undefined && !input.hasElevator) {
    score -= 8;
    missing.push("Floor & lift details");
  }
  if (input.fromCity === input.toCity && input.distanceKm > 60) {
    // Same city but a large stated distance is a little unusual.
    score -= 5;
  }

  score = Math.max(20, Math.min(100, score));
  const level = score >= 80 ? "high" : score >= 55 ? "medium" : "low";
  return { level, score, missing };
}

/** Relative size weight per move type. */
const ROOM_FACTOR: Record<MoveType, number> = {
  "1 Bedroom": 1,
  "2 Bedroom": 2,
  "3 Bedroom": 3,
  "Full House": 4,
  Office: 3,
};

/** Intercity truck class per size. */
function truckClass(rooms: number) {
  if (rooms <= 1) return { label: "14 ft truck (Suzuki)", rate: 85 };
  if (rooms <= 2) return { label: "16 ft truck (Mazda)", rate: 120 };
  if (rooms <= 3) return { label: "22 ft truck", rate: 150 };
  return { label: "26 ft container", rate: 175 };
}

const PEAK_MONTHS = new Set([4, 5, 6, 11]); // May, Jun, Jul, Dec (0-indexed)

/** Deterministic, market-informed cost model (PKR). Always available. */
export function estimateCost(
  input: MoveInput,
  opts?: { distanceAssumed?: boolean }
): CostEstimate {
  const rooms = ROOM_FACTOR[input.moveType] ?? 2;
  const distance = Math.max(0, input.distanceKm || 0);
  const isLocal = input.fromCity === input.toCity || distance <= 40;
  const itemCount = input.items.reduce((sum, i) => sum + (i.quantity || 1), 0);

  const lines: BreakdownLine[] = [];
  const factors: CostFactor[] = [];

  // ---- Transport ----
  const truck = truckClass(rooms);
  let transport: number;
  if (isLocal) {
    transport = 5000 + 3500 * rooms + distance * 70;
    factors.push({
      label: "Local move",
      impact: "decrease",
      note: "Same-city moves avoid long-haul fuel and toll costs.",
    });
  } else {
    transport = truck.rate * distance + 2500;
    transport = Math.max(transport, 14000);
    factors.push({
      label: `${Math.round(distance)} km intercity haul`,
      impact: "increase",
      note: `Distance is the single biggest cost driver. A ${truck.label} is recommended for this size.`,
    });
  }
  if (itemCount === 0) {
    factors.push({
      label: "No items listed",
      impact: "neutral",
      note: "Add your furniture for a more accurate estimate.",
    });
  }
  lines.push({
    key: "transport",
    label: "Transport / Vehicle",
    amount: Math.round(transport),
    description: isLocal ? "Intra-city truck & fuel" : `Intercity freight (${truck.label})`,
  });

  // ---- Packing material ----
  const packingRequested = input.needPacking !== false;
  const packing = !packingRequested
    ? 0
    : Math.max(3500, rooms * 4500 + itemCount * 150);
  lines.push({
    key: "packing",
    label: "Packing Material",
    amount: Math.round(packing),
    description: packingRequested
      ? "Cartons, bubble wrap, tape, mattress & sofa covers"
      : "Skipped — you are packing yourself",
  });
  if (!packingRequested) {
    factors.push({
      label: "Self-packing",
      impact: "decrease",
      note: "You chose to pack yourself, reducing material & handling cost.",
    });
  }

  // ---- Labour ----
  const labour = 3500 + 2500 * rooms;
  lines.push({
    key: "labour",
    label: "Labour (Packing Crew)",
    amount: Math.round(labour),
    description: "Trained packers & helpers",
  });

  // ---- Loading / unloading ----
  const floors = Math.max(0, input.floors ?? 0);
  let loading = 2500 + 2000 * rooms;
  if (!input.hasElevator && floors > 0) {
    loading += floors * 800;
    factors.push({
      label: "Stairs / no lift",
      impact: "increase",
      note: `Manually carrying items across ${floors} floor(s) adds labour time.`,
    });
  }
  lines.push({
    key: "loading",
    label: "Loading & Unloading",
    amount: Math.round(loading),
    description: input.hasElevator
      ? "Includes lift access"
      : "Ground-floor / stair handling",
  });

  // ---- Insurance (optional) ----
  const goodsValue = 150000 * rooms + itemCount * 4000;
  const insurance = input.needInsurance ? goodsValue * 0.015 : 0;
  lines.push({
    key: "insurance",
    label: "Insurance (optional)",
    amount: Math.round(insurance),
    description: input.needInsurance
      ? "Transit cover for your goods"
      : "Not selected — add for peace of mind",
  });
  if (input.needInsurance) {
    factors.push({
      label: "Transit insurance added",
      impact: "increase",
      note: "Protects against damage/loss in transit.",
    });
  }

  // ---- Season ----
  const month = input.moveDate ? new Date(input.moveDate).getMonth() : -1;
  if (month >= 0 && PEAK_MONTHS.has(month)) {
    factors.push({
      label: "Peak moving season",
      impact: "increase",
      note: "Summer & year-end are busy — book early, rates are 10–20% higher.",
    });
  }

  const total = lines.reduce((s, l) => s + l.amount, 0);
  const low = Math.round(total * 0.85);
  const high = Math.round(total * 1.28);

  const summary = isLocal
    ? `A ${input.moveType.toLowerCase()} move within ${input.fromCity} covering ~${distance} km. Expect around ${formatPKR(total)}, with a realistic range of ${formatPKR(low)} – ${formatPKR(high)}.`
    : `A ${input.moveType.toLowerCase()} intercity move from ${input.fromCity} to ${input.toCity} (~${distance} km). Expect around ${formatPKR(total)}, ranging ${formatPKR(low)} – ${formatPKR(high)} depending on vehicle, season and access.`;

  return {
    total: Math.round(total),
    low,
    high,
    currency: "PKR",
    breakdown: lines,
    factors,
    summary,
    source: "model",
    confidence: computeConfidence(
      { ...input, distanceKm: distance },
      { distanceAssumed: opts?.distanceAssumed }
    ),
    rateCard: buildRateCard(isLocal, rooms),
    formula: COST_FORMULA,
  };
}

/** Structured fallback moving plan (30 days → after move). */
export function buildFallbackPlan(input: MoveInput, estimate: CostEstimate) {
  const date = input.moveDate
    ? new Date(input.moveDate).toLocaleDateString("en-PK", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "your chosen date";

  const isLocal = input.fromCity === input.toCity || input.distanceKm <= 40;

  return `# Your Moving Plan: ${input.fromCity} → ${input.toCity}

**Move type:** ${input.moveType}
**Move date:** ${date}
**Estimated budget:** ${formatPKR(estimate.total)} (range ${formatPKR(
    estimate.low
  )} – ${formatPKR(estimate.high)})

## 30 Days Before
- Confirm your move date (${date}) and lock it with the mover in writing.
- Get 2–3 quotes from local packers & movers and compare against this estimate.
- Start decluttering: sell, donate or discard items you no longer need.
- Begin collecting free cartons from nearby shops, or order packing material.
- Inform your landlord / society office about the move-out date.

## 21 Days Before
- Book the truck and packing crew (peak season fills up fast).
- Arrange new-home utilities: electricity (K-Electric / LESCO / IESCO), gas (SSGC / SNGPL), and internet.
- Sort paperwork: B-Form / CNIC, school & medical records, bank documents.
- Photograph and label anything valuable for insurance.

## 14 Days Before
- Pack off-season items: books, decorative items, winter clothes.
- Use up perishables in the kitchen; don't pack open food.
- Confirm lift access / stairs arrangement at both addresses.
- Notify banks, schools and offices of your change of address.

## 7 Days Before
- Pack room-by-room, keeping essentials separate for moving day.
- Disassemble large furniture (beds, wardrobes, dining table) and bag the screws.
- Back up and pack electronics in original boxes where possible.
- Charge power banks; keep chargers and documents in one bag.

## Moving Day
- Keep a "first-night box": clothes, toiletries, medicines, chargers, snacks, water.
- Supervise loading and tick items off your inventory list.
${
  isLocal
    ? "- Since this is a local move, do a final walk-through of both homes."
    : "- Do a final walk-through before the truck departs; photograph the loaded vehicle."
}
- Carry valuables (jewellery, cash, documents) with you, never in the truck.
- Note meter readings and hand over keys at the old place.

## After the Move
- Unpack essentials first: kitchen, beds, and bathrooms.
- Check every item against your inventory; report damage within 24 hours if insured.
- Update your address on CNIC (NADRA), driving licence, and with utility companies.
- Introduce yourself to neighbours and locate the nearest clinic, pharmacy, and grocery.

## Packing Tips for Pakistani Households
- **Cartons:** keep furniture boxes under 20 kg; heavy items at the bottom.
- **Kitchen:** wrap plates in newspaper/cloth; pack glasses upright, never flat.
- **Electronics:** remove batteries/AC remotes; tape fridge doors shut 24h before.
- **Clothes:** use suitcases and bed sheets to wrap fragile items — saves space.
- **Bedding:** roll mattresses and secure with plastic wrap to prevent dust.
- **Seasonal reality:** in summer, move early morning; in monsoon, use plastic covers and avoid open trucks.
- **Labelling:** mark every box with the room and "FRAGILE" where needed.
- **Perishables:** don't pack spices in open packets — they leak and stain.
- **Prayer mats & religious items:** pack respectfully and keep them accessible.
${
  estimate.breakdown.find((l) => l.key === "insurance" && l.amount > 0)
    ? "- **Insurance:** you opted for transit cover — keep the receipt and inventory handy."
    : "- **Consider insurance:** add transit cover if you have high-value electronics or gold."
}
`;
}
