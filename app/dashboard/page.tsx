import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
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
import type { MoveRecord } from "@/types";

export const metadata: Metadata = { title: "Dashboard — ShiftSaathi" };

export default async function DashboardPage() {
  let supabase;
  try {
    supabase = createClient();
  } catch {
    return <ConfigNotice />;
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Your dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Signed in as {user.email}
          </p>
        </div>
        <Button asChild>
          <Link href="/estimate">
            <PlusCircle className="h-4 w-4" />
            New estimate
          </Link>
        </Button>
      </div>

      {/* Stats */}
      {moves.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Package className="h-5 w-5" />}
            label="Saved estimates"
            value={String(moves.length)}
          />
          <StatCard
            icon={<Wallet className="h-5 w-5" />}
            label="Combined value"
            value={formatPKR(totalSpend, { compact: true })}
          />
          <StatCard
            icon={<Sparkles className="h-5 w-5" />}
            label="AI-assisted"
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
              Could not load your estimates. Make sure the{" "}
              <code className="rounded bg-muted px-1">moves</code> table exists
              (run <code className="rounded bg-muted px-1">supabase/schema.sql</code>).
            </CardContent>
          </Card>
        )}

        {!error && moves.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Package className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-lg font-semibold">No estimates yet</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create your first move estimate and it will appear here.
                </p>
              </div>
              <Button asChild>
                <Link href="/estimate">
                  Estimate my move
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
                    <CardTitle className="pt-3 text-3xl font-extrabold tracking-tight">
                      {formatPKR(total)}
                    </CardTitle>
                    {low != null && high != null && (
                      <CardDescription>
                        Range {formatPKR(low)} – {formatPKR(high)}
                      </CardDescription>
                    )}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(move.move_date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Package className="h-3.5 w-3.5" />
                        {(move.items?.length ?? 0)} item lines
                      </span>
                      <span>Saved {formatDate(move.created_at)}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="mt-auto flex items-center justify-between gap-2 pt-0">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/moves/${move.id}`}>View plan</Link>
                    </Button>
                    <div className="flex items-center gap-1">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/estimate?edit=${move.id}`}>
                          Re-estimate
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
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </span>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-xl font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ConfigNotice() {
  return (
    <div className="container max-w-xl py-20">
      <Card>
        <CardHeader>
          <CardTitle>Supabase not configured</CardTitle>
          <CardDescription>
            Add your Supabase credentials to{" "}
            <code className="rounded bg-muted px-1">.env.local</code> and run the
            schema to enable accounts and the dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/estimate">Estimate without an account</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
