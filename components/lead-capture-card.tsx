"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { MOVE_TYPES } from "@/types";

export function LeadCaptureCard({
  defaultFrom = "Lahore",
  defaultTo = "Islamabad",
}: {
  defaultFrom?: string;
  defaultTo?: string;
}) {
  const { lang } = useLanguage();
  const isUr = lang === "ur";

  const [cityFrom, setCityFrom] = React.useState(defaultFrom);
  const [cityTo, setCityTo] = React.useState(defaultTo);
  const [homeSize, setHomeSize] = React.useState("2 Bedroom");
  const [targetMonth, setTargetMonth] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");
  const [website, setWebsite] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cityFrom,
          cityTo,
          homeSize,
          targetMonth: targetMonth || undefined,
          consent,
          contactEmail: consent ? contactEmail : "",
          contactPhone: consent ? contactPhone : "",
          website,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Could not save your request.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <Card className="border-success/40 bg-success/5">
        <CardContent className="flex items-center gap-3 p-5 text-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
          <p className="text-foreground">
            {isUr
              ? "شکریہ! آپ کے روٹ کی دلچسپی محفوظ کر لی گئی ہے۔"
              : "Saved. We recorded your route interest with the privacy setting you chose."}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardContent className="p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-foreground">
          {isUr ? "روٹ الرٹ یا پائلٹ موور سے تعارف" : "Notify me when pilot movers join this route"}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {isUr
            ? "رضامندی کے بغیر کوئی نام، ای میل یا فون محفوظ نہیں کیا جاتا۔"
            : "Optional. We never save email or phone unless you explicitly tick the consent box below."}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="hidden" aria-hidden="true">
            <label htmlFor="lead-website">Website</label>
            <input
              id="lead-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="lead-from">{isUr ? "کہاں سے" : "From"}</Label>
              <Select value={cityFrom} onValueChange={setCityFrom}>
                <SelectTrigger id="lead-from">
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
            <div className="space-y-1">
              <Label htmlFor="lead-to">{isUr ? "کہاں تک" : "To"}</Label>
              <Select value={cityTo} onValueChange={setCityTo}>
                <SelectTrigger id="lead-to">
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
            <div className="space-y-1">
              <Label htmlFor="lead-size">{isUr ? "گھر کا سائز" : "Home size"}</Label>
              <Select value={homeSize} onValueChange={setHomeSize}>
                <SelectTrigger id="lead-size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOVE_TYPES.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1 sm:max-w-[220px]">
            <Label htmlFor="lead-month">
              {isUr ? "ممکنہ مہینہ (اختیاری)" : "Target month (optional)"}
            </Label>
            <Input
              id="lead-month"
              type="month"
              value={targetMonth}
              onChange={(e) => setTargetMonth(e.target.value)}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-background p-3 text-sm">
            <Checkbox
              checked={consent}
              onCheckedChange={(checked) => setConsent(Boolean(checked))}
              className="mt-0.5"
            />
            <span className="text-muted-foreground">
              {isUr
                ? "میں رضامند ہوں کہ پائلٹ موور کھلنے پر ShiftSaathi میرے فراہم کردہ ای میل یا فون پر رابطہ کرے۔ "
                : "I consent to ShiftSaathi saving my contact detail below to notify me about this route. "}
              <Link href="/privacy" className="underline hover:text-foreground">
                {isUr ? "پرائیویسی پالیسی" : "Privacy"}
              </Link>
            </span>
          </label>

          {consent && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="lead-email">{isUr ? "ای میل" : "Email"}</Label>
                <Input
                  id="lead-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="lead-phone">
                  {isUr ? "فون / وہاٹس ایپ (اختیاری)" : "Phone / WhatsApp (optional)"}
                </Label>
                <Input
                  id="lead-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="0300-0000000"
                />
              </div>
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" variant="outline" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {consent
              ? isUr
                ? "مجھے اطلاع دیں"
                : "Save alert"
              : isUr
                ? "صرف روٹ کی دلچسپی محفوظ کریں"
                : "Log anonymous route demand"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
