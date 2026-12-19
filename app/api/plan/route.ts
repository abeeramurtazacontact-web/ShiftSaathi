import { NextResponse } from "next/server";

import { computeEstimate } from "@/lib/ai";
import { CITY_NAMES, estimateDistanceKm } from "@/lib/cities";
import { parseMoveText } from "@/lib/parse";
import { MOVE_TYPES, type MoveInput, type MoveItem, type MoveType } from "@/types";

export const runtime = "nodejs";

/** Hard caps so a hostile or accidental huge payload can't hurt us. */
const MAX_DESCRIPTION = 800;
const MAX_CITY = 60;
const MAX_ITEMS = 40;
const MAX_ITEM_NAME = 60;
const MAX_QTY = 99;

interface PlanBody {
  description?: unknown;
  input?: unknown;
}

function clampInt(value: unknown, min: number, max: number, fallback: number) {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function capString(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function isMoveType(value: unknown): value is MoveType {
  return typeof value === "string" && (MOVE_TYPES as string[]).includes(value);
}

function sanitiseItems(items: unknown): MoveItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .slice(0, MAX_ITEMS)
    .map((raw): MoveItem | null => {
      if (!raw || typeof raw !== "object") return null;
      const r = raw as Record<string, unknown>;
      const name = capString(r.name, MAX_ITEM_NAME);
      if (!name) return null;
      return {
        id: name,
        name,
        category: capString(r.category, MAX_ITEM_NAME) || "Custom",
        quantity: clampInt(r.quantity, 1, MAX_QTY, 1),
      };
    })
    .filter((i): i is MoveItem => i !== null);
}

function cityOrEmpty(value: unknown): string {
  const name = capString(value, MAX_CITY);
  return CITY_NAMES.includes(name) ? name : "";
}

/** Build a best-effort MoveInput from a free-text description. */
function inputFromDescription(description: string): {
  input: Omit<MoveInput, "distanceKm"> & { distanceKm: number };
  fromDescription: boolean;
} {
  const parsed = parseMoveText(description);
  const from = parsed.fromCity && CITY_NAMES.includes(parsed.fromCity) ? parsed.fromCity : "";
  const to = parsed.toCity && CITY_NAMES.includes(parsed.toCity) ? parsed.toCity : "";
  const items: MoveItem[] = parsed.itemNames.map((name) => ({
    id: name,
    name,
    category: "Custom",
    quantity: 1,
  }));
  return {
    fromDescription: true,
    input: {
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
    },
  };
}

export async function POST(request: Request) {
  let body: PlanBody;
  try {
    body = (await request.json()) as PlanBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "We couldn't read that request. Please try again." },
      { status: 400 }
    );
  }

  const description = capString(body.description, MAX_DESCRIPTION);
  const hasStructured =
    body.input && typeof body.input === "object" && !Array.isArray(body.input);

  if (!description && !hasStructured) {
    return NextResponse.json(
      { ok: false, error: "Add a short description of your move to continue." },
      { status: 400 }
    );
  }

  let input: MoveInput;
  let distanceAssumed = false;

  if (hasStructured) {
    const raw = body.input as Record<string, unknown>;
    const fromCity = cityOrEmpty(raw.fromCity);
    const toCity = cityOrEmpty(raw.toCity);
    if (!fromCity || !toCity) {
      return NextResponse.json(
        { ok: false, error: "Please choose both cities." },
        { status: 400 }
      );
    }
    const statedDistance = clampInt(raw.distanceKm, 0, 5000, 0);
    distanceAssumed = statedDistance <= 0;
    input = {
      fromCity,
      toCity,
      moveType: isMoveType(raw.moveType) ? raw.moveType : "2 Bedroom",
      items: sanitiseItems(raw.items),
      moveDate: capString(raw.moveDate, 20),
      distanceKm: statedDistance > 0 ? statedDistance : estimateDistanceKm(fromCity, toCity),
      floors: clampInt(raw.floors, 0, 30, 0),
      hasElevator: Boolean(raw.hasElevator),
      needPacking: raw.needPacking !== false,
      needInsurance: Boolean(raw.needInsurance),
      notes: capString(raw.notes, MAX_DESCRIPTION),
    };
  } else {
    const built = inputFromDescription(description);
    input = built.input;
    distanceAssumed = true;
    if (!input.fromCity || !input.toCity) {
      // Not enough to estimate yet — tell the client to ask for the route.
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
    const data = await computeEstimate(input, { distanceAssumed });
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    console.error("[api/plan] estimation failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not build a plan just now. Please try again." },
      { status: 500 }
    );
  }
}
