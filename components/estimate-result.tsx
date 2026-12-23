"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Download,
  Minus,
  Save,
  Share2,
  Sparkles,
  TriangleAlert,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { PlanMarkdown } from "@/components/plan-markdown";
import { QuoteChecker } from "@/components/quote-checker";
import { useLanguage } from "@/components/language-provider";
import { saveMoveAction } from "@/app/actions/moves";
import {
  buildShareText,
  buildWhatsAppShareUrl,
  downloadEstimatePdf,
  type ReportMeta,
} from "@/lib/report";
import { formatDate, formatPKR } from "@/lib/utils";
import type { TKey } from "@/lib/i18n";
import type { ConfidenceLevel, MoveItem, MoveType } from "@/types";

const impactIcon = {
  increase: <ArrowUp className="h-3.5 w-3.5 text-destructive" />,
  decrease: <ArrowDown className="h-3.5 w-3.5 text-primary" />,
  neutral: <Minus className="h-3.5 w-3.5 text-muted-foreground" />,
};

const CONFIDENCE_STYLE: Record<ConfidenceLevel, string> = {
  high: "bg-success/15 text-success border-success/40",
  medium: "bg-warning/15 text-foreground border-warning/45",
  low: "bg-destructive/10 text-destructive border-destructive/40",
};

/** Maps the engine's English confidence reasons to translation keys. */
const MISSING_KEY: Record<string, TKey> = {
  "An exact distance": "engine.conf.missing.distance",
  "Your item list": "engine.conf.missing.items",
  "A move date": "engine.conf.missing.date",
  "Floor & lift details": "engine.conf.missing.floors",
};

function ConfRow({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="flex items-start justify-between gap-4 px-2 py-2.5">{children}</div>;
}

function Checklist() {
  const { t } = useLanguage();
  const items: { id: string; label: string }[] = [
    { id: "c1", label: t("checklist.c1") },
    { id: "c2", label: t("checklist.c2") },
    { id: "c3", label: t("checklist.c3") },
    { id: "c4", label: t("checklist.c4") },
    { id: "c5", label: t("checklist.c5") },
    { id: "c6", label: t("checklist.c6") },
  ];
  const storageKey = "shiftsaathi:checklist:v2";
  const [done, setDone] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setDone(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // private mode / storage disabled — start fresh, don't crash.
    }
  }, []);

  function toggle(id: string) {
    setDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft">
      <h3 className="text-lg font-bold tracking-tight">{t("checklist.title")}</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">{t("checklist.sub")}</p>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/50">
              <Checkbox
                checked={Boolean(done[item.id])}
                onCheckedChange={() => toggle(item.id)}
                className="mt-0.5"
              />
              <span className={done[item.id] ? "text-muted-foreground line-through" : ""}>
                {item.label}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function EstimateResult({
  meta,
  items,
  isSignedIn,
  savedId: initialSavedId,
  aiOffline,
}: {
  meta: ReportMeta;
  items: MoveItem[];
  isSignedIn: boolean;
  savedId?: string;
  aiOffline?: boolean;
}) {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const isUr = lang === "ur";
  const [savedId, setSavedId] = React.useState<string | undefined>(initialSavedId);
  const [saving, setSaving] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const { estimate } = meta;
  const confidence = estimate.confidence;

  // Store latest non-PII estimate summary so Quote Coach and Run Sheet can reuse it.
  React.useEffect(() => {
    try {
      window.localStorage.setItem(
        "shiftsaathi:last-estimate",
        JSON.stringify({
          low: estimate.low,
          high: estimate.high,
          total: estimate.total,
          fromCity: meta.fromCity,
          toCity: meta.toCity,
          moveDate: meta.moveDate,
          distanceKm: meta.distanceKm,
          moveType: meta.moveType,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [estimate.low, estimate.high, estimate.total, meta.fromCity, meta.toCity, meta.moveDate, meta.distanceKm, meta.moveType]);

  // The engine returns English strings; show Urdu labels in Urdu mode.
  function bdLabel(key: string, fallback: string) {
    return isUr ? t(`engine.bd.${key}` as TKey) : fallback;
  }
  function bdDesc(key: string, desc: string) {
    if (!isUr) return desc;
    let k: TKey | null = null;
    if (key === "transport")
      k = /intercity/i.test(desc)
        ? "engine.bd.transport.intercity"
        : "engine.bd.transport.local";
    else if (key === "packing")
      k = /skipped/i.test(desc) ? "engine.bd.packing.skip" : "engine.bd.packing.desc";
    else if (key === "labour") k = "engine.bd.labour.desc";
    else if (key === "loading")
      k = /lift/i.test(desc) ? "engine.bd.loading.lift" : "engine.bd.loading.stair";
    else if (key === "insurance")
      k = /not selected/i.test(desc)
        ? "engine.bd.insurance.skip"
        : "engine.bd.insurance.desc";
    return k ? t(k) : desc;
  }
  function rcLabel(key: string, fallback: string) {
    return isUr ? t(`engine.rc.${key}` as TKey) : fallback;
  }
  function rcBasis(key: string, basis: string) {
    if (!isUr) return basis;
    if (key === "transport")
      return t(
        /intercity/i.test(basis) ? "engine.rc.basis.intercity" : "engine.rc.basis.local"
      );
    const map: Record<string, TKey> = {
      packing: "engine.rc.basis.packing",
      labour: "engine.rc.basis.labour",
      loading: "engine.rc.basis.loading",
      insurance: "engine.rc.basis.insurance",
    };
    return map[key] ? t(map[key]) : basis;
  }

  async function handleSave() {
    if (!isSignedIn) {
      toast.info(t("result.signInToSave"));
      router.push("/login?next=/estimate");
      return;
    }
    setSaving(true);
    const res = await saveMoveAction({
      fromCity: meta.fromCity,
      toCity: meta.toCity,
      moveType: meta.moveType as MoveType,
      items,
      moveDate: meta.moveDate,
      distanceKm: meta.distanceKm,
      estimate,
      planMarkdown: meta.planMarkdown,
      id: savedId,
    });
    setSaving(false);
    if (res.ok && res.savedId) {
      setSavedId(res.savedId);
      toast.success(savedId ? t("result.updated") : t("result.savedToDash"));
      router.refresh();
    } else {
      toast.error(res.error ?? t("result.saveError"));
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildShareText(meta));
      setCopied(true);
      toast.success(t("result.copiedToast"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("result.copyError"));
    }
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden shadow-soft-lg">
        <div className="ta-strip ta-strip-thin w-full" />
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold">{meta.fromCity}</span>
              <span aria-hidden className="text-muted-foreground">→</span>
              <span className="font-semibold">{meta.toCity}</span>
              <span className="text-muted-foreground">· {meta.moveType}</span>
              <span className="text-muted-foreground">· ~{Math.round(meta.distanceKm)} km</span>
              <span className="text-muted-foreground">· {formatDate(meta.moveDate)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {estimate.basis && (
                <Badge
                  variant={
                    estimate.basis.kind === "real_quotes"
                      ? "success"
                      : estimate.basis.kind === "rate_card"
                        ? "info"
                        : "warning"
                  }
                >
                  {isUr ? estimate.basis.labelUr : estimate.basis.label}
                </Badge>
              )}
              <Badge variant={estimate.source === "ai" ? "accent" : "secondary"} className="gap-1">
                <Sparkles className="h-3 w-3" />
                {estimate.source === "ai" ? t("result.source.ai") : t("result.source.model")}
              </Badge>
            </div>
          </div>

          {/* HERO: the price range, huge */}
          <div className="pt-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {t("result.rangeTitle")}
            </p>
            <p className="display-heading price mt-1 text-4xl leading-none sm:text-6xl">
              {formatPKR(estimate.low)}
              <span className="mx-2 text-muted-foreground">–</span>
              {formatPKR(estimate.high)}
            </p>
            <p className="mt-2 text-base text-muted-foreground">
              {t("result.mostLikely")}:{" "}
              <span className="price font-semibold text-foreground">
                {formatPKR(estimate.total)}
              </span>
            </p>
          </div>

          {isUr ? (
            <p className="pt-3 text-sm text-muted-foreground">
              {`${meta.fromCity} سے ${meta.toCity} (${meta.moveType}) کی متوقع لاگت ${formatPKR(estimate.low)} سے ${formatPKR(estimate.high)} کے درمیان ہے۔`}
            </p>
          ) : (
            estimate.summary && (
              <p className="pt-3 text-sm text-muted-foreground">{estimate.summary}</p>
            )
          )}
        </CardHeader>

        <CardContent className="space-y-3">
          {aiOffline && (
            <div className="animate-rise flex items-start gap-2 rounded-xl border border-warning/45 bg-warning/15 p-3 text-sm text-foreground">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{t("result.aiOffline")}</p>
            </div>
          )}

          {confidence && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${CONFIDENCE_STYLE[confidence.level]}`}
              >
                {t("confidence.label")}: {t(`confidence.${confidence.level}` as "confidence.high")}
              </span>
              {confidence.missing.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <TriangleAlert className="h-3.5 w-3.5" />
                  {t("confidence.whatMissing")}:{" "}
                  {confidence.missing
                    .map((m) => (isUr && MISSING_KEY[m] ? t(MISSING_KEY[m]) : m))
                    .join("، ")}
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quote checker — the hero interaction */}
      <QuoteChecker estimate={estimate} />

      {/* Details */}
      <Card className="shadow-soft">
        <CardContent className="p-5 sm:p-6">
          <Tabs defaultValue="breakdown" className="w-full">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
              <TabsTrigger value="breakdown">{t("result.tab.breakdown")}</TabsTrigger>
              <TabsTrigger value="factors">{t("result.tab.factors")}</TabsTrigger>
              <TabsTrigger value="plan">{t("result.tab.plan")}</TabsTrigger>
              <TabsTrigger value="calc">{t("calc.title")}</TabsTrigger>
            </TabsList>

            <TabsContent value="breakdown" className="pt-4">
              <div className="space-y-1">
                {estimate.breakdown.map((line) => (
                  <ConfRow key={line.key}>
                    <div>
                      <p className="text-sm font-medium">
                        {bdLabel(line.key, line.label)}
                      </p>
                      {line.description && (
                        <p className="text-xs text-muted-foreground">
                          {bdDesc(line.key, line.description)}
                        </p>
                      )}
                    </div>
                    <span className="price whitespace-nowrap text-sm font-semibold">
                      {line.amount > 0 ? formatPKR(line.amount) : "—"}
                    </span>
                  </ConfRow>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex items-center justify-between px-2">
                <span className="font-semibold">{t("result.total")}</span>
                <span className="price text-lg font-bold">
                  {formatPKR(estimate.total)}
                </span>
              </div>
            </TabsContent>

            <TabsContent value="factors" className="pt-4">
              <ul className="space-y-3">
                {estimate.factors.map((factor, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted">
                      {impactIcon[factor.impact]}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{factor.label}</p>
                      <p className="text-sm text-muted-foreground">{factor.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="plan" className="pt-4">
              <PlanMarkdown markdown={meta.planMarkdown} />
            </TabsContent>

            <TabsContent value="calc" className="pt-4">
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold">{t("calc.formula")}</p>
                  <p className="price mt-1 rounded-xl bg-muted/50 p-3 text-sm">
                    {estimate.formula ?? t("calc.formula.body")}
                  </p>
                </div>
                {estimate.rateCard && estimate.rateCard.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold">{t("calc.ratecard")}</p>
                    <div className="mt-1 overflow-hidden rounded-xl border">
                      {estimate.rateCard.map((line, i) => (
                        <div
                          key={line.key}
                          className={`flex flex-col gap-0.5 p-3 text-sm sm:flex-row sm:items-center sm:justify-between ${
                            i % 2 ? "bg-muted/40" : ""
                          }`}
                        >
                          <div>
                            <p className="font-medium">{rcLabel(line.key, line.label)}</p>
                            <p className="text-xs text-muted-foreground">
                              {rcBasis(line.key, line.basis)}
                            </p>
                          </div>
                          <span className="price font-semibold">{line.rate}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {t("calc.ratecard.note")}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold">{t("calc.assumptions")}</p>
                  <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                    <li>
                      •{" "}
                      {confidence?.missing.includes("An exact distance")
                        ? isUr
                          ? "فاصلہ شہروں کے درمیان تقریبی اندازے پر مبنی ہے۔"
                          : "Distance was estimated from city pair — enter exact km to tighten the range."
                        : t("calc.distanceKnown")}
                    </li>
                    <li>• {t("result.disclaimer")}</li>
                  </ul>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <Separator className="my-6" />

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="accent">
              <Link
                href={`/share-quote?from=${encodeURIComponent(meta.fromCity)}&to=${encodeURIComponent(meta.toCity)}&size=${encodeURIComponent(meta.moveType)}`}
              >
                {isUr ? "اپنی اصل قیمت شیئر کریں" : "Share what you paid"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <a
                href={buildWhatsAppShareUrl(meta)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Share2 className="h-4 w-4" />
                {isUr ? "وہاٹس ایپ پر شیئر کریں" : "Check my mover's quote (WhatsApp)"}
              </a>
            </Button>
            <Button variant="outline" onClick={() => downloadEstimatePdf(meta)}>
              <Download className="h-4 w-4" />
              {t("result.pdf")}
            </Button>
            <Button variant="ghost" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? t("result.copied") : t("result.copy")}
            </Button>
            {isSignedIn && (
              <Button variant="ghost" onClick={handleSave} disabled={saving}>
                <Save className="h-4 w-4" />
                {saving
                  ? t("result.saving")
                  : savedId
                    ? t("result.update")
                    : t("result.save")}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Checklist />

      <section className="rounded-2xl border bg-card p-5 shadow-soft">
        <h3 className="text-lg font-bold tracking-tight">{t("nextSteps.title")}</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">{t("nextSteps.subtitle")}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            { href: "/quote-coach", title: t("nav.quoteCoach"), body: t("moreTools.quoteCoach.body") },
            { href: "/inventory", title: t("nav.inventory"), body: t("moreTools.inventory.body") },
            { href: "/run-sheet", title: t("nav.runSheet"), body: t("moreTools.runSheet.body") },
            { href: "/true-cost", title: t("nav.trueCost"), body: t("moreTools.trueCost.body") },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border bg-muted/30 p-3.5 transition-colors hover:border-primary/40 hover:bg-muted/60"
            >
              <p className="flex items-center justify-between text-sm font-semibold">
                {item.title}
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <p className="text-center text-xs text-muted-foreground">{t("result.disclaimer")}</p>
    </div>
  );
}
