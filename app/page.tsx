"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  FileSearch,
  GraduationCap,
  Home,
  Landmark,
  ListChecks,
  MapPin,
  MessagesSquare,
  ShieldCheck,
  Store,
  Truck,
  Wand2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { CITY_NAMES } from "@/lib/cities";

export default function LandingPage() {
  const { t } = useLanguage();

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
      {/* Hero — left-aligned editorial */}
      <section className="border-b bg-background">
        <div className="ta-strip h-1.5 w-full" />
        <div className="container grid gap-10 py-14 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
              <Truck className="h-3.5 w-3.5" />
              {t("hero.badge")}
            </span>
            <h1 className="display-heading mt-5 text-balance text-5xl sm:text-6xl lg:text-7xl">
              {t("hero.title.1")}
              <br />
              {t("hero.title.2")}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {t("hero.subtitle")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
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
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {[t("hero.trust1"), t("hero.trust2"), t("hero.trust3")].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Sample estimate card (clearly labelled illustrative) */}
          <div className="lg:pt-6">
            <div className="rounded-2xl border bg-card p-5 shadow-soft-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">
                  {t("box.sample")} · Lahore → Islamabad
                </span>
                <span className="rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Illustrative
                </span>
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("result.rangeTitle")}
              </p>
              <p className="price mt-1 text-3xl font-extrabold leading-none sm:text-4xl">
                Rs 66,000 – Rs 99,000
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("box.sampleNote")}
              </p>
              <div className="mt-4 space-y-1.5 border-t pt-4 text-sm">
                {[
                  { l: "Transport / Vehicle", v: "Rs 42,000" },
                  { l: "Packing material", v: "Rs 13,500" },
                  { l: "Labour (packing crew)", v: "Rs 8,500" },
                  { l: "Loading & unloading", v: "Rs 6,500" },
                ].map((row) => (
                  <div key={row.l} className="flex items-center justify-between">
                    <span className="text-muted-foreground">{row.l}</span>
                    <span className="price font-medium">{row.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="border-b bg-secondary/40">
        <div className="container grid gap-10 py-14 md:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-foreground">
              {t("problem.eyebrow")}
            </p>
            <h2 className="display-heading mt-3 text-4xl sm:text-5xl">
              {t("problem.title")}
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t("problem.body")}
            </p>
          </div>
          <ul className="space-y-4 lg:pt-4">
            {[t("problem.p1"), t("problem.p2"), t("problem.p3")].map((p) => (
              <li key={p} className="flex gap-3 rounded-xl border bg-card p-4 shadow-soft">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Audience */}
      <section className="border-b">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl sm:text-5xl">{t("audience.title")}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audience.map((a) => (
              <div key={a.label} className="rounded-2xl border bg-card p-5 shadow-soft">
                <a.icon className="h-6 w-6 text-primary" />
                <p className="mt-3 font-medium">{a.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b bg-secondary/30">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl sm:text-5xl">{t("features.title")}</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border bg-card p-6 shadow-soft">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-accent-foreground">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold tracking-tight">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-b">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl sm:text-5xl">{t("how.title")}</h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl border bg-card p-6 shadow-soft">
                <div className="flex items-center gap-3">
                  <span className="price flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <s.icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <h3 className="mt-4 text-lg font-bold tracking-tight">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* For movers */}
      <section className="border-b bg-secondary/40">
        <div className="container grid gap-8 py-14 md:py-20 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-foreground">
              {t("movers.eyebrow")}
            </p>
            <h2 className="display-heading mt-3 text-4xl sm:text-5xl">
              {t("movers.title")}
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {t("movers.body")}
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 rounded-2xl border bg-card p-6 shadow-soft lg:w-64">
            <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
              {t("movers.badge")}
            </span>
            <p className="text-sm text-muted-foreground">{t("movers.cta")}</p>
            <Button asChild variant="outline" className="w-full">
              <Link href="/estimate">{t("cta.button")}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="border-b">
        <div className="container py-14 md:py-20">
          <h2 className="display-heading text-4xl sm:text-5xl">{t("roadmap.title")}</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {roadmap.map((r) => (
              <div key={r.title} className="rounded-2xl border bg-card p-6 shadow-soft">
                <r.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 text-lg font-bold tracking-tight">{r.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {r.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="ta-strip">
        <div className="container">
          <div className="my-10 rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-12">
            <h2 className="display-heading text-3xl sm:text-4xl">{t("cta.title")}</h2>
            <p className="mt-3 max-w-xl text-primary-foreground/80">{t("cta.body")}</p>
            <Button asChild size="lg" variant="secondary" className="mt-6">
              <Link href="/estimate">
                {t("cta.button")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Cities */}
      <section>
        <div className="container flex flex-wrap items-center gap-2 py-8 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{t("misc.cities")}:</span>
          {CITY_NAMES.slice(0, 8).map((c) => (
            <span key={c} className="rounded-full border px-2.5 py-0.5">
              {c}
            </span>
          ))}
          <span>+ {CITY_NAMES.length - 8} {t("misc.more")}</span>
        </div>
      </section>
    </>
  );
}
