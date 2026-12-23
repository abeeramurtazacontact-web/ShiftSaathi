"use client";

import * as React from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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

const SERVICE_OPTIONS = [
  "Local shifting",
  "Intercity shifting",
  "Packing & cartons",
  "Office relocation",
  "Storage",
] as const;

const SERVICE_UR: Record<(typeof SERVICE_OPTIONS)[number], string> = {
  "Local shifting": "مقامی شفٹنگ (شہر کے اندر)",
  "Intercity shifting": "انٹر سٹی شفٹنگ",
  "Packing & cartons": "پیکنگ اور کارٹن",
  "Office relocation": "دفتر کی شفٹنگ",
  Storage: "اسٹوریج / گودام",
};

export function MoverApplicationForm() {
  const { lang } = useLanguage();
  const isUr = lang === "ur";

  const [company, setCompany] = React.useState("");
  const [city, setCity] = React.useState("Lahore");
  const [services, setServices] = React.useState<string[]>(["Local shifting"]);
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [website, setWebsite] = React.useState(""); // honeypot
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  function toggleService(s: string) {
    setServices((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (services.length === 0) {
      setError(
        isUr ? "کم از کم ایک سروس منتخب کریں۔" : "Choose at least one service."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/mover-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company,
          city,
          services,
          phone,
          email,
          website,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(
          json.error ??
            (isUr ? "درخواست جمع نہ ہو سکی۔ دوبارہ کوشش کریں۔" : "Could not submit your application.")
        );
        return;
      }
      setSubmitted(true);
    } catch {
      setError(isUr ? "نیٹ ورک خرابی۔ دوبارہ کوشش کریں۔" : "Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <Card className="border-success/40 bg-success/5 shadow-soft">
        <CardContent className="space-y-3 p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
          <h3 className="font-display text-2xl font-bold text-foreground">
            {isUr ? "درخواست موصول ہو گئی" : "Application received"}
          </h3>
          <p className="mx-auto max-w-md text-sm text-muted-foreground">
            {isUr
              ? "شکریہ۔ ہم پائلٹ کے دوران دستی طور پر کمپنی کی تفصیلات اور تحریری کوٹ کا معیار چیک کر کے آپ سے رابطہ کریں گے۔"
              : "Thank you. We review pilot applicants manually for written-quote transparency and will follow up once pilot slots open in your city."}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft-lg">
      <CardHeader className="pb-3">
        <h2 className="font-display text-2xl font-bold text-foreground">
          {isUr ? "پائلٹ پارٹنر درخواست" : "Apply for the pilot"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isUr
            ? "صرف رابطے کے لیے ضروری معلومات لی جاتی ہیں۔ ہم کوئی فیس یا کریڈٹ کارڈ نہیں مانگتے۔"
            : "We only collect contact details needed to review your application. No fees or card required."}
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Honeypot field hidden from real users */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="mover-website">Website</label>
            <input
              id="mover-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="mover-company">
                {isUr ? "کمپنی کا نام" : "Company name"}
              </Label>
              <Input
                id="mover-company"
                required
                minLength={2}
                maxLength={100}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder={isUr ? "مثال: لاہور کارگو سروسز" : "e.g. City Movers"}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mover-city">
                {isUr ? "بنیادی شہر" : "Primary city"}
              </Label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger id="mover-city">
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
          </div>

          <div className="space-y-2">
            <Label>{isUr ? "سروسز" : "Services offered"}</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {SERVICE_OPTIONS.map((service) => (
                <label
                  key={service}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium transition-colors hover:border-foreground/30"
                >
                  <Checkbox
                    checked={services.includes(service)}
                    onCheckedChange={() => toggleService(service)}
                  />
                  <span>{isUr ? SERVICE_UR[service] : service}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="mover-phone">
                {isUr ? "فون / وہاٹس ایپ" : "Phone / WhatsApp"}
              </Label>
              <Input
                id="mover-phone"
                type="tel"
                required
                minLength={7}
                maxLength={24}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-0000000"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mover-email">{isUr ? "ای میل" : "Email"}</Label>
              <Input
                id="mover-email"
                type="email"
                required
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops@company.com"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" variant="accent" size="lg" disabled={submitting} className="w-full sm:w-auto">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isUr ? "درخواست جمع کروائیں" : "Submit pilot application"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
