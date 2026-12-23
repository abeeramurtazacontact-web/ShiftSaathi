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

import {
  buildEstimateBasis,
  getFallbackRateCard,
  type QuoteStats,
  type RateCardRow,
} from "@/lib/rate-cards";

/** Human-readable formula, surfaced in the "How we calculate this" panel. */
export const COST_FORMULA =
  "Total = Transport + Packing material + Labour + Loading/unloading + Insurance (optional)";

/** Build the human-readable rate card table from an active RateCardRow or default fallback. */
export function buildRateCard(
  isLocal: boolean,
  rooms: number,
  card?: RateCardRow | null
): RateLine[] {
  const c = card ?? getFallbackRateCard("Lahore");
  const truck = truckClass(rooms, c);
  return [
    {
      key: "transport",
      label: "Transport / Vehicle",
      rate: isLocal
        ? `Rs ${c.local_per_km_pkr}/km + Rs ${(c.local_base_pkr + c.local_per_room_pkr * rooms).toLocaleString("en-PK")} base`
        : `Rs ${truck.rate}/km (${truck.label})`,
      basis: isLocal ? "Intra-city truck & fuel" : "Intercity freight",
    },
    {
      key: "packing",
      label: "Packing material",
      rate: `Rs ${c.packing_per_room_pkr.toLocaleString("en-PK")} per room + Rs ${c.packing_per_item_pkr} per item (min Rs 3,500)`,
      basis: "Cartons, bubble wrap, tape & covers",
    },
    {
      key: "labour",
      label: "Labour (packing crew)",
      rate: `Rs ${c.labour_base_pkr.toLocaleString("en-PK")} + Rs ${c.labour_per_room_pkr.toLocaleString("en-PK")} per room`,
      basis: "Trained packers & helpers",
    },
    {
      key: "loading",
      label: "Loading & unloading",
      rate: `Rs ${c.loading_base_pkr.toLocaleString("en-PK")} + Rs ${c.loading_per_room_pkr.toLocaleString("en-PK")} per room; +Rs ${c.floor_charge_pkr.toLocaleString("en-PK")} per floor without a lift`,
      basis: "Carrying in and out",
    },
    {
      key: "insurance",
      label: "Insurance (optional)",
      rate: `${(c.insurance_rate * 100).toFixed(1).replace(/\.0$/, "")}% of declared goods value`,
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

/** Intercity truck class per size, anchored to the active rate card's 16 ft rate. */
function truckClass(rooms: number, card?: RateCardRow | null) {
  const basePerKm = card?.per_km_pkr ?? 120;
  const delta = basePerKm - 120;
  if (rooms <= 1) return { label: "14 ft truck (Suzuki)", rate: Math.max(50, 85 + delta) };
  if (rooms <= 2) return { label: "16 ft truck (Mazda)", rate: Math.max(70, basePerKm) };
  if (rooms <= 3) return { label: "22 ft truck", rate: Math.max(90, 150 + delta) };
  return { label: "26 ft container", rate: Math.max(110, 175 + delta) };
}

const PEAK_MONTHS = new Set([4, 5, 6, 11]); // May, Jun, Jul, Dec (0-indexed)

export interface EstimateOptions {
  distanceAssumed?: boolean;
  rateCard?: RateCardRow | null;
  rateCardFromDb?: boolean;
  quoteStats?: QuoteStats | null;
}

/** Deterministic, rate-card-driven cost model (PKR). Always available. */
export function estimateCost(
  input: MoveInput,
  opts?: EstimateOptions
): CostEstimate {
  const rooms = ROOM_FACTOR[input.moveType] ?? 2;
  const distance = Math.max(0, input.distanceKm || 0);
  const isLocal = input.fromCity === input.toCity || distance <= 40;
  const itemCount = input.items.reduce((sum, i) => sum + (i.quantity || 1), 0);
  const card = opts?.rateCard ?? null;
  const basis = buildEstimateBasis({
    quoteStats: opts?.quoteStats,
    rateCard: card,
    rateCardFromDb: opts?.rateCardFromDb,
  });

  const localBase = card?.local_base_pkr ?? 5000;
  const localPerRoom = card?.local_per_room_pkr ?? 3500;
  const localPerKm = card?.local_per_km_pkr ?? 70;
  const intercityBase = card?.base_pkr ?? 2500;
  const packPerRoom = card?.packing_per_room_pkr ?? 4500;
  const packPerItem = card?.packing_per_item_pkr ?? 150;
  const labourBase = card?.labour_base_pkr ?? 3500;
  const labourPerRoom = card?.labour_per_room_pkr ?? 2500;
  const loadingBase = card?.loading_base_pkr ?? 2500;
  const loadingPerRoom = card?.loading_per_room_pkr ?? 2000;
  const floorCharge = card?.floor_charge_pkr ?? 800;
  const insuranceRate = card?.insurance_rate ?? 0.015;

  const lines: BreakdownLine[] = [];
  const factors: CostFactor[] = [];

  // ---- Transport ----
  const truck = truckClass(rooms, card);
  let transport: number;
  if (isLocal) {
    transport = localBase + localPerRoom * rooms + distance * localPerKm;
    factors.push({
      label: "Local move",
      impact: "decrease",
      note: "Same-city moves avoid long-haul fuel and toll costs.",
    });
  } else {
    transport = truck.rate * distance + intercityBase;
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
    : Math.max(3500, rooms * packPerRoom + itemCount * packPerItem);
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
  const labour = labourBase + labourPerRoom * rooms;
  lines.push({
    key: "labour",
    label: "Labour (Packing Crew)",
    amount: Math.round(labour),
    description: "Trained packers & helpers",
  });

  // ---- Loading / unloading ----
  const floors = Math.max(0, input.floors ?? 0);
  let loading = loadingBase + loadingPerRoom * rooms;
  if (!input.hasElevator && floors > 0) {
    loading += floors * floorCharge;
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
  const insurance = input.needInsurance ? goodsValue * insuranceRate : 0;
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

  let total = Math.round(lines.reduce((s, l) => s + l.amount, 0));
  let low = Math.round(total * 0.85);
  let high = Math.round(total * 1.28);

  // When >= 5 approved real quotes exist for this corridor & size, ground the range in real data.
  if (
    basis.kind === "real_quotes" &&
    opts?.quoteStats &&
    typeof opts.quoteStats.p25 === "number" &&
    typeof opts.quoteStats.p75 === "number" &&
    typeof opts.quoteStats.median === "number"
  ) {
    total = Math.round(opts.quoteStats.median);
    low = Math.round(opts.quoteStats.p25);
    high = Math.round(opts.quoteStats.p75);
    factors.unshift({
      label: basis.label,
      impact: "neutral",
      note: "Range reflects the trimmed 25th–75th percentile of approved community quotes for this route and home size.",
    });
  }

  const summary = isLocal
    ? `A ${input.moveType.toLowerCase()} move within ${input.fromCity} covering ~${distance} km. Expect around ${formatPKR(total)}, with a realistic range of ${formatPKR(low)} – ${formatPKR(high)}.`
    : `A ${input.moveType.toLowerCase()} intercity move from ${input.fromCity} to ${input.toCity} (~${distance} km). Expect around ${formatPKR(total)}, ranging ${formatPKR(low)} – ${formatPKR(high)} depending on vehicle, season and access.`;

  return {
    total,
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
    rateCard: buildRateCard(isLocal, rooms, card),
    formula: COST_FORMULA,
    basis,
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
