import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowRight, BarChart3, Info, Share2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { estimateDistanceKm } from "@/lib/cities";
import { fetchActiveRateCard, fetchQuoteStats } from "@/lib/data";
import { estimateCost } from "@/lib/estimate";
import { MIN_QUOTES_FOR_STATS } from "@/lib/rate-cards";
import { buildRouteSlug, parseRouteSlug } from "@/lib/route-slugs";
import { getPublicConfig } from "@/lib/config";
import { formatPKR } from "@/lib/utils";
import type { MoveType } from "@/types";

export const dynamic = "force-dynamic";

const SAMPLE_SIZES: MoveType[] = ["1 Bedroom", "2 Bedroom", "3 Bedroom"];

function routeDisplayName(fromCity: string, toCity: string, isUr: boolean): string {
  if (fromCity === toCity) {
    return isUr ? `${fromCity} (مقامی شفٹنگ)` : `${fromCity} (Local move)`;
  }
  return `${fromCity} → ${toCity}`;
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const parsed = parseRouteSlug(params.slug);
  if (!parsed) {
    return {
      title: "Route not found — ShiftSaathi",
      robots: { index: false, follow: false },
    };
  }

  const { fromCity, toCity } = parsed;
  const stats = await fetchQuoteStats(fromCity, toCity, null);
  const hasRealData = Boolean(
    stats &&
      stats.count >= MIN_QUOTES_FOR_STATS &&
      stats.p25 != null &&
      stats.p75 != null
  );

  const label = fromCity === toCity ? `within ${fromCity}` : `${fromCity} to ${toCity}`;
  const title = hasRealData
    ? `Moving cost ${label}: ${formatPKR(stats!.p25!)}–${formatPKR(stats!.p75!)} — ShiftSaathi`
    : `Moving cost ${label} (early estimate) — ShiftSaathi`;
  const description = hasRealData
    ? `Based on ${stats!.count} approved community quotes (${stats!.latest_month ?? "recent"}), house shifting ${label} typically costs ${formatPKR(stats!.p25!)} to ${formatPKR(stats!.p75!)}.`
    : `Estimated shifting baseline for ${label}. Not enough real quotes yet — share what you paid anonymously to help calibrate this route.`;

  const siteUrl = getPublicConfig().siteUrl.replace(/\/+$/, "");
  const canonical = `${siteUrl}/cost/${buildRouteSlug(fromCity, toCity)}`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: hasRealData
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
    },
  };
}

export default async function RouteCostPage({
  params,
}: {
  params: { slug: string };
}) {
  const parsed = parseRouteSlug(params.slug);
  if (!parsed) notFound();

  const { fromCity, toCity } = parsed;
  const cookieLang = cookies().get("lang")?.value;
  const isUr = cookieLang === "ur";
  const dist = estimateDistanceKm(fromCity, toCity);
  const slug = buildRouteSlug(fromCity, toCity);
  const siteUrl = getPublicConfig().siteUrl.replace(/\/+$/, "");

  const [{ card, fromDb }, overallStats, ...sizeStats] = await Promise.all([
    fetchActiveRateCard(fromCity),
    fetchQuoteStats(fromCity, toCity, null),
    ...SAMPLE_SIZES.map((sz) => fetchQuoteStats(fromCity, toCity, sz)),
  ]);

  const hasRealData = Boolean(
    overallStats &&
      overallStats.count >= MIN_QUOTES_FOR_STATS &&
      overallStats.p25 != null &&
      overallStats.p75 != null &&
      overallStats.median != null
  );

  const baselineTwoBed = estimateCost(
    {
      fromCity,
      toCity,
      moveType: "2 Bedroom",
      moveDate: "",
      distanceKm: dist,
      items: [],
      floors: 1,
      hasElevator: false,
      needPacking: true,
      needInsurance: false,
    },
    { rateCard: card, rateCardFromDb: fromDb, quoteStats: overallStats }
  );

  const displayLow = hasRealData ? overallStats!.p25! : baselineTwoBed.low;
  const displayHigh = hasRealData ? overallStats!.p75! : baselineTwoBed.high;
  const displayMedian = hasRealData ? overallStats!.median! : baselineTwoBed.total;

  const whatsappText = isUr
    ? `ShiftSaathi پر میرے موور کا کوٹ چیک کریں (${fromCity} → ${toCity}): متوقع رینج ${formatPKR(displayLow)} – ${formatPKR(displayHigh)}۔ ${siteUrl}/cost/${slug}`
    : `Check my mover's quote (${fromCity} to ${toCity}) on ShiftSaathi. Current ${hasRealData ? `real range (${overallStats!.count} quotes)` : "illustrative baseline"}: ${formatPKR(displayLow)} – ${formatPKR(displayHigh)}. ${siteUrl}/cost/${slug}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const faqs = isUr
    ? [
        {
          q: `${fromCity} سے ${toCity} تک شفٹنگ کی قیمت کن چیزوں پر منحصر ہے؟`,
          a: "گاڑی کا سائز، فاصلہ، سامان کی تعداد، فلور/لفٹ کی سہولت، اور پیکنگ کا انتخاب کل لاگت کو متاثر کرتے ہیں۔",
        },
        {
          q: "یہ رینج کیسے بنائی گئی ہے؟",
          a: hasRealData
            ? `یہ رینج ${overallStats!.count} منظور شدہ کمیونٹی کوٹس کے درمیانی حصے (p25–p75) پر مبنی ہے، اور انتہائی زیادہ/کم آؤٹ لائرز ہٹا دیے جاتے ہیں۔`
            : "اس روٹ پر ابھی 5 منظور شدہ کوٹس جمع نہیں ہوئے، اس لیے واضح طور پر لیبل کی گئی تخمینی بیس لائن دکھائی گئی ہے۔",
        },
        {
          q: "کیا نام یا فون نمبر دینا ضروری ہے؟",
          a: "نہیں۔ اپنا کوٹ شیئر کرنے یا اندازہ لگانے کے لیے کسی اکاؤنٹ، نام یا فون نمبر کی ضرورت نہیں۔",
        },
      ]
    : [
        {
          q: `What drives moving costs from ${fromCity} to ${toCity}?`,
          a: "Distance, home size, fragile or bulky items, floor count without a lift, and whether you request packing materials and labour all move the final PKR price.",
        },
        {
          q: "How is this range calculated?",
          a: hasRealData
            ? `This range uses the trimmed interquartile range (p25 to p75) of ${overallStats!.count} approved anonymous quotes submitted for this route, last updated ${overallStats!.latest_month ?? "recently"}.`
            : "Fewer than 5 approved quotes exist for this route so far. Until we hit 5 quotes, we display a clearly labeled illustrative baseline and mark this page noindex.",
        },
        {
          q: "Do I need an account to check a quote?",
          a: "No. Estimating a move, scanning a WhatsApp quote, and sharing what you paid anonymously all work without logging in.",
        },
      ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div
      className="container max-w-4xl py-10 md:py-14"
      dir={isUr ? "rtl" : "ltr"}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/cost" className="font-semibold hover:text-foreground">
          {isUr ? "تمام روٹس" : "All routes"}
        </Link>
        <span>/</span>
        <span>{routeDisplayName(fromCity, toCity, isUr)}</span>
      </div>

      <Card className="overflow-hidden shadow-soft-lg">
        <div className="ta-strip ta-strip-thin w-full" />
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant={hasRealData ? "success" : "warning"}>
              {hasRealData
                ? isUr
                  ? `${overallStats!.count} حقیقی کوٹس پر مبنی (${overallStats!.latest_month ?? "حالیہ"})`
                  : `Based on ${overallStats!.count} real quotes (${overallStats!.latest_month ?? "recent"})`
                : isUr
                  ? "کافی ڈیٹا موجود نہیں — اپنا کوٹ شیئر کریں"
                  : "Not enough data yet — share yours"}
            </Badge>
            <span className="text-xs font-medium text-muted-foreground">
              ~{Math.round(dist)} km ·{" "}
              {hasRealData
                ? `${isUr ? "آخری اپ ڈیٹ" : "Updated"} ${overallStats!.latest_month ?? "recent"}`
                : fromDb
                  ? `${isUr ? "ریٹ کارڈ" : "Rate card"} ${card.effective_date}`
                  : isUr
                    ? "تخمینی بیس لائن"
                    : "Illustrative baseline"}
            </span>
          </div>

          <h1 className="display-heading mt-3 text-3xl text-foreground sm:text-5xl">
            {routeDisplayName(fromCity, toCity, isUr)}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            {hasRealData
              ? isUr
                ? "منظور شدہ حقیقی کوٹس کی بنیاد پر عام لاگت کی رینج (p25 تا p75):"
                : "Typical price range (25th to 75th percentile) after removing statistical outliers:"
              : isUr
                ? "اس روٹ پر ابھی 5 سے کم منظور شدہ کوٹس ہیں۔ نیچے دیا گیا اندازہ ہماری واضح لیبل والی مثالی بیس لائن ہے:"
                : "We need at least 5 approved quotes before publishing a verified market range. Meanwhile, here is our clearly labeled illustrative baseline for a 2 Bedroom move:"}
          </p>

          <div className="pt-4">
            <p className="display-heading price text-4xl leading-none text-foreground sm:text-5xl">
              {formatPKR(displayLow)}
              <span className="mx-2 text-muted-foreground">–</span>
              {formatPKR(displayHigh)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {hasRealData
                ? isUr
                  ? "درمیانی قیمت (Median):"
                  : "Median paid:"
                : isUr
                  ? "تخمینی وسط:"
                  : "Baseline midpoint:"}{" "}
              <span className="price font-bold text-foreground">
                {formatPKR(displayMedian)}
              </span>
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {!hasRealData && (
            <div className="flex items-start gap-3 rounded-xl border border-warning/45 bg-warning/15 p-4 text-sm text-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-1">
                <p className="font-semibold">
                  {isUr
                    ? "ابھی کافی حقیقی ڈیٹا نہیں ہے"
                    : "Not enough real quotes yet"}
                </p>
                <p className="text-muted-foreground">
                  {isUr
                    ? "جب 5 منظور شدہ کوٹس جمع ہو جائیں گے تو یہ صفحہ حقیقی قیمت کی رینج دکھانا شروع کر دے گا۔"
                    : `We currently have ${overallStats?.count ?? 0} of ${MIN_QUOTES_FOR_STATS} approved quotes needed to unlock verified route pricing. Your anonymous submission takes 30 seconds.`}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button asChild variant="accent">
              <Link href={`/estimate?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`}>
                {isUr ? "اپنا تفصیلی اندازہ لگائیں" : "Open full estimator"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="default">
              <Link
                href={`/share-quote?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`}
              >
                <BarChart3 className="h-4 w-4" />
                {isUr ? "اپنی ادا کردہ قیمت شیئر کریں" : "Share what you paid"}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Share2 className="h-4 w-4" />
                {isUr ? "وہاٹس ایپ پر شیئر کریں" : "Check my mover's quote"}
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* By home size */}
      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold text-foreground">
          {isUr ? "گھر کے سائز کے لحاظ سے" : "By home size"}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {SAMPLE_SIZES.map((sz, i) => {
            const st = sizeStats[i];
            const szReal = Boolean(
              st && st.count >= MIN_QUOTES_FOR_STATS && st.p25 != null && st.p75 != null
            );
            const est = estimateCost(
              {
                fromCity,
                toCity,
                moveType: sz,
                moveDate: "",
                distanceKm: dist,
                items: [],
                floors: 1,
                hasElevator: false,
                needPacking: true,
                needInsurance: false,
              },
              { rateCard: card, rateCardFromDb: fromDb, quoteStats: st }
            );
            return (
              <div
                key={sz}
                className="rounded-2xl border border-border bg-card p-5 shadow-soft"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">{sz}</p>
                  <Badge variant={szReal ? "success" : "secondary"}>
                    {szReal ? `${st!.count} quotes` : "Illustrative"}
                  </Badge>
                </div>
                <p className="price mt-3 text-xl font-bold text-foreground">
                  {formatPKR(szReal ? st!.p25! : est.low)} –{" "}
                  {formatPKR(szReal ? st!.p75! : est.high)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {szReal
                    ? `Median ${formatPKR(st!.median ?? est.total)}`
                    : `Midpoint ${formatPKR(est.total)}`}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <h2 className="font-display text-2xl font-bold text-foreground">
          {isUr ? "عام سوالات" : "Frequently asked questions"}
        </h2>
        <dl className="mt-5 space-y-5">
          {faqs.map((item) => (
            <div key={item.q} className="border-b border-border pb-4 last:border-0 last:pb-0">
              <dt className="font-semibold text-foreground">{item.q}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
