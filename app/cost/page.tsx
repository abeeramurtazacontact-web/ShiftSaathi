import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchRouteQuoteCounts } from "@/lib/data";
import { estimateDistanceKm } from "@/lib/cities";
import { estimateCost } from "@/lib/estimate";
import { buildRouteSlug, FEATURED_CORRIDORS } from "@/lib/route-slugs";
import { MIN_QUOTES_FOR_STATS } from "@/lib/rate-cards";
import { formatPKR } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Moving cost by route in Pakistan — ShiftSaathi",
  description:
    "Explore intercity and local house shifting cost guides across Pakistan, with real approved community quotes where available and clearly labeled illustrative baselines.",
};

export default async function CostIndexPage() {
  const cookieLang = cookies().get("lang")?.value;
  const isUr = cookieLang === "ur";
  const lang: Lang = isUr ? "ur" : "en";

  const counts = await fetchRouteQuoteCounts();
  const countMap = new Map<string, number>();
  for (const row of counts) {
    countMap.set(`${row.city_from}->${row.city_to}`, row.quote_count);
  }

  return (
    <div className="container max-w-5xl py-10 md:py-14" dir={lang === "ur" ? "rtl" : "ltr"}>
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-success">
          {isUr ? "شہر بہ شہر اخراجات" : "Route cost guides"}
        </p>
        <h1 className="display-heading mt-2 text-4xl text-foreground sm:text-5xl">
          {isUr ? "پاکستان کے اہم روٹس پر شفٹنگ لاگت" : "Moving costs by route"}
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          {isUr
            ? "ہر روٹ کا صفحہ بتاتا ہے کہ اعدادوشمار کتنے حقیقی کوٹس پر مبنی ہیں یا آیا یہ ابھی تخمینی بیس لائن ہے۔"
            : "Every route page states its exact basis: real approved quotes once at least 5 exist, or a clearly labeled illustrative baseline."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURED_CORRIDORS.map(({ fromCity, toCity }) => {
          const slug = buildRouteSlug(fromCity, toCity);
          const count = countMap.get(`${fromCity}->${toCity}`) ?? 0;
          const hasRealData = count >= MIN_QUOTES_FOR_STATS;
          const dist = estimateDistanceKm(fromCity, toCity);
          const baseline = estimateCost({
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
          });

          return (
            <Link
              key={slug}
              href={`/cost/${slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-soft transition-colors hover:border-foreground/30"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-success">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <Badge variant={hasRealData ? "success" : "warning"}>
                    {hasRealData
                      ? isUr
                        ? `${count} حقیقی کوٹس`
                        : `${count} real quotes`
                      : isUr
                        ? "ڈیٹا کم ہے"
                        : "Illustrative"}
                  </Badge>
                </div>
                <h2 className="font-display mt-4 flex items-center gap-1.5 text-lg font-bold tracking-tight text-foreground">
                  {fromCity === toCity
                    ? isUr
                      ? `${fromCity} (شہر کے اندر)`
                      : `${fromCity} (Local)`
                    : `${fromCity} → ${toCity}`}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  2 Bedroom · ~{Math.round(dist)} km
                </p>
                <p className="price mt-3 text-base font-bold text-foreground">
                  {formatPKR(baseline.low)} – {formatPKR(baseline.high)}
                </p>
              </div>
              <p className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-success group-hover:underline">
                {isUr ? "تفصیل دیکھیں" : "View route guide"}
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </Link>
          );
        })}
      </div>

      <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground">
            {isUr ? "حال ہی میں شفٹ کیا؟" : "Moved recently?"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isUr
              ? "اپنی ادا کردہ رقم نام کے بغیر شیئر کریں تاکہ دوسروں کو درست اندازہ ملے۔"
              : "Share what you paid anonymously (30 seconds, no name or phone) to unlock real ranges for your route."}
          </p>
        </div>
        <Button asChild variant="accent" className="shrink-0">
          <Link href="/share-quote">
            {isUr ? "اپنی قیمت شیئر کریں" : "Share what you paid"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
