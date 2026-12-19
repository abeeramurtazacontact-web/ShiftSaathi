import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Calculator,
  CalendarClock,
  CheckCircle2,
  FileText,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CITY_NAMES } from "@/lib/cities";
import { cn, formatPKR } from "@/lib/utils";

const features = [
  {
    icon: Calculator,
    title: "AI Cost Estimate in PKR",
    description:
      "Instant estimate with a low / average / high range, based on real Pakistani movers' rates for trucks, labour and material.",
  },
  {
    icon: Boxes,
    title: "Detailed Breakdown",
    description:
      "See exactly where your money goes — transport, packing material, labour, loading/unloading and optional insurance.",
  },
  {
    icon: CalendarClock,
    title: "Personalised Moving Plan",
    description:
      "A day-by-day checklist from 30 days before to after the move, plus packing tips tuned to Pakistani households.",
  },
  {
    icon: PackageCheck,
    title: "Room-by-Room Inventory",
    description:
      "Pick your furniture and appliances from a ready catalogue, or add custom items. Your estimate updates instantly.",
  },
  {
    icon: FileText,
    title: "Save & Share",
    description:
      "Save estimates to your dashboard, share them on WhatsApp, or download a clean PDF for your records.",
  },
  {
    icon: ShieldCheck,
    title: "Optional Transit Cover",
    description:
      "See the cost of insuring your goods in transit so you can decide if it's worth the peace of mind.",
  },
];

const steps = [
  {
    icon: MapPin,
    title: "Tell us about your move",
    description:
      "From city → to city, move type, items and your preferred date. Takes under a minute.",
  },
  {
    icon: Sparkles,
    title: "AI does the maths",
    description:
      "We calculate transport, packing, labour and insurance, then build your personalised plan.",
  },
  {
    icon: Wallet,
    title: "Get your plan & budget",
    description:
      "Review the breakdown, save it, and share it with your family or mover on WhatsApp.",
  },
];

const sampleLines = [
  { label: "Transport / Vehicle", amount: 42000 },
  { label: "Packing Material", amount: 13500 },
  { label: "Labour (Packing Crew)", amount: 8500 },
  { label: "Loading & Unloading", amount: 6500 },
  { label: "Insurance (optional)", amount: 0 },
];

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="hero-grid absolute inset-0 -z-10 opacity-30" />
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
          <div className="absolute right-0 top-0 h-80 w-80 translate-x-1/3 rounded-full bg-accent/70 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-accent/40 blur-3xl" />
        </div>
        <div className="container grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
          <div className="flex flex-col items-start">
            <Badge variant="accent" className="mb-6 gap-1.5 py-1.5 pl-2 pr-3 text-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Powered by AI
            </Badge>
            <h1 className="display-heading text-balance text-5xl sm:text-6xl lg:text-7xl">
              Move across Pakistan without{" "}
              <span className="text-gradient">guessing the cost</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              ShiftSaathi estimates your shifting cost in Rupees, breaks it down
              line by line, and hands you a personalised moving checklist — from
              Karachi to Lahore, Islamabad to Quetta.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/estimate">
                  Estimate My Move Cost
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/#how">See how it works</Link>
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" /> Free estimate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" /> No sign-up to
                start
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" /> 30+ cities
              </span>
            </div>
          </div>

          {/* Sample estimate card */}
          <div className="relative">
            <Card className="mx-auto w-full max-w-md shadow-soft-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 text-primary" />
                    Lahore → Islamabad
                  </div>
                  <Badge variant="secondary">Sample</Badge>
                </div>
                <CardDescription>2 Bedroom · ~375 km</CardDescription>
                <CardTitle className="pt-2 text-4xl">
                  {formatPKR(70500)}
                  <span className="ml-2 align-middle text-sm font-normal text-muted-foreground">
                    est.
                  </span>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Range {formatPKR(59925)} – {formatPKR(90240)}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {sampleLines.map((line) => (
                  <div
                    key={line.label}
                    className="flex items-center justify-between border-b border-dashed pb-2 text-sm last:border-0"
                  >
                    <span className="text-muted-foreground">{line.label}</span>
                    <span className="font-medium">
                      {line.amount === 0 ? "—" : formatPKR(line.amount)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-xs text-accent-foreground">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  Includes a 30-day checklist & packing tips tailored to your move.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Cities strip */}
        <div className="container pb-12">
          <p className="mb-3 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Covering major cities
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Hyderabad", "Gujranwala", "Sialkot"].map(
              (city) => (
                <span
                  key={city}
                  className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground"
                >
                  {city}
                </span>
              )
            )}
            <span className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
              +{Math.max(0, CITY_NAMES.length - 11)} more
            </span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t bg-muted/40 py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="display-heading text-4xl sm:text-5xl">
              Everything you need to plan the move
            </h2>
            <p className="mt-5 text-lg text-muted-foreground">
              Built for Pakistani households — flats, family homes and offices.
            </p>
          </div>
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Card
                key={feature.title}
                className="h-full transition-all duration-200 hover:-translate-y-1 hover:shadow-soft-lg"
              >
                <CardHeader>
                  <span
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl",
                      index % 3 === 0 && "bg-primary/10 text-primary",
                      index % 3 === 1 && "bg-accent text-accent-foreground",
                      index % 3 === 2 && "bg-secondary text-primary"
                    )}
                  >
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <CardTitle className="pt-3 text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="display-heading text-4xl sm:text-5xl">
              How ShiftSaathi works
            </h2>
            <p className="mt-5 text-lg text-muted-foreground">
              Three simple steps from uncertainty to a clear budget.
            </p>
          </div>
          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="relative flex flex-col items-center text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-soft-lg">
                  <step.icon className="h-7 w-7" />
                </span>
                <span className="mt-5 text-xs font-bold uppercase tracking-widest text-accent-foreground">
                  Step {index + 1}
                </span>
                <h3 className="mt-2 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24">
        <div className="container">
          <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-background to-accent/70">
            <div className="hero-grid absolute inset-0 opacity-30" />
            <CardContent className="relative flex flex-col items-center gap-6 px-6 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft-lg">
                <Truck className="h-7 w-7" />
              </span>
              <h2 className="display-heading max-w-2xl text-4xl sm:text-5xl">
                Know your moving cost in under a minute
              </h2>
              <p className="max-w-xl text-lg text-muted-foreground">
                Free, instant, and tailored to your exact move. Save it to your
                dashboard when you&apos;re ready.
              </p>
              <Button asChild size="lg">
                <Link href="/estimate">
                  Estimate My Move Cost
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
