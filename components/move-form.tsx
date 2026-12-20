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
  Wand2,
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
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { EstimateResult } from "@/components/estimate-result";
import { useLanguage } from "@/components/language-provider";
import { generateEstimateAction } from "@/app/actions/moves";
import { CITY_NAMES, estimateDistanceKm } from "@/lib/cities";
import { buildExampleText, parseMoveText } from "@/lib/parse";
import { DEFAULT_ITEMS_BY_TYPE, FLAT_CATALOG, ITEM_CATEGORIES } from "@/lib/items";
import { decodeInventoryFromHash } from "@/lib/inventory";
import type { TKey } from "@/lib/i18n";
import { cn, formatDate } from "@/lib/utils";
import { MOVE_TYPES, type CostEstimate, type MoveItem, type MoveType } from "@/types";

const STEPS = [
  { key: "form.step0.title" as TKey, icon: MapPin },
  { key: "form.step1.title" as TKey, icon: Truck },
  { key: "form.step2.title" as TKey, icon: Boxes },
  { key: "form.step3.title" as TKey, icon: CalendarClock },
];

const STEP_META: { title: TKey; sub: TKey }[] = [
  { title: "form.step0.title", sub: "form.step0.sub" },
  { title: "form.step1.title", sub: "form.step1.sub" },
  { title: "form.step2.title", sub: "form.step2.sub" },
  { title: "form.step3.title", sub: "form.step3.sub" },
];

const CATEGORY_OF: Record<string, string> = Object.fromEntries(
  FLAT_CATALOG.map((i) => [i.name, i.category])
);

/** Maps the parser's English labels to translation keys. */
const PARSED_LABEL_KEY: Record<string, TKey> = {
  From: "parsed.from",
  To: "parsed.to",
  "Move type": "parsed.type",
  Floors: "parsed.floors",
  Lift: "parsed.lift",
  Items: "parsed.items",
};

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

export function MoveForm({
  isSignedIn,
  initial,
  autoExample = false,
}: {
  isSignedIn: boolean;
  initial?: MoveFormInitial;
  autoExample?: boolean;
}) {
  const { t, lang } = useLanguage();
  const [mode, setMode] = React.useState<"describe" | "questions">(
    autoExample ? "questions" : initial ? "questions" : "describe"
  );
  const [description, setDescription] = React.useState("");
  const [parsedSummary, setParsedSummary] = React.useState<
    { label: string; value: string }[] | null
  >(null);
  const [pendingAuto, setPendingAuto] = React.useState(autoExample);
  const [aiOffline, setAiOffline] = React.useState(false);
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
    toast.success(t("form.items.added"));
  }

  function addCustom() {
    const name = customName.trim();
    if (!name) return;
    if (selected[name]) {
      toast.info(t("form.items.duplicate"));
      return;
    }
    setSelected((prev) => ({ ...prev, [name]: 1 }));
    setCustomName("");
  }

  /** Read a one-line description and fill the structured form with what we find. */
  function applyDescription() {
    const text = description.trim();
    if (!text) {
      toast.error(t("form.describe.empty"));
      return;
    }
    const parsed = parseMoveText(text);
    if (parsed.fromCity) setFromCity(parsed.fromCity);
    if (parsed.toCity) setToCity(parsed.toCity);
    if (parsed.fromCity && parsed.toCity) {
      setDistanceKm(estimateDistanceKm(parsed.fromCity, parsed.toCity));
      setDistanceTouched(false);
    }
    if (parsed.moveType) setMoveType(parsed.moveType);
    if (parsed.floors !== undefined) setFloors(parsed.floors);
    if (parsed.hasElevator !== undefined) setHasElevator(parsed.hasElevator);
    if (parsed.needPacking !== undefined) setNeedPacking(parsed.needPacking);
    if (parsed.needInsurance !== undefined) setNeedInsurance(parsed.needInsurance);
    if (parsed.itemNames.length > 0) {
      setSelected((prev) => {
        const next = { ...prev };
        parsed.itemNames.forEach((name) => {
          if (!next[name]) next[name] = 1;
        });
        return next;
      });
    }
    setParsedSummary(parsed.matched.length > 0 ? parsed.matched : null);
    setMode("questions");
    if (parsed.missing.length > 0) {
      toast.info(t("form.describe.parsedMissing"));
    } else {
      toast.success(t("form.describe.parsed"));
    }
  }

  /** Prefill a realistic move and run it — used by "Try an example". */
  function applyExample() {
    const from = "Lahore";
    const to = "Islamabad";
    setFromCity(from);
    setToCity(to);
    setDistanceKm(estimateDistanceKm(from, to));
    setDistanceTouched(false);
    setMoveType("2 Bedroom");
    const when = new Date();
    when.setDate(when.getDate() + 21);
    setMoveDate(when.toISOString().split("T")[0]);
    setFloors(3);
    setHasElevator(false);
    setNeedPacking(true);
    setNeedInsurance(false);
    setSelected(
      Object.fromEntries((DEFAULT_ITEMS_BY_TYPE["2 Bedroom"] ?? []).map((n) => [n, 1]))
    );
    setMode("questions");
    setStep(0);
    setPendingAuto(true);
  }

  // "Try an example" deep-link: prefill once on mount.
  React.useEffect(() => {
    if (autoExample && !initial) {
      applyExample();
      return;
    }
    if (!initial && typeof window !== "undefined" && window.location.hash.includes("inventory=")) {
      const fromInventory = decodeInventoryFromHash(window.location.hash);
      if (fromInventory) {
        const totalQty = Object.values(fromInventory).reduce((s, n) => s + (n > 0 ? n : 0), 0);
        const suggestedType: MoveType =
          totalQty >= 18 ? "3 Bedroom" : totalQty >= 8 ? "2 Bedroom" : "1 Bedroom";
        setSelected(fromInventory);
        if (!moveType) setMoveType(suggestedType);
        setMode("questions");
        setStep(0);
        toast.success(
          lang === "ur"
            ? `انوینٹری سے ${totalQty} اشیاء شامل ہو گئیں — اب شہر اور تاریخ منتخب کریں`
            : `${totalQty} items loaded from inventory — pick your cities & date to continue`
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run the pre-filled example once the fields have settled.
  React.useEffect(() => {
    if (pendingAuto && fromCity && toCity && moveType && moveDate) {
      setPendingAuto(false);
      void generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAuto, fromCity, toCity, moveType, moveDate]);

  async function generate() {
    if (!fromCity || !toCity) {
      setStep(0);
      toast.error(
        lang === "ur"
          ? "براہِ کرم روانگی اور منزل کا شہر منتخب کریں"
          : "Please select both your starting and destination cities first."
      );
      return;
    }
    if (!moveType) {
      setStep(1);
      toast.error(
        lang === "ur"
          ? "براہِ کرم منتقلی کی قسم منتخب کریں"
          : "Please choose your move size before getting an estimate."
      );
      return;
    }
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
      setAiOffline(res.data.aiOffline);
      setSavedId(initial?.id ? savedId : undefined);
      toast.success(t("form.ready"));
      setTimeout(
        () => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        100
      );
    } else {
      toast.error(res.error ?? t("form.error"));
    }
    setLoading(false);
  }

  function reset() {
    setEstimate(null);
    setPlanMarkdown("");
    setSavedId(undefined);
    setAiOffline(false);
    setStep(0);
    setMode("describe");
    setParsedSummary(null);
  }

  return (
    <div className="space-y-8">
      {/* Mode switch: describe in one line, or answer questions */}
      {!initial && (
        <Tabs value={mode} onValueChange={(v) => setMode(v as "describe" | "questions")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="describe">{t("form.tab.describe")}</TabsTrigger>
            <TabsTrigger value="questions">{t("form.tab.questions")}</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      {mode === "describe" ? (
        <Card>
          <CardHeader>
            <h2 className="display-heading text-2xl font-semibold tracking-tight">{t("form.describe.label")}</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{t("form.describe.help")}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("form.describe.placeholder")}
              rows={4}
              maxLength={800}
              className="flex w-full rounded-xl border border-input bg-card px-3.5 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
            <div className="flex flex-wrap gap-2">
              <Button onClick={applyDescription}>
                <Wand2 className="h-4 w-4" />
                {t("form.describe.button")}
              </Button>
              <Button
                variant="outline"
                onClick={() => setDescription(buildExampleText(lang))}
              >
                {t("form.describe.example")}
              </Button>
            </div>
            {parsedSummary && (
              <div className="animate-rise rounded-xl border bg-muted/40 p-3">
                <p className="text-sm font-semibold">{t("form.describe.parsed")}</p>
                <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  {parsedSummary.map((m) => (
                    <div key={m.label} className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">
                        {PARSED_LABEL_KEY[m.label] ? t(PARSED_LABEL_KEY[m.label]) : m.label}
                      </dt>
                      <dd className="font-medium">
                        {m.value === "Yes"
                          ? t("parsed.yes")
                          : m.value === "No"
                            ? t("parsed.no")
                            : /^\d+ recognised$/.test(m.value)
                              ? `${m.value.split(" ")[0]} ${t("parsed.recognised")}`
                              : m.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
      {/* Stepper */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          {STEPS.map((s, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            return (
              <button
                key={s.key}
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
                  {t(s.key)}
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
          <div>
            <h2 className="display-heading text-2xl font-semibold tracking-tight">
              {t(STEP_META[step].title)}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {t(STEP_META[step].sub)}
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 0: Route */}
          {step === 0 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("form.from")}</Label>
                  <Select value={fromCity} onValueChange={setFromCity}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("form.fromPh")} />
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
                  <Label>{t("form.to")}</Label>
                  <Select value={toCity} onValueChange={setToCity}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("form.toPh")} />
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
                    <Label htmlFor="distance">{t("form.distance")}</Label>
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
                        ? t("form.distanceLocal")
                        : t("form.distanceAuto")}
                    </p>
                  </div>
                  <Badge variant="secondary" className="w-fit gap-1">
                    <MapPin className="h-3 w-3" />
                    {isLocal ? t("form.localMove") : `~${effectiveDistance} km`}
                  </Badge>
                </div>
              )}
            </div>
          )}

          {/* Step 1: Move details */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <Label>{t("form.moveType")}</Label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {MOVE_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMoveType(type)}
                      className={cn(
                        "flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-sm font-semibold transition-all duration-150 hover:border-foreground/30 hover:bg-secondary",
                        moveType === type
                          ? "border-primary bg-accent text-accent-foreground shadow-soft"
                          : "border-border bg-card"
                      )}
                    >
                      <Boxes className="h-5 w-5" />
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 sm:max-w-xs">
                <Label htmlFor="moveDate">{t("form.date")}</Label>
                <Input
                  id="moveDate"
                  type="date"
                  min={todayISO()}
                  value={moveDate}
                  onChange={(e) => setMoveDate(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {t("form.dateHelp")}
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Items */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge variant="secondary">
                  {itemCount} {t("form.items.selected")}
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
                    {t("form.items.addSuggested")}
                  </Button>
                  {itemCount > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelected({})}
                    >
                      {t("form.items.clear")}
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
                <Label htmlFor="custom">{t("form.items.custom")}</Label>
                <div className="flex gap-2">
                  <Input
                    id="custom"
                    placeholder={t("form.items.customPh")}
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
                    {t("form.items.add")}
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
                            aria-label={`${t("form.items.remove")} ${i.name}`}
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
                      {t("form.opt.packing")}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {t("form.opt.packingSub")}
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
                      {t("form.opt.insurance")}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {t("form.opt.insuranceSub")}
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
                      {t("form.opt.lift")}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {t("form.opt.liftSub")}
                    </span>
                  </span>
                </label>
                <div className="rounded-2xl border-2 border-border p-4">
                  <Label htmlFor="floors">{t("form.opt.floors")}</Label>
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
                        ? t("form.opt.floorsWithLift")
                        : t("form.opt.floorsHelp")}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="rounded-2xl bg-muted/60 p-5">
                <p className="text-sm font-semibold">{t("form.review")}</p>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <ReviewRow label={t("form.review.route")}>
                    {fromCity} → {toCity}
                  </ReviewRow>
                  <ReviewRow label={t("form.review.distance")}>
                    ~{effectiveDistance} km
                  </ReviewRow>
                  <ReviewRow label={t("form.review.type")}>
                    {moveType || "—"}
                  </ReviewRow>
                  <ReviewRow label={t("form.review.date")}>
                    {moveDate ? formatDate(moveDate) : "—"}
                  </ReviewRow>
                  <ReviewRow label={t("form.review.items")}>
                    {items.length} × {itemCount}
                  </ReviewRow>
                  <ReviewRow label={t("form.review.extras")}>
                    {[needPacking && t("form.opt.packing"), needInsurance && t("form.opt.insurance")]
                      .filter(Boolean)
                      .join(", ") || t("form.review.none")}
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
          {t("form.back")}
        </Button>

        {step < STEPS.length - 1 ? (
          <Button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            disabled={!canProceed}
          >
            {t("form.continue")}
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="button" onClick={generate} disabled={loading}>
            <Sparkles className="h-4 w-4" />
            {loading ? t("form.generating") : t("form.generate")}
          </Button>
        )}
      </div>
        </>
      )}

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
            <h2 className="display-heading text-2xl font-semibold tracking-tight">
              {t("result.ready")}
            </h2>
            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              {t("form.reset")}
            </Button>
          </div>
          <EstimateResult
            meta={{
              fromCity,
              toCity,
              moveType: moveType || t("form.moveFallback"),
              moveDate,
              distanceKm: effectiveDistance,
              estimate,
              planMarkdown,
            }}
            items={items}
            isSignedIn={isSignedIn}
            savedId={savedId}
            aiOffline={aiOffline}
          />
          <p className="text-center text-xs text-muted-foreground">
            {t("result.disclaimer")}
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
