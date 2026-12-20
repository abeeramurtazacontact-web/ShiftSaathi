"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, HelpCircle, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/components/language-provider";
import { computeQuoteVerdict } from "@/lib/quote";
import { cn, formatPKR } from "@/lib/utils";
import type { CostEstimate, QuoteVerdict } from "@/types";

const VERDICT_STYLE: Record<
  QuoteVerdict["verdict"],
  { box: string; chip: string; key: "quote.verdict.fair" | "quote.verdict.low" | "quote.verdict.high"; msgKey: "quote.msg.fair" | "quote.msg.low" | "quote.msg.high"; Icon: typeof CheckCircle2 }
> = {
  fair: {
    box: "border-success/40 bg-success/10",
    chip: "bg-success text-success-foreground",
    key: "quote.verdict.fair",
    msgKey: "quote.msg.fair",
    Icon: CheckCircle2,
  },
  low: {
    box: "border-accent/50 bg-accent/15",
    chip: "bg-accent text-accent-foreground",
    key: "quote.verdict.low",
    msgKey: "quote.msg.low",
    Icon: TriangleAlert,
  },
  high: {
    box: "border-destructive/40 bg-destructive/10",
    chip: "bg-destructive text-destructive-foreground",
    key: "quote.verdict.high",
    msgKey: "quote.msg.high",
    Icon: TriangleAlert,
  },
};

export function QuoteChecker({ estimate }: { estimate: CostEstimate }) {
  const { t, lang } = useLanguage();
  const [raw, setRaw] = React.useState("");
  const [verdict, setVerdict] = React.useState<QuoteVerdict | null>(null);

  function check() {
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) {
      setVerdict(null);
      return;
    }
    setVerdict(computeQuoteVerdict(value, estimate));
  }

  function clear() {
    setRaw("");
    setVerdict(null);
  }

  const style = verdict ? VERDICT_STYLE[verdict.verdict] : null;

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent-foreground">
          <HelpCircle className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-xl font-bold tracking-tight">{t("quote.title")}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t("quote.subtitle")}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <Label htmlFor="quote-input" className="sr-only">
            {t("quote.title")}
          </Label>
          <Input
            id="quote-input"
            type="number"
            inputMode="numeric"
            min={1}
            placeholder={t("quote.placeholder")}
            value={raw}
            onChange={(e) => setRaw(e.target.value.replace(/[^\d]/g, ""))}
            onKeyDown={(e) => {
              if (e.key === "Enter") check();
            }}
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={check} disabled={!raw} className="flex-1 sm:flex-none">
            {t("quote.check")}
          </Button>
          {verdict && (
            <Button variant="ghost" onClick={clear}>
              {t("quote.clear")}
            </Button>
          )}
        </div>
      </div>

      {verdict && style && (
        <div className="animate-rise mt-5 space-y-4">
          <div className={cn("flex items-center gap-2 rounded-xl border p-3", style.box)}>
            <style.Icon className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold leading-tight">{t(style.key)}</p>
              <p className="text-sm text-muted-foreground">{t(style.msgKey)}</p>
            </div>
          </div>

          {/* Range bar */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
              <span>{t("quote.low")} · {formatPKR(estimate.low)}</span>
              <span>{t("quote.high")} · {formatPKR(estimate.high)}</span>
            </div>
            <div className="relative h-4 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="absolute inset-y-0 rounded-full bg-success/35"
                style={{ left: `${verdict.fairStartPct}%`, width: `${Math.max(2, verdict.fairEndPct - verdict.fairStartPct)}%` }}
              />
              <div
                className="absolute top-1/2 h-6 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground shadow"
                style={{ left: `${verdict.markerPct}%` }}
                aria-hidden
              />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <p className="price text-sm font-semibold">
                {t("quote.position")}: {formatPKR(verdict.quote)}
              </p>
              <span className={cn("price rounded-full px-2 py-0.5 text-xs font-semibold", style.chip)}>
                {verdict.differencePct > 0 ? "+" : ""}
                {verdict.differencePct}%
              </span>
            </div>
          </div>

          <div className="rounded-xl border bg-muted/40 p-3">
            <p className="text-sm font-semibold">{t("quote.questions")}</p>
            <ol className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              <li>1. {t("quote.q1")}</li>
              <li>2. {t("quote.q2")}</li>
              <li>3. {t("quote.q3")}</li>
            </ol>
          </div>

          <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
            <Link href={`/quote-coach#quote=${Math.round(verdict.quote)}`}>
              {lang === "ur"
                ? "مکمل وہاٹس ایپ میسج اور خفیہ چارجز اسکین کریں"
                : "Audit full WhatsApp message & hidden costs"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      )}
    </section>
  );
}
