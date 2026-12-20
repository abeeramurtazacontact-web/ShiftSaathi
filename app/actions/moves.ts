"use server";

import { revalidatePath } from "next/cache";

import { computeEstimate } from "@/lib/ai";
import { CITY_NAMES, estimateDistanceKm } from "@/lib/cities";
import { createClient } from "@/lib/supabase/server";
import {
  MOVE_TYPES,
  type ActionState,
  type EstimateResult,
  type MoveInput,
  type MoveItem,
  type MoveType,
  type SaveMovePayload,
} from "@/types";

interface EstimateActionState {
  ok: boolean;
  error?: string;
  data?: EstimateResult;
}

const MAX_ITEMS = 60;
const MAX_ITEM_NAME = 60;
const MAX_PLAN_LEN = 25000;
const MAX_NOTES_LEN = 800;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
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
        quantity: clampInt(r.quantity, 1, 99, 1),
      };
    })
    .filter((i): i is MoveItem => i !== null);
}

function validCity(value: unknown): string {
  const name = capString(value, 60);
  return CITY_NAMES.includes(name) ? name : "";
}

/** Compute an AI cost estimate + moving plan for the given move. */
export async function generateEstimateAction(
  input: MoveInput
): Promise<EstimateActionState> {
  try {
    const fromCity = validCity(input?.fromCity);
    const toCity = validCity(input?.toCity);
    if (!fromCity || !toCity) {
      return { ok: false, error: "Please select valid cities from the list." };
    }

    const statedDistance = clampInt(input.distanceKm, 0, 5000, 0);
    const distanceKm = statedDistance > 0 ? statedDistance : estimateDistanceKm(fromCity, toCity);

    const normalised: MoveInput = {
      fromCity,
      toCity,
      moveType: isMoveType(input.moveType) ? input.moveType : "2 Bedroom",
      items: sanitiseItems(input.items),
      moveDate: capString(input.moveDate, 20),
      distanceKm,
      floors: clampInt(input.floors, 0, 30, 0),
      hasElevator: Boolean(input.hasElevator),
      needPacking: input.needPacking !== false,
      needInsurance: Boolean(input.needInsurance),
      notes: capString(input.notes, MAX_NOTES_LEN),
    };

    const data = await computeEstimate(normalised, {
      distanceAssumed: statedDistance <= 0,
    });
    return { ok: true, data };
  } catch (error) {
    console.error("[generateEstimateAction]", error);
    return { ok: false, error: "Could not generate an estimate. Please try again." };
  }
}

/** Save (insert) or update a move for the signed-in user. */
export async function saveMoveAction(
  payload: SaveMovePayload
): Promise<ActionState> {
  try {
    const fromCity = validCity(payload?.fromCity);
    const toCity = validCity(payload?.toCity);
    if (!fromCity || !toCity) {
      return { ok: false, error: "Please select valid cities before saving." };
    }
    if (!payload?.estimate || !Number.isFinite(payload.estimate.total) || payload.estimate.total <= 0) {
      return { ok: false, error: "Estimate data is invalid." };
    }
    if (payload.id && !UUID_RE.test(payload.id)) {
      return { ok: false, error: "Invalid saved estimate ID." };
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "Please sign in to save your estimate." };
    }

    const distanceKm =
      clampInt(payload.distanceKm, 0, 5000, 0) ||
      estimateDistanceKm(fromCity, toCity) ||
      0;

    const total = Math.round(payload.estimate.total);
    const low = clampInt(payload.estimate.low, 0, total * 5, Math.round(total * 0.85));
    const high = clampInt(payload.estimate.high, low, total * 10, Math.round(total * 1.28));

    const row = {
      user_id: user.id,
      from_city: fromCity,
      to_city: toCity,
      move_type: isMoveType(payload.moveType) ? payload.moveType : "2 Bedroom",
      items: sanitiseItems(payload.items),
      move_date: /^\d{4}-\d{2}-\d{2}$/.test(payload.moveDate || "")
        ? payload.moveDate
        : null,
      estimated_cost: total,
      cost_breakdown: {
        total,
        low,
        high,
        lines: Array.isArray(payload.estimate.breakdown)
          ? payload.estimate.breakdown.slice(0, 12)
          : [],
        factors: Array.isArray(payload.estimate.factors)
          ? payload.estimate.factors.slice(0, 12)
          : [],
        summary: capString(payload.estimate.summary, 1200),
        source: payload.estimate.source === "ai" ? "ai" : "model",
        distanceKm,
      },
      plan: capString(payload.planMarkdown, MAX_PLAN_LEN),
    };

    if (payload.id) {
      const { data, error } = await supabase
        .from("moves")
        .update(row)
        .eq("id", payload.id)
        .eq("user_id", user.id)
        .select("id")
        .single();
      if (error) throw error;
      revalidatePath("/dashboard");
      revalidatePath(`/moves/${payload.id}`);
      return { ok: true, savedId: data.id };
    }

    const { data, error } = await supabase
      .from("moves")
      .insert(row)
      .select("id")
      .single();
    if (error) throw error;

    revalidatePath("/dashboard");
    return { ok: true, savedId: data.id };
  } catch (error) {
    console.error("[saveMoveAction]", error);
    return { ok: false, error: "Could not save your estimate. Please try again." };
  }
}

/** Delete a saved move owned by the signed-in user. */
export async function deleteMoveAction(id: string): Promise<ActionState> {
  try {
    if (!UUID_RE.test(id)) {
      return { ok: false, error: "Invalid estimate ID." };
    }
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Not authorised." };

    const { error } = await supabase
      .from("moves")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) throw error;

    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    console.error("[deleteMoveAction]", error);
    return { ok: false, error: "Could not delete this estimate." };
  }
}
