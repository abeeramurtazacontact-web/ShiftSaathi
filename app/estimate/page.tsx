import type { Metadata } from "next";
import { cookies } from "next/headers";

import { MoveForm, type MoveFormInitial } from "@/components/move-form";
import { MoveJourneyStrip } from "@/components/move-journey-strip";
import { createClient } from "@/lib/supabase/server";
import { translate, type Lang } from "@/lib/i18n";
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
  searchParams: { edit?: string; example?: string };
}) {
  let isSignedIn = false;
  let initial: MoveFormInitial | undefined;

  const cookieLang = cookies().get("lang")?.value;
  const lang: Lang = cookieLang === "ur" ? "ur" : "en";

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
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-success">
          {initial
            ? translate(lang, "estimate.badge.edit")
            : translate(lang, "estimate.badge.free")}
        </p>
        <h1 className="display-heading text-4xl text-foreground sm:text-5xl">
          {translate(lang, "estimate.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground sm:text-lg">
          {translate(lang, "estimate.subtitle")}
        </p>
      </div>

      <MoveJourneyStrip className="mb-8" />

      <MoveForm
        isSignedIn={isSignedIn}
        initial={initial}
        autoExample={searchParams.example === "1"}
      />
    </div>
  );
}
