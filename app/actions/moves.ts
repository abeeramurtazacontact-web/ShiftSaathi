"use server";

import { revalidatePath } from "next/cache";

import { computeEstimate } from "@/lib/ai";
import { estimateDistanceKm } from "@/lib/cities";
import { createClient } from "@/lib/supabase/server";
import type { ActionState, EstimateResult, MoveInput, SaveMovePayload } from "@/types";

interface EstimateActionState {
  ok: boolean;
  error?: string;
  data?: EstimateResult;
}

/** Compute an AI cost estimate + moving plan for the given move. */
export async function generateEstimateAction(
  input: MoveInput
): Promise<EstimateActionState> {
  try {
    if (!input?.fromCity || !input?.toCity) {
      return { ok: false, error: "Please select both cities." };
    }

    const statedDistance = input.distanceKm && input.distanceKm > 0;
    const distanceKm = statedDistance
      ? input.distanceKm
      : estimateDistanceKm(input.fromCity, input.toCity);

    const normalised: MoveInput = { ...input, distanceKm };
    const data = await computeEstimate(normalised, {
      distanceAssumed: !statedDistance,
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
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "Please sign in to save your estimate." };
    }

    const distanceKm =
      estimateDistanceKm(payload.fromCity, payload.toCity) || 0;

    const row = {
      user_id: user.id,
      from_city: payload.fromCity,
      to_city: payload.toCity,
      move_type: payload.moveType,
      items: payload.items,
      move_date: payload.moveDate || null,
      estimated_cost: payload.estimate.total,
      cost_breakdown: {
        total: payload.estimate.total,
        low: payload.estimate.low,
        high: payload.estimate.high,
        lines: payload.estimate.breakdown,
        factors: payload.estimate.factors,
        summary: payload.estimate.summary,
        source: payload.estimate.source,
        distanceKm,
      },
      plan: payload.planMarkdown,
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
