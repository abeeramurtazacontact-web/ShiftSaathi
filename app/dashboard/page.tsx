import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Package,
  PlusCircle,
  Sparkles,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DeleteMoveButton } from "@/components/delete-move-button";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPKR } from "@/lib/utils";
import { translate, type Lang } from "@/lib/i18n";
import type { MoveRecord } from "@/types";

export const metadata: Metadata = { title: "Dashboard — ShiftSaathi" };

export default async function DashboardPage() {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";
  const tr = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  let supabase;
  try {
    supabase = createClient();
  } catch {
    return <ConfigNotice lang={lang} />;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/dashboard");

  const { data, error } = await supabase
    .from("moves")
    .select("*")
    .order("created_at", { ascending: false });

  const moves = (data ?? []) as MoveRecord[];
  const totalSpend = moves.reduce((s, m) => s + (m.estimated_cost ?? 0), 0);

  return (
    <div className="container py-10 md:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-success">
            {tr("nav.dashboard")}
          </p>
          <h1 className="display-heading text-3xl text-foreground sm:text-4xl">
            {tr("dash.title")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {tr("dash.signedIn")} {user.email}
          </p>
        </div>
        <Button asChild variant="accent">
          <Link href="/estimate">
            <PlusCircle className="h-4 w-4" />
            {tr("dash.newEstimate")}
          </Link>
        </Button>
      </div>

      {/* Stats */}
      {moves.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Package className="h-5 w-5" />}
            label={tr("dash.saved")}
            value={String(moves.length)}
          />
          <StatCard
            icon={<Wallet className="h-5 w-5" />}
            label={tr("dash.combined")}
            value={formatPKR(totalSpend, { compact: true })}
          />
          <StatCard
            icon={<Sparkles className="h-5 w-5" />}
            label={tr("dash.aiAssisted")}
            value={String(
              moves.filter((m) => m.cost_breakdown?.source === "ai").length
            )}
          />
        </div>
      )}

      {/* List */}
      <div className="mt-8">
        {error && (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              {tr("dash.loadError")}
            </CardContent>
          </Card>
        )}

        {!error && moves.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/20 text-success">
                <Package className="h-6 w-6" />
              </span>
              <div>
                <h2 className="display-heading text-lg text-foreground">
                  {tr("dash.noEstimates")}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tr("dash.noEstimatesSub")}
                </p>
              </div>
              <Button asChild variant="accent">
                <Link href="/estimate">
                  {tr("nav.estimateCta")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {!error && moves.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {moves.map((move) => {
              const total =
                move.estimated_cost ?? move.cost_breakdown?.total ?? 0;
              const low = move.cost_breakdown?.low;
              const high = move.cost_breakdown?.high;
              return (
                <Card key={move.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <MapPin className="h-4 w-4 text-primary" />
                        {move.from_city} → {move.to_city}
                      </div>
                      <Badge
                        variant={
                          move.cost_breakdown?.source === "ai"
                            ? "accent"
                            : "secondary"
                        }
                      >
                        {move.move_type}
                      </Badge>
                    </div>
                    <CardTitle className="price pt-3 text-3xl font-semibold tracking-tight">
                      {formatPKR(total)}
                    </CardTitle>
                    {low != null && high != null && (
                      <CardDescription className="price">
                        {tr("dash.range")} {formatPKR(low)} – {formatPKR(high)}
                      </CardDescription>
                    )}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(move.move_date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Package className="h-3.5 w-3.5" />
                        {move.items?.length ?? 0} {tr("dash.itemLines")}
                      </span>
                      <span>
                        {tr("dash.savedOn")} {formatDate(move.created_at)}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="mt-auto flex items-center justify-between gap-2 pt-0">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/moves/${move.id}`}>
                        {tr("dash.viewPlan")}
                      </Link>
                    </Button>
                    <div className="flex items-center gap-1">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/estimate?edit=${move.id}`}>
                          {tr("dash.reestimate")}
                        </Link>
                      </Button>
                      <DeleteMoveButton id={move.id} label="" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/20 text-success">
          {icon}
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="price text-2xl font-bold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ConfigNotice({ lang }: { lang: Lang }) {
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
            <Link href="/estimate">
              {translate(lang, "dash.estimateWithout")}
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
