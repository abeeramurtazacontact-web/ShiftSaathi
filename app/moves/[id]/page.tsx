import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft } from "lucide-react";

import { EstimateResult } from "@/components/estimate-result";
import { DeleteMoveButton } from "@/components/delete-move-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { translate, type Lang } from "@/lib/i18n";
import type { CostEstimate, MoveRecord, MoveType } from "@/types";

export const metadata: Metadata = { title: "Saved estimate — ShiftSaathi" };

export default async function MovePage({
  params,
}: {
  params: { id: string };
}) {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";

  let supabase;
  try {
    supabase = createClient();
  } catch {
    return (
      <div className="container max-w-xl py-20">
        <Card>
          <CardHeader>
            <CardTitle className="display-heading text-xl font-semibold">
              {translate(lang, "dash.configTitle")}
            </CardTitle>
            <CardDescription>{translate(lang, "dash.configBody")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/estimate">{translate(lang, "dash.estimateWithout")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=${encodeURIComponent(`/moves/${params.id}`)}`);

  const { data } = await supabase
    .from("moves")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!data) notFound();

  const move = data as MoveRecord;
  const b = move.cost_breakdown ?? {};
  const total = move.estimated_cost ?? b.total ?? 0;
  const estimate: CostEstimate = {
    total,
    low: b.low ?? Math.round(total * 0.85),
    high: b.high ?? Math.round(total * 1.28),
    currency: "PKR",
    breakdown: b.lines ?? [],
    factors: b.factors ?? [],
    summary: b.summary ?? "",
    source: b.source ?? "model",
  };

  return (
    <div className="container max-w-3xl py-10 md:py-14">
      <div className="mb-6 flex items-center justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            {translate(lang, "moves.back")}
          </Link>
        </Button>
        <DeleteMoveButton id={move.id} />
      </div>

      <div className="mb-6">
        <p className="mb-1 text-xs font-bold uppercase tracking-wider text-success">
          {move.move_type}
        </p>
        <h1 className="display-heading text-3xl text-foreground sm:text-4xl">
          {move.from_city} → {move.to_city}
        </h1>
      </div>

      <EstimateResult
        meta={{
          fromCity: move.from_city,
          toCity: move.to_city,
          moveType: move.move_type as MoveType,
          moveDate: move.move_date ?? "",
          distanceKm: (move.cost_breakdown as { distanceKm?: number })?.distanceKm ?? 0,
          estimate,
          planMarkdown: move.plan ?? "",
        }}
        items={Array.isArray(move.items) ? move.items : []}
        isSignedIn
        savedId={move.id}
      />
    </div>
  );
}
