"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  CalendarClock,
  Check,
  MapPin,
  PackagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EstimateResult } from "@/components/estimate-result";
import { generateEstimateAction } from "@/app/actions/moves";
import { CITY_NAMES, estimateDistanceKm } from "@/lib/cities";
import { DEFAULT_ITEMS_BY_TYPE, FLAT_CATALOG, ITEM_CATEGORIES } from "@/lib/items";
import { cn, formatDate, formatPKR } from "@/lib/utils";
import { MOVE_TYPES, type CostEstimate, type MoveItem, type MoveType } from "@/types";

const STEPS = [
  { title: "Route", icon: MapPin },
  { title: "Move details", icon: Truck },
  { title: "Items", icon: Boxes },
  { title: "Options", icon: CalendarClock },
];

const CATEGORY_OF: Record<string, string> = Object.fromEntries(
  FLAT_CATALOG.map((i) => [i.name, i.category])
);

export interface MoveFormInitial {
  id?: string;
  fromCity?: string;
  toCity?: string;
  moveType?: MoveType;
  moveDate?: string;
  distanceKm?: number;
  items?: MoveItem[];
  estimate?: CostEstimate;
  planMarkdown?: string;
}

const todayISO = () => new Date().toISOString().split("T")[0];

function StepHeading({ step }: { step: number }) {
  const copy = [
    {
      title: "Where are you moving?",
      subtitle: "Choose your current city and destination.",
    },
    {
      title: "What kind of move is it?",
      subtitle: "This helps us size the right vehicle and crew.",
    },
    {
      title: "What are you moving?",
      subtitle: "Pick items from the catalogue or add your own.",
    },
    {
      title: "A few last details",
      subtitle: "These fine-tune your estimate and plan.",
    },
  ][step];
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight">{copy.title}</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">{copy.subtitle}</p>
    </div>
  );
}

export function MoveForm({
  isSignedIn,
  initial,
}: {
  isSignedIn: boolean;
  initial?: MoveFormInitial;
}) {
  const [step, setStep] = React.useState(0);
  const [fromCity, setFromCity] = React.useState(initial?.fromCity ?? "");
  const [toCity, setToCity] = React.useState(initial?.toCity ?? "");
  const [distanceKm, setDistanceKm] = React.useState<number | null>(
    initial?.distanceKm ?? null
  );
  const [distanceTouched, setDistanceTouched] = React.useState(
    Boolean(initial?.distanceKm)
  );
  const [moveType, setMoveType] = React.useState<MoveType | "">(
    initial?.moveType ?? ""
  );
  const [moveDate, setMoveDate] = React.useState(initial?.moveDate ?? "");
  const [selected, setSelected] = React.useState<Record<string, number>>(() =>
    Object.fromEntries((initial?.items ?? []).map((i) => [i.name, i.quantity]))
  );
  const [customName, setCustomName] = React.useState("");
  const [needPacking, setNeedPacking] = React.useState(true);
  const [needInsurance, setNeedInsurance] = React.useState(false);
  const [floors, setFloors] = React.useState(0);
  const [hasElevator, setHasElevator] = React.useState(false);

  const [loading, setLoading] = React.useState(false);
  const [estimate, setEstimate] = React.useState<CostEstimate | null>(
    initial?.estimate ?? null
  );
  const [planMarkdown, setPlanMarkdown] = React.useState(
    initial?.planMarkdown ?? ""
  );
  const [savedId, setSavedId] = React.useState<string | undefined>(initial?.id);

  const resultRef = React.useRef<HTMLDivElement>(null);

  // Auto-fill distance from city pair unless the user overrode it.
  React.useEffect(() => {
    if (distanceTouched) return;
    if (fromCity && toCity) {
      setDistanceKm(estimateDistanceKm(fromCity, toCity));
    }
  }, [fromCity, toCity, distanceTouched]);

  const items: MoveItem[] = React.useMemo(
    () =>
      Object.entries(selected)
        .filter(([, qty]) => qty > 0)
        .map(([name, quantity]) => ({
          id: name,
          name,
          category: CATEGORY_OF[name] ?? "Custom",
          quantity,
        })),
    [selected]
  );

  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const effectiveDistance =
    distanceKm && distanceKm > 0
      ? distanceKm
      : fromCity && toCity
        ? estimateDistanceKm(fromCity, toCity)
        : 0;
  const isLocal = fromCity && toCity && fromCity === toCity;

  const canProceed = React.useMemo(() => {
    if (step === 0) return Boolean(fromCity && toCity);
    if (step === 1) return Boolean(moveType && moveDate);
    return true;
  }, [step, fromCity, toCity, moveType, moveDate]);

  function toggleItem(name: string) {
    setSelected((prev) => {
      if (prev[name]) {
        const next = { ...prev };
        delete next[name];
        return next;
      }
      return { ...prev, [name]: 1 };
    });
  }

  function setQty(name: string, qty: number) {
    setSelected((prev) => ({ ...prev, [name]: Math.max(1, qty) }));
  }

  function addSuggested() {
    if (!moveType) return;
    const suggestions = DEFAULT_ITEMS_BY_TYPE[moveType] ?? [];
    setSelected((prev) => {
      const next = { ...prev };
      suggestions.forEach((name) => {
        if (!next[name]) next[name] = 1;
      });
      return next;
    });
    toast.success(`Added ${suggestions.length} suggested items`);
  }

  function addCustom() {
    const name = customName.trim();
    if (!name) return;
    if (selected[name]) {
      toast.info("That item is already in your list");
      return;
    }
    setSelected((prev) => ({ ...prev, [name]: 1 }));
    setCustomName("");
  }

  async function generate() {
    if (!moveType) return;
    setLoading(true);
    setEstimate(null);
    setPlanMarkdown("");

    const res = await generateEstimateAction({
      fromCity,
      toCity,
      moveType,
      items,
      moveDate,
      distanceKm: effectiveDistance,
      floors,
      hasElevator,
      needPacking,
      needInsurance,
    });

    if (res.ok && res.data) {
      setEstimate(res.data.estimate);
      setPlanMarkdown(res.data.planMarkdown);
      setSavedId(initial?.id ? savedId : undefined);
      toast.success("Estimate ready");
      setTimeout(
        () => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        100
      );
    } else {
      toast.error(res.error ?? "Something went wrong");
    }
    setLoading(false);
  }

  function reset() {
    setEstimate(null);
    setPlanMarkdown("");
    setSavedId(undefined);
    setStep(0);
  }

  return (
    <div className="space-y-8">
      {/* Stepper */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          {STEPS.map((s, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            return (
              <button
                key={s.title}
                type="button"
                onClick={() => i < step && setStep(i)}
                className={cn(
                  "flex flex-1 items-center gap-2 text-left",
                  i < step && "cursor-pointer"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                    state === "done" &&
                      "border-primary bg-primary text-primary-foreground",
                    state === "current" && "border-primary text-primary",
                    state === "todo" &&
                      "border-muted-foreground/30 text-muted-foreground"
                  )}
                >
                  {state === "done" ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-sm font-medium sm:inline",
                    state === "todo" ? "text-muted-foreground" : "text-foreground"
                  )}
                >
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} />
      </div>

      {/* Card */}
      <Card>
        <CardHeader>
          <StepHeading step={step} />
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 0: Route */}
          {step === 0 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Moving from</Label>
                  <Select value={fromCity} onValueChange={setFromCity}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select origin city" />
                    </SelectTrigger>
                    <SelectContent>
                      {CITY_NAMES.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Moving to</Label>
                  <Select value={toCity} onValueChange={setToCity}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination city" />
                    </SelectTrigger>
                    <SelectContent>
                      {CITY_NAMES.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {fromCity && toCity && (
                <div className="flex flex-col gap-3 rounded-2xl border bg-muted/40 p-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="space-y-2">
                    <Label htmlFor="distance">Approximate distance (km)</Label>
                    <Input
                      id="distance"
                      type="number"
                      min={1}
                      value={effectiveDistance}
                      onChange={(e) => {
                        setDistanceTouched(true);
                        setDistanceKm(Number(e.target.value));
                      }}
                      className="w-full sm:w-40"
                    />
                    <p className="text-xs text-muted-foreground">
                      {isLocal
                        ? "Same-city move detected — local rates apply."
                        : "Auto-calculated; edit if you know the route better."}
                    </p>
                  </div>
                  <Badge variant="secondary" className="w-fit gap-1">
                    <MapPin className="h-3 w-3" />
                    {isLocal ? "Local move" : `~${effectiveDistance} km`}
                  </Badge>
                </div>
              )}
            </div>
          )}

          {/* Step 1: Move details */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label>Move type</Label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {MOVE_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMoveType(type)}
                      className={cn(
                        "flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-sm font-semibold transition-all duration-200 hover:border-primary/50 hover:bg-accent/40",
                        moveType === type
                          ? "border-primary bg-accent text-accent-foreground shadow-soft"
                          : "border-border"
                      )}
                    >
                      <Boxes className="h-5 w-5" />
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 sm:max-w-xs">
                <Label htmlFor="moveDate">Preferred move date</Label>
                <Input
                  id="moveDate"
                  type="date"
                  min={todayISO()}
                  value={moveDate}
                  onChange={(e) => setMoveDate(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Peak season (summer & year-end) can raise rates 10–20%.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Items */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge variant="secondary">
                  {itemCount} item{itemCount === 1 ? "" : "s"} selected
                </Badge>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addSuggested}
                    disabled={!moveType}
                  >
                    <PackagePlus className="h-4 w-4" />
                    Add suggested items
                  </Button>
                  {itemCount > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelected({})}
                    >
                      Clear all
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {Object.entries(ITEM_CATEGORIES).map(([category, names]) => (
                  <div key={category} className="space-y-2">
                    <p className="text-sm font-semibold">{category}</p>
                    <div className="space-y-1">
                      {names.map((name) => {
                        const qty = selected[name] ?? 0;
                        return (
                          <div
                            key={name}
                            className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50"
                          >
                            <label className="flex flex-1 cursor-pointer items-center gap-2 text-sm">
                              <Checkbox
                                checked={qty > 0}
                                onCheckedChange={() => toggleItem(name)}
                              />
                              <span
                                className={cn(
                                  qty > 0 ? "text-foreground" : "text-muted-foreground"
                                )}
                              >
                                {name}
                              </span>
                            </label>
                            {qty > 0 && (
                              <div className="flex items-center gap-1">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => setQty(name, qty - 1)}
                                >
                                  −
                                </Button>
                                <span className="w-6 text-center text-sm tabular-nums">
                                  {qty}
                                </span>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => setQty(name, qty + 1)}
                                >
                                  +
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Custom items */}
              <div className="space-y-2">
                <Label htmlFor="custom">Add a custom item</Label>
                <div className="flex gap-2">
                  <Input
                    id="custom"
                    placeholder="e.g. Piano, Generator"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustom();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addCustom}>
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
                {items.filter((i) => i.category === "Custom").length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {items
                      .filter((i) => i.category === "Custom")
                      .map((i) => (
                        <Badge key={i.name} variant="accent" className="gap-1">
                          {i.name} ×{i.quantity}
                          <button
                            type="button"
                            onClick={() => toggleItem(i.name)}
                            aria-label={`Remove ${i.name}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Options + review */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-border p-4 transition-colors hover:border-primary/40">
                  <Checkbox
                    checked={needPacking}
                    onCheckedChange={(v) => setNeedPacking(Boolean(v))}
                  />
                  <span>
                    <span className="block text-sm font-medium">
                      Professional packing material
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Cartons, bubble wrap & covers (recommended)
                    </span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-border p-4 transition-colors hover:border-primary/40">
                  <Checkbox
                    checked={needInsurance}
                    onCheckedChange={(v) => setNeedInsurance(Boolean(v))}
                  />
                  <span>
                    <span className="block text-sm font-medium">
                      Transit insurance (optional)
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Adds ~1.5% of goods value
                    </span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-border p-4 transition-colors hover:border-primary/40">
                  <Checkbox
                    checked={hasElevator}
                    onCheckedChange={(v) => setHasElevator(Boolean(v))}
                  />
                  <span>
                    <span className="block text-sm font-medium">
                      Lift / elevator available
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Reduces manual carrying cost
                    </span>
                  </span>
                </label>
                <div className="rounded-2xl border-2 border-border p-4">
                  <Label htmlFor="floors">Stairs / floors to climb</Label>
                  <div className="mt-2 flex items-center gap-3">
                    <Input
                      id="floors"
                      type="number"
                      min={0}
                      max={30}
                      value={floors}
                      onChange={(e) =>
                        setFloors(Math.max(0, Number(e.target.value)))
                      }
                      className="w-24"
                      disabled={hasElevator}
                    />
                    <span className="text-xs text-muted-foreground">
                      {hasElevator
                        ? "Not needed with a lift"
                        : "Higher floors cost more"}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="rounded-2xl bg-muted/60 p-5">
                <p className="text-sm font-semibold">Review</p>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <ReviewRow label="Route">
                    {fromCity} → {toCity}
                  </ReviewRow>
                  <ReviewRow label="Distance">
                    ~{effectiveDistance} km {isLocal ? "(local)" : ""}
                  </ReviewRow>
                  <ReviewRow label="Move type">{moveType || "—"}</ReviewRow>
                  <ReviewRow label="Date">
                    {moveDate ? formatDate(moveDate) : "—"}
                  </ReviewRow>
                  <ReviewRow label="Items">
                    {items.length} lines · {itemCount} units
                  </ReviewRow>
                  <ReviewRow label="Extras">
                    {[needPacking && "Packing", needInsurance && "Insurance"]
                      .filter(Boolean)
                      .join(", ") || "None"}
                  </ReviewRow>
                </dl>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Nav buttons */}
      <div className="flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0 || loading}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        {step < STEPS.length - 1 ? (
          <Button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed}
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="button" onClick={generate} disabled={loading}>
            <Sparkles className="h-4 w-4" />
            {loading ? "Estimating…" : "Generate my estimate"}
          </Button>
        )}
      </div>

      {/* Loading skeletons */}
      {loading && (
        <Card>
          <CardHeader>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-9 w-56" />
          </CardHeader>
          <CardContent className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      )}

      {/* Result */}
      {estimate && !loading && (
        <div ref={resultRef} className="scroll-mt-20 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">
              Your estimate & plan
            </h2>
            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              Start over
            </Button>
          </div>
          <EstimateResult
            meta={{
              fromCity,
              toCity,
              moveType: moveType || "Move",
              moveDate,
              distanceKm: effectiveDistance,
              estimate,
              planMarkdown,
            }}
            items={items}
            isSignedIn={isSignedIn}
            savedId={savedId}
          />
          <p className="text-center text-xs text-muted-foreground">
            Estimates are indicative. Confirm final pricing with your mover. Total
            from {formatPKR(estimate.low)} to {formatPKR(estimate.high)}.
          </p>
        </div>
      )}
    </div>
  );
}

function ReviewRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-4 sm:block">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}
