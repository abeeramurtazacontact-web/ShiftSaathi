"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  CalendarClock,
  Calculator,
  CheckCircle2,
  FileSearch,
  MapPin,
  Search,
  Truck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { MoveJourneyStrip } from "@/components/move-journey-strip";
import { QuoteForensicPanel } from "@/components/quote-forensic-panel";
import { CITY_NAMES, estimateDistanceKm } from "@/lib/cities";
import { estimateCost } from "@/lib/estimate";
import { buildRouteSlug, FEATURED_CORRIDORS } from "@/lib/route-slugs";
import { formatPKR } from "@/lib/utils";

const HERO_SAMPLE_ESTIMATE = estimateCost({
  fromCity: "Lahore",
  toCity: "Islamabad",
  moveType: "2 Bedroom",
  moveDate: "",
  distanceKm: estimateDistanceKm("Lahore", "Islamabad"),
  items: [],
  floors: 2,
  hasElevator: false,
  needPacking: true,
  needInsurance: false,
});

export default function LandingPage() {
  const { t, lang } = useLanguage();
  const isUr = lang === "ur";

  const moreTools = [
    { href: "/true-cost", icon: Calculator, title: t("nav.trueCost"), body: t("moreTools.trueCost.body") },
    { href: "/quote-coach", icon: FileSearch, title: t("nav.quoteCoach"), body: t("moreTools.quoteCoach.body") },
    { href: "/inventory", icon: Boxes, title: t("nav.inventory"), body: t("moreTools.inventory.body") },
    { href: "/roommates", icon: Users, title: t("nav.roommates"), body: t("moreTools.roommates.body") },
    { href: "/home-hunt", icon: Search, title: t("nav.homeHunt"), body: t("moreTools.homeHunt.body") },
    { href: "/run-sheet", icon: CalendarClock, title: t("nav.runSheet"), body: t("moreTools.runSheet.body") },
  ];

  return (
    <>
      {/* Hero — one clear job: estimate a move & scan a mover's quote */}
      <section className="border-b border-border bg-card">
        <div className="brand-bar ta-strip-thin w-full" />
        <div className="container grid gap-10 py-14 md:py-20 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-success">
              <Truck className="h-4 w-4" />
              {t("hero.badge")}
            </p>
            <h1 className="display-heading mt-4 text-balance text-5xl text-foreground sm:text-6xl lg:text-7xl">
              {t("hero.title.1")}
              <br />
              {t("hero.title.2")}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {t("hero.subtitle")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="accent">
                <Link href="/estimate">
                  {t("hero.cta")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/share-quote">
                  <BarChart3 className="h-4 w-4" />
                  {isUr ? "اپنی ادا کردہ قیمت شیئر کریں" : "Share what you paid"}
                </Link>
              </Button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {isUr
                ? "کسی اکاؤنٹ، نام یا فون نمبر کی ضرورت نہیں۔ انگریزی اور اردو میں۔"
                : "No account, name, or phone required. Works in English and Urdu."}
            </p>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-5 text-sm font-medium text-muted-foreground">
              {[
                isUr ? "اکاؤنٹ کے بغیر" : "No sign-up needed",
                isUr ? "تخمینی بمقابلہ حقیقی ڈیٹا واضح" : "Clear real vs. illustrative labels",
                isUr ? "واٹس ایپ کوٹ اسکینر" : "WhatsApp quote scanner",
              ].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Primary interactive job: WhatsApp Quote Forensic Scanner */}
          <div className="lg:pt-2">
            <QuoteForensicPanel compact />
          </div>
        </div>
      </section>

      {/* Live Move Journey Strip + real computed illustrative sample */}
      <section className="border-b border-border bg-background">
        <div className="container space-y-5 py-8">
          <MoveJourneyStrip />
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-success">
                {t("box.sample")} · Lahore → Islamabad
                <span className="ms-2 font-medium normal-case tracking-normal text-muted-foreground">
                  {isUr ? "· مثالی حساب کتاب" : "· Illustrative baseline"}
                </span>
              </p>
              <p className="price text-2xl font-extrabold text-foreground sm:text-3xl">
                {formatPKR(HERO_SAMPLE_ESTIMATE.low)} – {formatPKR(HERO_SAMPLE_ESTIMATE.high)}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("box.sampleNote")} ·{" "}
                {HERO_SAMPLE_ESTIMATE.breakdown
                  .filter((row) => row.amount > 0)
                  .map((row) => `${row.label}: ${formatPKR(row.amount)}`)
                  .join(" · ")}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button asChild variant="default">
                <Link href="/estimate?example=1">
                  {isUr ? "یہ اندازہ چلائیں" : "Run this estimate"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Help build real route pricing */}
      <section className="border-b border-border bg-card">
        <div className="container grid gap-8 py-14 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-success">
              {isUr ? "کمیونٹی بینچ مارکس" : "Real quote benchmarks"}
            </p>
            <h2 className="display-heading mt-2 text-3xl text-foreground sm:text-4xl">
              {isUr
                ? "ہر روٹ پر حقیقی قیمتیں — کم از کم 5 کوٹس کے بعد"
                : "Verified ranges only after 5 approved quotes"}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {isUr
                ? "ہم جعلی اعدادوشمار نہیں دکھاتے۔ ہر نتیجے پر واضح لکھا ہوتا ہے کہ آیا وہ حقیقی کوٹس پر مبنی ہے، فعال ریٹ کارڈ پر، یا تخمینی بیس لائن پر۔"
                : "We never invent market statistics. Every estimate labels its exact basis: approved community quotes (with outlier trimming), an active rate card date, or illustrative baseline assumptions."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="accent">
                <Link href="/share-quote">
                  {isUr ? "30 سیکنڈ میں اپنا کوٹ شیئر کریں" : "Share a quote (30 sec)"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/cost">
                  {isUr ? "تمام روٹس دیکھیں" : "Browse route guides"}
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {FEATURED_CORRIDORS.slice(0, 6).map(({ fromCity, toCity }) => (
              <Link
                key={buildRouteSlug(fromCity, toCity)}
                href={`/cost/${buildRouteSlug(fromCity, toCity)}`}
                className="flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30"
              >
                <MapPin className="h-4 w-4 shrink-0 text-success" />
                <span className="truncate">
                  {fromCity === toCity ? `${fromCity} local` : `${fromCity} → ${toCity}`}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* More tools (secondary utilities cleanly grouped) */}
      <section id="more-tools" className="border-b border-border bg-background">
        <div className="container py-14 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="display-heading text-3xl text-foreground sm:text-4xl">
                {isUr ? "مزید ٹولز" : "More tools"}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {t("moreTools.subtitle")}
              </p>
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {moreTools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group rounded-2xl border border-border bg-card p-5 transition-all hover:border-foreground/30 hover:shadow-soft"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-success transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                  <tool.icon className="h-5 w-5" />
                </span>
                <h3 className="font-display mt-4 flex items-center justify-between text-lg font-bold tracking-tight text-foreground">
                  {tool.title}
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {tool.body}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pilot CTA band — bold obsidian with Electric Jade button */}
      <section className="bg-card py-12 md:py-16">
        <div className="container">
          <div className="overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-soft-lg">
            <div className="h-1.5 w-full bg-accent" />
            <div className="flex flex-col gap-6 px-6 py-10 sm:px-12 sm:py-12 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent">
                  {isUr ? "موورز کے لیے پائلٹ" : "For moving companies"}
                </p>
                <h2 className="display-heading mt-2 text-3xl sm:text-4xl">
                  {isUr
                    ? "کیا آپ تحریری اور شفاف کوٹس دیتے ہیں؟"
                    : "Give transparent written quotes?"}
                </h2>
                <p className="mt-3 max-w-xl text-primary-foreground/80">
                  {isUr
                    ? "ہمارے ابتدائی پائلٹ میں شامل ہوں — کوئی جعلی لوگو یا ادا شدہ رینکنگ نہیں۔"
                    : "Apply to our early pilot cohort. Free during pilot, manual review, no fake badges or paid rankings."}
                </p>
              </div>
              <Button asChild size="lg" variant="accent" className="shrink-0">
                <Link href="/for-movers">
                  {isUr ? "پائلٹ کے لیے درخواست دیں" : "Join mover pilot"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Supported cities */}
      <section className="border-t border-border bg-background">
        <div className="container flex flex-wrap items-center gap-x-3 gap-y-2 py-6 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{t("misc.cities")}:</span>
          <span>
            {CITY_NAMES.slice(0, 8).join(" · ")} · +{CITY_NAMES.length - 8} {t("misc.more")}
          </span>
        </div>
      </section>
    </>
  );
}
