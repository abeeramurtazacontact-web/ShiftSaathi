import { NextResponse } from "next/server";
import { z } from "zod";

import { computeEstimate } from "@/lib/ai";
import { CITY_NAMES, estimateDistanceKm } from "@/lib/cities";
import { fetchActiveRateCard, fetchQuoteStats } from "@/lib/data";
import { logger } from "@/lib/logger";
import { parseMoveText } from "@/lib/parse";
import { MOVE_TYPES, type MoveInput, type MoveItem, type MoveType } from "@/types";

export const runtime = "nodejs";

const itemSchema = z.object({
  id: z.string().max(80).optional(),
  name: z.string().trim().min(1).max(60),
  category: z.string().trim().max(60).optional(),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

const structuredInputSchema = z.object({
  fromCity: z.string().trim().max(60),
  toCity: z.string().trim().max(60),
  moveType: z.enum(MOVE_TYPES as [MoveType, ...MoveType[]]).optional(),
  items: z.array(itemSchema).max(40).optional(),
  moveDate: z.string().trim().max(20).optional(),
  distanceKm: z.coerce.number().finite().min(0).max(5000).optional(),
  floors: z.coerce.number().int().min(0).max(30).optional(),
  hasElevator: z.boolean().optional(),
  needPacking: z.boolean().optional(),
  needInsurance: z.boolean().optional(),
  notes: z.string().trim().max(800).optional(),
});

const planBodySchema = z.object({
  description: z.string().trim().max(800).optional(),
  input: structuredInputSchema.optional(),
});

function inputFromDescription(description: string): MoveInput {
  const parsed = parseMoveText(description);
  const from =
    parsed.fromCity && CITY_NAMES.includes(parsed.fromCity) ? parsed.fromCity : "";
  const to =
    parsed.toCity && CITY_NAMES.includes(parsed.toCity) ? parsed.toCity : "";
  const items: MoveItem[] = parsed.itemNames.map((name) => ({
    id: name,
    name,
    category: "Custom",
    quantity: 1,
  }));
  return {
    fromCity: from,
    toCity: to,
    moveType: parsed.moveType ?? "2 Bedroom",
    items,
    moveDate: "",
    distanceKm: from && to ? estimateDistanceKm(from, to) : 0,
    floors: parsed.floors ?? 0,
    hasElevator: parsed.hasElevator ?? false,
    needPacking: parsed.needPacking ?? true,
    needInsurance: parsed.needInsurance ?? false,
    notes: description,
  };
}

export async function POST(request: Request) {
  let rawJson: unknown;
  try {
    rawJson = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "We couldn't read that request. Please try again." },
      { status: 400 }
    );
  }

  const parsedBody = planBodySchema.safeParse(rawJson);
  if (!parsedBody.success) {
    return NextResponse.json(
      { ok: false, error: "Please check your move details and try again." },
      { status: 400 }
    );
  }

  const description = parsedBody.data.description ?? "";
  const structured = parsedBody.data.input;

  if (!description && !structured) {
    return NextResponse.json(
      { ok: false, error: "Add a short description of your move to continue." },
      { status: 400 }
    );
  }

  let input: MoveInput;
  let distanceAssumed = false;

  if (structured) {
    const fromCity = CITY_NAMES.includes(structured.fromCity) ? structured.fromCity : "";
    const toCity = CITY_NAMES.includes(structured.toCity) ? structured.toCity : "";
    if (!fromCity || !toCity) {
      return NextResponse.json(
        { ok: false, error: "Please choose both cities." },
        { status: 400 }
      );
    }
    const statedDistance = Math.round(structured.distanceKm ?? 0);
    distanceAssumed = statedDistance <= 0;
    input = {
      fromCity,
      toCity,
      moveType: structured.moveType ?? "2 Bedroom",
      items: (structured.items ?? []).map((i) => ({
        id: i.id || i.name,
        name: i.name,
        category: i.category || "Custom",
        quantity: i.quantity,
      })),
      moveDate: structured.moveDate ?? "",
      distanceKm:
        statedDistance > 0 ? statedDistance : estimateDistanceKm(fromCity, toCity),
      floors: structured.floors ?? 0,
      hasElevator: Boolean(structured.hasElevator),
      needPacking: structured.needPacking !== false,
      needInsurance: Boolean(structured.needInsurance),
      notes: structured.notes ?? "",
    };
  } else {
    input = inputFromDescription(description);
    distanceAssumed = true;
    if (!input.fromCity || !input.toCity) {
      return NextResponse.json(
        {
          ok: false,
          needs: ["from city", "to city"],
          error: "We still need your cities. Fill them in below.",
        },
        { status: 422 }
      );
    }
  }

  try {
    const [{ card, fromDb }, quoteStats] = await Promise.all([
      fetchActiveRateCard(input.fromCity),
      fetchQuoteStats(input.fromCity, input.toCity, input.moveType),
    ]);

    const data = await computeEstimate(input, {
      distanceAssumed,
      rateCard: card,
      rateCardFromDb: fromDb,
      quoteStats,
    });

    logger.info("api.plan.computed", {
      fromCity: input.fromCity,
      toCity: input.toCity,
      moveType: input.moveType,
      basis: data.estimate.basis?.kind ?? "illustrative",
      source: data.estimate.source,
    });

    return NextResponse.json({ ok: true, data });
  } catch {
    logger.error("api.plan.failed", {
      fromCity: input.fromCity,
      toCity: input.toCity,
    });
    return NextResponse.json(
      { ok: false, error: "Could not build a plan just now. Please try again." },
      { status: 500 }
    );
  }
}
