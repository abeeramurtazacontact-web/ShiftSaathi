"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CalendarClock,
  Calculator,
  Camera,
  CheckCircle2,
  FileSearch,
  GraduationCap,
  Home,
  Landmark,
  ListChecks,
  MapPin,
  MessagesSquare,
  Search,
  ShieldCheck,
  Store,
  Truck,
  Users,
  Wand2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { MoveJourneyStrip } from "@/components/move-journey-strip";
import { QuoteForensicPanel } from "@/components/quote-forensic-panel";
import { CITY_NAMES, estimateDistanceKm } from "@/lib/cities";
import { estimateCost } from "@/lib/estimate";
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

  const features = [
    { icon: Home, title: t("features.f1.title"), body: t("features.f1.body") },
    { icon: FileSearch, title: t("features.f2.title"), body: t("features.f2.body") },
    { icon: Wand2, title: t("features.f3.title"), body: t("features.f3.body") },
    { icon: ListChecks, title: t("features.f4.title"), body: t("features.f4.body") },
    { icon: ShieldCheck, title: t("features.f5.title"), body: t("features.f5.body") },
    { icon: Truck, title: t("features.f6.title"), body: t("features.f6.body") },
  ];

  const steps = [
    { icon: MessagesSquare, title: t("how.s1.title"), body: t("how.s1.body") },
    { icon: MapPin, title: t("how.s2.title"), body: t("how.s2.body") },
    { icon: FileSearch, title: t("how.s3.title"), body: t("how.s3.body") },
  ];

  const audience = [
    { icon: Home, label: t("audience.families") },
    { icon: GraduationCap, label: t("audience.students") },
    { icon: Store, label: t("audience.office") },
    { icon: Landmark, label: t("audience.movers") },
  ];

  const roadmap = [
    { icon: ShieldCheck, title: t("roadmap.r1.title"), body: t("roadmap.r1.body") },
    { icon: MapPin, title: t("roadmap.r2.title"), body: t("roadmap.r2.body") },
    { icon: Camera, title: t("roadmap.r3.title"), body: t("roadmap.r3.body") },
  ];

  return (
    <>
      {/* Hero — bold mobility-tech asymmetric split */}
      <section className="border-b border-border bg-card">
        <div className="brand-bar ta-strip-thin w-full" />
        <div className="container grid gap-10 py-14 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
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
                <Link href="/estimate?example=1">{t("hero.try")}</Link>
              </Button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{t("hero.tryHint")}</p>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-5 text-sm font-medium text-muted-foreground">
              {[t("hero.trust1"), t("hero.trust2"), t("hero.trust3")].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive signature demo: WhatsApp Quote Forensic Scanner */}
          <div className="lg:pt-2">
            <QuoteForensicPanel compact />
          </div>
        </div>
      </section>

      {/* Live Move Journey Bar + real computed sample anchor */}
      <section className="border-b border-border bg-background">
        <div className="container space-y-5 py-8">
          <MoveJourneyStrip />
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-success">
                {t("box.sample")} · Lahore → Islamabad
                <span className="ms-2 font-medium normal-case tracking-normal text-muted-foreground">
                  {lang === "ur" ? "· مثال (قابلِ ترمیم)" : "· illustrative live math"}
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
            <Button asChild variant="default" className="shrink-0">
              <Link href="/estimate?example=1">
                {lang === "ur" ? "یہ اندازہ چلائیں" : "Run this estimate"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="border-b border-border bg-card">
        <div className="container grid gap-10 py-14 md:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-destructive">
              {t("problem.eyebrow")}
            </p>
            <h2 className="display-heading mt-3 text-4xl text-foreground sm:text-5xl">
              {t("problem.title")}
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t("problem.body")}
            </p>
          </div>
          <ul className="space-y-3 lg:pt-4">
            {[t("problem.p1"), t("problem.p2"), t("problem.p3")].map((p) => (
              <li
                key={p}
                className="flex gap-3 rounded-2xl border border-border bg-background p-4 text-sm font-medium text-foreground sm:text-base"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Audience */}
      <section className="border-b border-border bg-background">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl text-foreground sm:text-5xl">
            {t("audience.title")}
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audience.map((a) => (
              <div
                key={a.label}
                className="rounded-2xl border border-border bg-card p-5 shadow-soft"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <a.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-semibold text-foreground">{a.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b border-border bg-card">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl text-foreground sm:text-5xl">
            {t("features.title")}
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-border bg-background p-6 transition-colors hover:border-foreground/20"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-success">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="font-display mt-4 text-lg font-bold tracking-tight text-foreground">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-b border-border bg-background">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl text-foreground sm:text-5xl">
            {t("how.title")}
          </h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="price text-sm font-extrabold text-success">
                    0{i + 1}
                  </span>
                  <s.icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <h3 className="font-display mt-5 text-lg font-bold tracking-tight text-foreground">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* For movers */}
      <section className="border-b border-border bg-card">
        <div className="container grid gap-8 py-14 md:py-20 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-success">
              {t("movers.eyebrow")}
            </p>
            <h2 className="display-heading mt-3 text-4xl text-foreground sm:text-5xl">
              {t("movers.title")}
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {t("movers.body")}
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-background p-6 lg:w-72">
            <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-foreground">
              {t("movers.badge")}
            </span>
            <p className="text-sm text-muted-foreground">
              {lang === "ur"
                ? "دیکھیں شفاف تحریری کوٹ کیسا لگتا ہے۔"
                : "See what a transparent written quote looks like."}
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link href="/quote-coach">
                {lang === "ur" ? "کوٹ اسکینر دیکھیں" : "Open Quote Coach"}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="border-b border-border bg-background">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl text-foreground sm:text-5xl">
            {t("roadmap.title")}
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {roadmap.map((r) => (
              <div
                key={r.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-soft"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <r.icon className="h-5 w-5" />
                </span>
                <h3 className="font-display mt-4 text-lg font-bold tracking-tight text-foreground">
                  {r.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {r.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* More tools for your move */}
      <section className="border-b border-border bg-card">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl text-foreground sm:text-5xl">
            {t("moreTools.title")}
          </h2>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            {t("moreTools.subtitle")}
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { href: "/true-cost", icon: Calculator, title: t("nav.trueCost"), body: t("moreTools.trueCost.body") },
              { href: "/quote-coach", icon: FileSearch, title: t("nav.quoteCoach"), body: t("moreTools.quoteCoach.body") },
              { href: "/inventory", icon: Boxes, title: t("nav.inventory"), body: t("moreTools.inventory.body") },
              { href: "/roommates", icon: Users, title: t("nav.roommates"), body: t("moreTools.roommates.body") },
              { href: "/home-hunt", icon: Search, title: t("nav.homeHunt"), body: t("moreTools.homeHunt.body") },
              { href: "/run-sheet", icon: CalendarClock, title: t("nav.runSheet"), body: t("moreTools.runSheet.body") },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group rounded-2xl border border-border bg-background p-6 transition-all hover:border-foreground/30 hover:bg-card hover:shadow-soft"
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

      {/* CTA band — bold obsidian with Electric Jade button */}
      <section className="bg-background py-12 md:py-16">
        <div className="container">
          <div className="overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-soft-lg">
            <div className="h-1.5 w-full bg-accent" />
            <div className="flex flex-col gap-6 px-6 py-10 sm:px-12 sm:py-14 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="display-heading text-3xl sm:text-4xl">
                  {t("cta.title")}
                </h2>
                <p className="mt-3 max-w-xl text-primary-foreground/80">
                  {t("cta.body")}
                </p>
              </div>
              <Button asChild size="lg" variant="accent" className="shrink-0">
                <Link href="/estimate">
                  {t("cta.button")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Cities — clean unboxed list */}
      <section className="border-t border-border bg-card">
        <div className="container flex flex-wrap items-center gap-x-3 gap-y-2 py-7 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{t("misc.cities")}:</span>
          <span>
            {CITY_NAMES.slice(0, 8).join(" · ")} · +{CITY_NAMES.length - 8} {t("misc.more")}
          </span>
        </div>
      </section>
    </>
  );
}
