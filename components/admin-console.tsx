"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, LogOut, X } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { estimateDistanceKm } from "@/lib/cities";
import { estimateCost } from "@/lib/estimate";
import type { MoverApplicationRow, PendingQuoteRow } from "@/lib/data";
import type { RateCardRow } from "@/lib/rate-cards";
import { createClient } from "@/lib/supabase/client";
import { formatPKR } from "@/lib/utils";
import type { MoveType } from "@/types";

function isOutlierQuote(q: PendingQuoteRow): { outlier: boolean; expected: number } {
  const baseline = estimateCost({
    fromCity: q.city_from,
    toCity: q.city_to,
    moveType: q.home_size as MoveType,
    items: [],
    moveDate: "",
    distanceKm: estimateDistanceKm(q.city_from, q.city_to),
    floors: q.floors,
    hasElevator: q.has_lift,
    needPacking: true,
    needInsurance: false,
  });
  const outlier = q.price_pkr < baseline.low * 0.55 || q.price_pkr > baseline.high * 1.65;
  return { outlier, expected: baseline.total };
}

export function AdminConsole({
  email,
  initialQuotes,
  initialRateCards,
  initialApplications,
}: {
  email: string;
  initialQuotes: PendingQuoteRow[];
  initialRateCards: RateCardRow[];
  initialApplications: MoverApplicationRow[];
}) {
  const router = useRouter();
  const [quotes, setQuotes] = React.useState(initialQuotes);
  const [rateCards] = React.useState(initialRateCards);
  const [applications, setApplications] = React.useState(initialApplications);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  // New/Edit rate card form state
  const [rcCity, setRcCity] = React.useState("Lahore");
  const [rcVehicle, setRcVehicle] = React.useState("16 ft truck (Mazda)");
  const [rcBase, setRcBase] = React.useState("2500");
  const [rcPerKm, setRcPerKm] = React.useState("120");
  const [rcFloor, setRcFloor] = React.useState("800");
  const [rcSource, setRcSource] = React.useState("Market phone survey");
  const [rcDate, setRcDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [rcSaving, setRcSaving] = React.useState(false);

  async function moderate(id: string, status: "approved" | "rejected") {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/quotes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error();
      setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
      toast.success(`Quote marked ${status}.`);
    } catch {
      toast.error("Could not update quote.");
    } finally {
      setBusyId(null);
    }
  }

  async function updateApp(id: string, status: MoverApplicationRow["status"]) {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error();
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      toast.success(`Application marked ${status}.`);
    } catch {
      toast.error("Could not update application.");
    } finally {
      setBusyId(null);
    }
  }

  async function saveRateCard(e: React.FormEvent) {
    e.preventDefault();
    setRcSaving(true);
    try {
      const res = await fetch("/api/admin/rate-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: rcCity,
          vehicle: rcVehicle,
          base_pkr: Number(rcBase),
          per_km_pkr: Number(rcPerKm),
          local_base_pkr: 5000,
          local_per_room_pkr: 3500,
          local_per_km_pkr: 70,
          packing_per_room_pkr: 4500,
          packing_per_item_pkr: 150,
          labour_base_pkr: 3500,
          labour_per_room_pkr: 2500,
          loading_base_pkr: 2500,
          loading_per_room_pkr: 2000,
          floor_charge_pkr: Number(rcFloor),
          insurance_rate: 0.015,
          source: rcSource,
          effective_date: rcDate,
          status: "active",
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        toast.error(json.error || "Could not save rate card.");
        return;
      }
      toast.success("Rate card saved.");
      router.refresh();
    } catch {
      toast.error("Could not save rate card.");
    } finally {
      setRcSaving(false);
    }
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  }

  const pendingCount = quotes.filter((q) => q.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-success">
            Admin moderation console
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as <span className="font-medium text-foreground">{email}</span>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={signOut}>
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>

      <Tabs defaultValue="quotes">
        <TabsList className="grid w-full grid-cols-3 sm:w-[460px]">
          <TabsTrigger value="quotes">Quotes ({pendingCount})</TabsTrigger>
          <TabsTrigger value="rates">Rate cards ({rateCards.length})</TabsTrigger>
          <TabsTrigger value="movers">Movers ({applications.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="quotes" className="mt-4 space-y-3">
          {quotes.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No quotes submitted yet.
              </CardContent>
            </Card>
          ) : (
            quotes.map((q) => {
              const check = isOutlierQuote(q);
              return (
                <Card key={q.id}>
                  <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">
                          {q.city_from} → {q.city_to}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {q.home_size} · {q.month} · {q.distance_band}
                        </span>
                        <Badge
                          variant={
                            q.status === "approved"
                              ? "success"
                              : q.status === "rejected"
                                ? "destructive"
                                : "warning"
                          }
                        >
                          {q.status}
                        </Badge>
                        {check.outlier && (
                          <Badge variant="destructive">
                            <AlertTriangle className="h-3 w-3" />
                            Outlier vs ~{formatPKR(check.expected)}
                          </Badge>
                        )}
                      </div>
                      <p className="price text-xl font-bold">{formatPKR(q.price_pkr)}</p>
                      <p className="text-xs text-muted-foreground">
                        Floors: {q.floors} · Lift: {q.has_lift ? "Yes" : "No"}
                        {q.notes ? ` · “${q.notes}”` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        size="sm"
                        variant="accent"
                        disabled={busyId === q.id || q.status === "approved"}
                        onClick={() => moderate(q.id, "approved")}
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === q.id || q.status === "rejected"}
                        onClick={() => moderate(q.id, "rejected")}
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="rates" className="mt-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Publish active rate card</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveRateCard} className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="rc-city">City (or * for default)</Label>
                  <Input id="rc-city" value={rcCity} onChange={(e) => setRcCity(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="rc-vehicle">Vehicle</Label>
                  <Input id="rc-vehicle" value={rcVehicle} onChange={(e) => setRcVehicle(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="rc-date">Effective date</Label>
                  <Input id="rc-date" type="date" value={rcDate} onChange={(e) => setRcDate(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="rc-base">Intercity base (PKR)</Label>
                  <Input id="rc-base" type="number" value={rcBase} onChange={(e) => setRcBase(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="rc-km">Per km (PKR)</Label>
                  <Input id="rc-km" type="number" value={rcPerKm} onChange={(e) => setRcPerKm(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="rc-floor">Per floor no lift (PKR)</Label>
                  <Input id="rc-floor" type="number" value={rcFloor} onChange={(e) => setRcFloor(e.target.value)} required />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="rc-source">Source label</Label>
                  <Input id="rc-source" value={rcSource} onChange={(e) => setRcSource(e.target.value)} required />
                </div>
                <div className="flex items-end">
                  <Button type="submit" variant="accent" className="w-full" disabled={rcSaving}>
                    {rcSaving ? "Saving..." : "Save rate card"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {rateCards.map((c) => (
              <Card key={c.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                  <div>
                    <p className="font-semibold">
                      {c.city} · {c.vehicle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {c.source} · dated {c.effective_date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="price text-xs font-semibold">
                      Base {formatPKR(c.base_pkr)} · Rs {c.per_km_pkr}/km · Floor {formatPKR(c.floor_charge_pkr)}
                    </span>
                    <Badge variant={c.status === "active" ? "success" : "secondary"}>
                      {c.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="movers" className="mt-4 space-y-3">
          {applications.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No mover applications yet.
              </CardContent>
            </Card>
          ) : (
            applications.map((a) => (
              <Card key={a.id}>
                <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{a.company}</span>
                      <span className="text-xs text-muted-foreground">{a.city}</span>
                      <Badge variant={a.status === "approved" ? "success" : "secondary"}>
                        {a.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {a.services.join(" · ")}
                    </p>
                    <p className="price text-xs text-muted-foreground">
                      {a.phone} · {a.email}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      variant="accent"
                      disabled={busyId === a.id || a.status === "approved"}
                      onClick={() => updateApp(a.id, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === a.id || a.status === "rejected"}
                      onClick={() => updateApp(a.id, "rejected")}
                    >
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
