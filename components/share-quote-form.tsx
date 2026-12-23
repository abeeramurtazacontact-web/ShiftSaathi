"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/components/language-provider";
import { CITY_NAMES } from "@/lib/cities";
import { formatPKR } from "@/lib/utils";
import { MOVE_TYPES, type CostEstimateBasis, type MoveType } from "@/types";

interface ComparisonResult {
  pricePkr: number;
  low: number;
  high: number;
  median: number;
  verdict: "below" | "within" | "above";
  diffPct: number;
  basis?: CostEstimateBasis;
}

function currentMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function ShareQuoteForm({
  defaultFrom = "Lahore",
  defaultTo = "Islamabad",
  defaultSize = "2 Bedroom",
}: {
  defaultFrom?: string;
  defaultTo?: string;
  defaultSize?: MoveType;
}) {
  const { lang } = useLanguage();
  const isUr = lang === "ur";

  const [cityFrom, setCityFrom] = React.useState(defaultFrom);
  const [cityTo, setCityTo] = React.useState(defaultTo);
  const [homeSize, setHomeSize] = React.useState<MoveType>(defaultSize);
  const [pricePkr, setPricePkr] = React.useState("");
  const [month, setMonth] = React.useState(currentMonth);
  const [floors, setFloors] = React.useState("0");
  const [hasLift, setHasLift] = React.useState(false);
  const [notes, setNotes] = React.useState("");
  const [website, setWebsite] = React.useState(""); // honeypot
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<ComparisonResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(pricePkr);
    if (!Number.isFinite(numericPrice) || numericPrice < 3000) {
      toast.error(
        isUr
          ? "براہِ کرم کم از کم 3,000 روپے کی رقم درج کریں۔"
          : "Please enter a price of at least Rs 3,000."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cityFrom,
          cityTo,
          homeSize,
          pricePkr: Math.round(numericPrice),
          month,
          hasLift,
          floors: Number(floors) || 0,
          notes: notes.trim() || undefined,
          website,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        comparison?: ComparisonResult | null;
      };
      if (!res.ok || !json.ok) {
        toast.error(json.error || (isUr ? "محفوظ نہیں ہو سکا۔" : "Could not submit your quote."));
        return;
      }
      if (json.comparison) {
        setResult(json.comparison);
      } else {
        setResult({
          pricePkr: Math.round(numericPrice),
          low: 0,
          high: 0,
          median: 0,
          verdict: "within",
          diffPct: 0,
        });
      }
      toast.success(
        isUr
          ? "شکریہ! آپ کا کوٹ جائزے کے لیے شامل کر دیا گیا ہے۔"
          : "Thank you — your quote was submitted for review."
      );
    } catch {
      toast.error(isUr ? "نیٹ ورک کا مسئلہ ہے۔" : "Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const verdictText =
      result.verdict === "below"
        ? isUr
          ? "موجودہ رینج سے کم"
          : "Below the current range"
        : result.verdict === "above"
          ? isUr
            ? "موجودہ رینج سے زیادہ"
            : "Above the current range"
          : isUr
            ? "موجودہ رینج کے اندر"
            : "Within the current range";

    const Icon =
      result.verdict === "below"
        ? TrendingDown
        : result.verdict === "above"
          ? TrendingUp
          : CheckCircle2;

    const badgeStyle =
      result.verdict === "below"
        ? "border-success/40 bg-success/10 text-success"
        : result.verdict === "above"
          ? "border-destructive/40 bg-destructive/10 text-destructive"
          : "border-warning/45 bg-warning/15 text-foreground";

    return (
      <Card className="overflow-hidden shadow-soft-lg">
        <div className="brand-bar ta-strip-thin w-full" />
        <CardHeader>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-success">
            <CheckCircle2 className="h-4 w-4" />
            {isUr ? "گمنام اندراج موصول ہو گیا" : "Submitted for moderation"}
          </p>
          <CardTitle className="display-heading text-2xl sm:text-3xl">
            {isUr ? "شکریہ — آپ نے اگلے خاندان کی مدد کی" : "Thank you for helping Pakistan move honestly"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {result.high > 0 && (
            <div className={`rounded-2xl border p-5 ${badgeStyle}`}>
              <div className="flex items-center gap-2 font-bold">
                <Icon className="h-5 w-5" />
                <span>{verdictText}</span>
              </div>
              <p className="price mt-2 text-3xl font-extrabold text-foreground">
                {formatPKR(result.pricePkr)}
              </p>
              <p className="mt-1 text-sm text-foreground/80">
                {isUr
                  ? `موجودہ رینج (${cityFrom} → ${cityTo}, ${homeSize}): ${formatPKR(result.low)} – ${formatPKR(result.high)}`
                  : `Current range (${cityFrom} → ${cityTo}, ${homeSize}): ${formatPKR(result.low)} – ${formatPKR(result.high)}`}
                {" · "}
                <span className="price font-semibold">
                  {result.diffPct > 0 ? `+${result.diffPct}%` : `${result.diffPct}%`}
                </span>
              </p>
              {result.basis && (
                <p className="mt-2 text-xs font-medium text-muted-foreground">
                  {isUr ? `بنیاد: ${result.basis.labelUr}` : `Basis: ${result.basis.label}`}
                </p>
              )}
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            {isUr
              ? "آپ کا کوئی نام، فون نمبر یا آئی پی محفوظ نہیں کیا گیا۔ تصدیق کے بعد یہ قیمت صرف مجموعی رینج (کم از کم 5 کوٹس ہونے پر) میں شامل ہو گی۔"
              : "No name, phone, email, or raw IP was saved. After moderation, your quote only contributes to anonymous aggregate ranges once 5+ approved quotes exist for the route."}
          </p>

          <div className="flex flex-wrap gap-3">
            <Button asChild variant="accent">
              <Link href="/estimate">
                {isUr ? "اندازہ لگائیں" : "Run an estimate"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setResult(null);
                setPricePkr("");
                setNotes("");
              }}
            >
              {isUr ? "ایک اور کوٹ شیئر کریں" : "Share another quote"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden shadow-soft-lg">
      <div className="brand-bar ta-strip-thin w-full" />
      <CardHeader>
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-success">
          <ShieldCheck className="h-4 w-4" />
          {isUr ? "کوئی نام یا فون نمبر نہیں · 30 سیکنڈ" : "No name or phone · 30 seconds"}
        </p>
        <CardTitle className="display-heading text-2xl">
          {isUr ? "اپنے موو کی اصل قیمت بتائیں" : "What did you actually pay?"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Honeypot field hidden from real users */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sq-from">{isUr ? "کہاں سے" : "From city"}</Label>
              <Select value={cityFrom} onValueChange={setCityFrom}>
                <SelectTrigger id="sq-from">
                  <SelectValue />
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
            <div className="space-y-1.5">
              <Label htmlFor="sq-to">{isUr ? "کہاں تک" : "To city"}</Label>
              <Select value={cityTo} onValueChange={setCityTo}>
                <SelectTrigger id="sq-to">
                  <SelectValue />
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sq-size">{isUr ? "گھر کا سائز" : "Home size"}</Label>
              <Select value={homeSize} onValueChange={(v) => setHomeSize(v as MoveType)}>
                <SelectTrigger id="sq-size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOVE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sq-month">{isUr ? "منتقلی کا مہینہ" : "Move month"}</Label>
              <Input
                id="sq-month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sq-price">
                {isUr ? "آپ نے کتنی رقم ادا کی (PKR)" : "Total paid (PKR)"}
              </Label>
              <Input
                id="sq-price"
                type="number"
                inputMode="numeric"
                min={3000}
                max={2000000}
                placeholder="e.g. 75000"
                value={pricePkr}
                onChange={(e) => setPricePkr(e.target.value.replace(/[^\d]/g, ""))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sq-floors">{isUr ? "منزل (اگر لفٹ نہ ہو)" : "Floors (highest)"}</Label>
              <Input
                id="sq-floors"
                type="number"
                min={0}
                max={30}
                value={floors}
                onChange={(e) => setFloors(e.target.value)}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox
              checked={hasLift}
              onCheckedChange={(checked) => setHasLift(checked === true)}
            />
            <span>{isUr ? "لفٹ دستیاب تھی" : "A lift / elevator was available"}</span>
          </label>

          <div className="space-y-1.5">
            <Label htmlFor="sq-notes">
              {isUr ? "مختصر نوٹ (اختیاری، ذاتی معلومات نہ لکھیں)" : "Short note (optional — please omit personal info)"}
            </Label>
            <Input
              id="sq-notes"
              maxLength={240}
              placeholder={
                isUr
                  ? "مثلاً: پیکنگ اور اے سی فٹنگ شامل تھی"
                  : "e.g. Included packing cartons, no AC fitting"
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">
              {isUr ? (
                <>
                  محفوظ ہونے کی شرائط{" "}
                  <Link href="/privacy" className="underline">
                    پرائیویسی پالیسی
                  </Link>{" "}
                  میں دیکھیں۔
                </>
              ) : (
                <>
                  Anonymous submission. See our{" "}
                  <Link href="/privacy" className="underline hover:text-foreground">
                    Privacy Policy
                  </Link>
                  .
                </>
              )}
            </p>
            <Button type="submit" variant="accent" size="lg" disabled={submitting}>
              {submitting
                ? isUr
                  ? "بھیجا جا رہا ہے..."
                  : "Submitting..."
                : isUr
                  ? "قیمت شیئر کریں اور موازنہ دیکھیں"
                  : "Submit & see comparison"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
