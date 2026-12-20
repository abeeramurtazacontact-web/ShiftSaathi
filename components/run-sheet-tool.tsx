"use client";

import * as React from "react";
import {
  CalendarDays,
  Check,
  Copy,
  MessageCircle,
  Printer,
  RotateCcw,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/components/language-provider";
import { CITY_NAMES, estimateDistanceKm } from "@/lib/cities";
import { MOVE_TYPES } from "@/types";
import {
  RUN_SHEET_STRINGS,
  buildRunSheet,
  buildRunSheetShareText,
  getCountdownDays,
  type RunSheetInput,
} from "@/lib/run-sheet";

const STORAGE_KEY = "shiftsaathi:run-sheet:v1";
const LAST_ESTIMATE_KEY = "shiftsaathi:last-estimate";
const INVENTORY_KEY = "shiftsaathi:inventory:v1";

const DEFAULT_INPUT: RunSheetInput = {
  fromCity: "Lahore",
  toCity: "Lahore",
  moveDate: "",
  startHour: 8,
  distanceKm: 12,
  moveType: "2 Bedroom",
};

interface InventoryReminder {
  fragile: number;
  dismantle: number;
}

export function RunSheetTool() {
  const { lang } = useLanguage();
  const isUr = lang === "ur";
  const s = RUN_SHEET_STRINGS[lang];
  const [input, setInput] = React.useState<RunSheetInput>(DEFAULT_INPUT);
  const [done, setDone] = React.useState<Record<string, boolean>>({});
  const [loadedFromEstimate, setLoadedFromEstimate] = React.useState(false);
  const [invReminder, setInvReminder] = React.useState<InventoryReminder | null>(null);
  const [hydrated, setHydrated] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          input?: RunSheetInput;
          done?: Record<string, boolean>;
        };
        if (parsed.input) setInput(parsed.input);
        if (parsed.done) setDone(parsed.done);
      } else {
        const lastEst = window.localStorage.getItem(LAST_ESTIMATE_KEY);
        if (lastEst) {
          const est = JSON.parse(lastEst) as Partial<RunSheetInput>;
          setInput((prev) => ({
            ...prev,
            fromCity: est.fromCity || prev.fromCity,
            toCity: est.toCity || prev.toCity,
            moveDate: est.moveDate || prev.moveDate,
            distanceKm: est.distanceKm || prev.distanceKm,
            moveType: est.moveType || prev.moveType,
          }));
          setLoadedFromEstimate(true);
        }
      }

      const invRaw = window.localStorage.getItem(INVENTORY_KEY);
      if (invRaw) {
        const inv = JSON.parse(invRaw) as {
          quantity?: number;
          fragile?: boolean;
          needsDismantling?: boolean;
        }[];
        if (Array.isArray(inv)) {
          const active = inv.filter((i) => Number(i?.quantity) > 0);
          const fragile = active.filter((i) => i.fragile).reduce((n, i) => n + (Number(i.quantity) || 0), 0);
          const dismantle = active
            .filter((i) => i.needsDismantling)
            .reduce((n, i) => n + (Number(i.quantity) || 0), 0);
          if (fragile > 0 || dismantle > 0) setInvReminder({ fragile, dismantle });
        }
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ input, done }));
    } catch {
      // Ignore storage errors
    }
  }, [input, done, hydrated]);

  const steps = React.useMemo(() => buildRunSheet(input), [input]);
  const doneCount = React.useMemo(
    () => steps.filter((step) => done[step.id]).length,
    [steps, done]
  );
  const daysLeft = React.useMemo(() => getCountdownDays(input.moveDate), [input.moveDate]);
  const shareText = React.useMemo(
    () => buildRunSheetShareText(input, steps, lang),
    [input, steps, lang]
  );

  function updateCity(field: "fromCity" | "toCity", value: string) {
    setInput((prev) => {
      const next = { ...prev, [field]: value };
      const dist = estimateDistanceKm(next.fromCity, next.toCity);
      return { ...next, distanceKm: dist || next.distanceKm };
    });
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast.success(s.copied);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(s.copyBtn);
    }
  }

  return (
    <div className="space-y-6">
      {/* Editable inputs (hidden on print) */}
      <Card className="no-print shadow-soft">
        <CardContent className="space-y-4 p-5">
          {loadedFromEstimate && (
            <p className="text-xs font-medium text-success">{s.loadedNote}</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs">{s.fromCity}</Label>
              <Select value={input.fromCity} onValueChange={(v) => updateCity("fromCity", v)}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CITY_NAMES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{s.toCity}</Label>
              <Select value={input.toCity} onValueChange={(v) => updateCity("toCity", v)}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CITY_NAMES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{s.moveDate}</Label>
              <Input
                type="date"
                value={input.moveDate}
                onChange={(e) => setInput((prev) => ({ ...prev, moveDate: e.target.value }))}
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{s.startHour}</Label>
              <Select
                value={String(input.startHour)}
                onValueChange={(v) => setInput((prev) => ({ ...prev, startHour: Number(v) }))}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[6, 7, 8, 9, 10, 11, 12, 14].map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {h === 12 ? "12:00 PM" : h > 12 ? `${h - 12}:00 PM` : `${h}:00 AM`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{s.distanceKm}</Label>
              <Input
                type="number"
                min={1}
                value={input.distanceKm}
                onChange={(e) =>
                  setInput((prev) => ({
                    ...prev,
                    distanceKm: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="price h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{s.moveType}</Label>
              <Select
                value={input.moveType}
                onValueChange={(moveType) => setInput((prev) => ({ ...prev, moveType }))}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOVE_TYPES.map((mt) => (
                    <SelectItem key={mt} value={mt}>
                      {mt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="button" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              {s.printBtn}
            </Button>
            <Button asChild size="sm" variant="outline">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                {s.waBtn}
              </a>
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? s.copied : s.copyBtn}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setDone({})}>
              <RotateCcw className="h-4 w-4" />
              {s.resetTicks}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Printable 1-page Run Sheet */}
      <section className="print-sheet rounded-2xl border bg-card p-5 shadow-soft-lg">
        <div className="ta-strip ta-strip-thin mb-4 w-full" />
        <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3">
          <div>
            <h2 className="display-heading text-2xl font-bold">{s.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {s.routeLabel}:{" "}
              <span className="font-semibold text-foreground">
                {input.fromCity} → {input.toCity}
              </span>{" "}
              · ~{input.distanceKm} km · {input.moveType}
            </p>
          </div>
          <Badge variant="accent" className="gap-1.5 px-3 py-1 text-xs">
            <CalendarDays className="h-3.5 w-3.5" />
            {daysLeft === null
              ? s.setDate
              : daysLeft === 0
                ? s.today
                : daysLeft > 0
                  ? `${daysLeft} ${s.daysLeft}`
                  : s.past}
          </Badge>
        </div>

        {/* Live progress + inventory fragile/dismantle reminder */}
        <div className="mt-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{isUr ? "آج کی پیش رفت" : "Move-day progress"}</span>
            <span className="price font-semibold text-foreground">
              {doneCount}/{steps.length} ({Math.round((doneCount / Math.max(1, steps.length)) * 100)}%)
            </span>
          </div>
          <Progress value={(doneCount / Math.max(1, steps.length)) * 100} className="h-2" />

          {invReminder && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/40 bg-warning/15 px-3 py-2 text-xs text-foreground">
              {invReminder.fragile > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-destructive">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {invReminder.fragile} {isUr ? "نازک اشیاء (انوینٹری سے)" : "fragile items (from inventory)"}
                </span>
              )}
              {invReminder.dismantle > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <Wrench className="h-3.5 w-3.5 text-warning" />
                  {invReminder.dismantle} {isUr ? "کھولنے والا سامان" : "items need dismantling"}
                </span>
              )}
            </div>
          )}
        </div>

        <ul className="mt-4 space-y-2.5">
          {steps.map((step) => (
            <li
              key={step.id}
              className="flex items-start gap-3 rounded-xl border bg-muted/20 p-3"
            >
              <Checkbox
                checked={Boolean(done[step.id])}
                onCheckedChange={(v) =>
                  setDone((prev) => ({ ...prev, [step.id]: Boolean(v) }))
                }
                className="mt-1"
              />
              <span className="price w-20 shrink-0 rounded-md bg-secondary px-2 py-0.5 text-center text-xs font-bold">
                {step.time}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-semibold ${
                    done[step.id] ? "text-muted-foreground line-through" : ""
                  }`}
                >
                  {step.title[lang]}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {step.detail[lang]}
                </p>
              </div>
            </li>
          ))}
        </ul>

        {/* Printable fridge-friendly contact strip */}
        <div className="mt-5 grid gap-4 border-t pt-4 text-xs sm:grid-cols-3">
          <div>
            <div className="h-6 border-b border-foreground/50" />
            <p className="mt-1 text-muted-foreground">{isUr ? "موور / کمپنی کا نام" : "Mover / Company name"}</p>
          </div>
          <div>
            <div className="h-6 border-b border-foreground/50" />
            <p className="mt-1 text-muted-foreground">{isUr ? "ڈرائیور فون نمبر" : "Driver phone number"}</p>
          </div>
          <div>
            <div className="h-6 border-b border-foreground/50" />
            <p className="mt-1 text-muted-foreground">{isUr ? "گاڑی نمبر پلیٹ" : "Truck plate number"}</p>
          </div>
        </div>

        <p className="mt-3 text-[11px] text-muted-foreground">{s.footerNote}</p>
      </section>
    </div>
  );
}
