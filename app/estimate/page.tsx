import type { Metadata } from "next";

import { MoveForm, type MoveFormInitial } from "@/components/move-form";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import type { CostEstimate, MoveRecord, MoveType } from "@/types";

export const metadata: Metadata = {
  title: "Estimate your move — ShiftSaathi",
  description:
    "Get an AI-powered moving cost estimate and personalised plan for your move across Pakistan.",
};

function rowToInitial(row: MoveRecord): MoveFormInitial {
  const b = row.cost_breakdown ?? {};
  const estimate: CostEstimate | undefined =
    b.lines && b.total != null
      ? {
          total: b.total,
          low: b.low ?? Math.round(b.total * 0.85),
          high: b.high ?? Math.round(b.total * 1.28),
          currency: "PKR",
          breakdown: b.lines,
          factors: b.factors ?? [],
          summary: b.summary ?? "",
          source: b.source ?? "model",
        }
      : undefined;

  return {
    id: row.id,
    fromCity: row.from_city,
    toCity: row.to_city,
    moveType: row.move_type as MoveType,
    moveDate: row.move_date ?? "",
    distanceKm: (row.cost_breakdown as { distanceKm?: number })?.distanceKm,
    items: Array.isArray(row.items) ? row.items : [],
    estimate,
    planMarkdown: row.plan ?? "",
  };
}

export default async function EstimatePage({
  searchParams,
}: {
  searchParams: { edit?: string };
}) {
  let isSignedIn = false;
  let initial: MoveFormInitial | undefined;

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isSignedIn = Boolean(user);

    if (user && searchParams.edit) {
      const { data } = await supabase
        .from("moves")
        .select("*")
        .eq("id", searchParams.edit)
        .eq("user_id", user.id)
        .single();
      if (data) initial = rowToInitial(data as MoveRecord);
    }
  } catch {
    // Supabase not configured — let the form run offline.
  }

  return (
    <div className="container max-w-3xl py-10 md:py-14">
      <div className="mb-8 text-center">
        <Badge variant="accent" className="mb-4">
          {initial ? "Editing a saved estimate" : "Free · no sign-up required"}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Plan your move
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Answer a few quick questions and ShiftSaathi will estimate your cost in
          Rupees, break it down, and build a personalised moving plan.
        </p>
      </div>

      <MoveForm isSignedIn={isSignedIn} initial={initial} />
    </div>
  );
}
