"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Plus,
  ScanSearch,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/components/language-provider";
import {
  FORENSIC_SAMPLES,
  FORENSIC_STRINGS,
  analyzeQuoteText,
  forensicToMoverQuote,
  type TrapSpan,
} from "@/lib/quote-forensic";
import type { MoverQuote } from "@/lib/quote-coach";
import { formatPKR } from "@/lib/utils";

/** Render text with exact matched trap phrases highlighted via safe React nodes (no HTML injection). */
function HighlightedMessage({ text, spans }: { text: string; spans: TrapSpan[] }) {
  if (!text) return null;
  if (spans.length === 0) return <p className="text-sm leading-relaxed">{text}</p>;

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  spans.forEach((span, idx) => {
    if (span.start > cursor) {
      nodes.push(<span key={`t-${idx}`}>{text.slice(cursor, span.start)}</span>);
    }
    nodes.push(
      <mark
        key={`m-${idx}`}
        className={`rounded px-1 py-0.5 font-semibold ${
          span.severity === "high"
            ? "bg-destructive/15 text-destructive underline decoration-destructive/60"
            : "bg-accent/30 text-accent-foreground underline decoration-accent/80"
        }`}
      >
        {text.slice(span.start, span.end)}
      </mark>
    );
    cursor = span.end;
  });

  if (cursor < text.length) {
    nodes.push(<span key="tail">{text.slice(cursor)}</span>);
  }

  return <p className="text-sm leading-relaxed">{nodes}</p>;
}

export function QuoteForensicPanel({
  onAddQuote,
  compact = false,
  initialText = FORENSIC_SAMPLES[0].text,
}: {
  onAddQuote?: (quote: MoverQuote) => void;
  compact?: boolean;
  initialText?: string;
}) {
  const { lang } = useLanguage();
  const s = FORENSIC_STRINGS[lang];
  const [text, setText] = React.useState(initialText);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const report = React.useMemo(() => analyzeQuoteText(text), [text]);

  async function copyReply(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(s.copied);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error(s.copyReply);
    }
  }

  function handleAdd() {
    if (!onAddQuote) return;
    onAddQuote(forensicToMoverQuote(report, lang === "ur" ? "اسکین شدہ کوٹ" : "Scanned Quote"));
    toast.success(s.addedToast);
  }

  const riskBadgeClass =
    report.riskLevel === "high"
      ? "bg-destructive text-destructive-foreground"
      : report.riskLevel === "medium"
        ? "bg-accent text-accent-foreground"
        : "bg-success text-success-foreground";

  const riskBadgeLabel =
    report.riskLevel === "high"
      ? lang === "ur"
        ? "زیادہ خطرہ"
        : "HIGH RISK"
      : report.riskLevel === "medium"
        ? lang === "ur"
          ? "درمیانہ خطرہ"
          : "MEDIUM RISK"
        : lang === "ur"
          ? "کم خطرہ"
          : "LOW RISK";

  return (
    <Card className="overflow-hidden border-primary/20 shadow-soft-lg">
      <div className="ta-strip h-1.5 w-full" />
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
            <ScanSearch className="h-3.5 w-3.5" />
            {s.eyebrow}
          </span>
          <Badge variant="outline" className="text-[11px]">
            {s.engineBadge}
          </Badge>
        </div>
        <CardTitle className={`display-heading mt-1 ${compact ? "text-2xl" : "text-2xl sm:text-3xl"}`}>
          {s.title}
        </CardTitle>
        {!compact && <p className="text-sm text-muted-foreground">{s.subtitle}</p>}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Sample triggers */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">{s.tryLabel}</span>
          {FORENSIC_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => setText(sample.text)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                text === sample.text
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-secondary/50 hover:bg-secondary"
              }`}
            >
              {sample.label[lang]}
            </button>
          ))}
        </div>

        {/* Input box */}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={s.placeholder}
          rows={compact ? 3 : 4}
          maxLength={1500}
          className="flex w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-relaxed ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        {/* Shadow Bill vs Advertised Price */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-muted/40 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {s.headlineLabel}
            </p>
            <p className="price mt-1 text-2xl font-extrabold">
              {report.headlinePrice ? formatPKR(report.headlinePrice) : s.notFound}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {s.advanceLabel}:{" "}
              <span className="price font-semibold text-foreground">
                {report.advancePct !== null ? `${report.advancePct}%` : "—"}
              </span>
            </p>
          </div>

          <div className="rounded-xl border-2 border-primary/30 bg-card p-3 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {s.shadowLabel}
              </p>
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${riskBadgeClass}`}>
                {riskBadgeLabel}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <p className="price text-2xl font-extrabold sm:text-3xl">
                {report.headlinePrice ? formatPKR(report.shadowBillTotal) : "—"}
              </p>
              {report.headlinePrice && report.hiddenTotal > 0 && (
                <span className="price text-sm font-bold text-destructive">
                  +{formatPKR(report.hiddenTotal)} (+{report.trapGapPct}% {s.hiddenExtra})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Highlighted original text */}
        {text.trim().length > 0 && (
          <div className="rounded-xl border bg-secondary/30 p-3.5">
            <p className="mb-2 text-xs font-semibold">{s.trapsTitle}</p>
            <HighlightedMessage text={report.originalText} spans={report.trapSpans} />
            {report.trapSpans.length === 0 ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {s.noTraps}
              </p>
            ) : (
              <ul className="mt-3 space-y-1.5 border-t pt-2.5 text-xs">
                {report.trapSpans.map((span, i) => (
                  <li key={`${span.ruleId}-${i}`} className="flex items-start gap-2">
                    <AlertTriangle
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        span.severity === "high" ? "text-destructive" : "text-accent-foreground"
                      }`}
                    />
                    <span>
                      <strong className="font-semibold">“{span.text}”</strong> —{" "}
                      {span.reason[lang]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Excluded / Unmentioned Shadow Bill Breakdown */}
        {!compact && (
          <div className="rounded-xl border p-3.5">
            <p className="text-xs font-semibold">{s.addonsTitle}</p>
            {report.hiddenAddons.length === 0 ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {s.allCovered}
              </p>
            ) : (
              <ul className="mt-2 divide-y text-xs">
                {report.hiddenAddons.map((addon) => (
                  <li key={addon.key} className="flex items-center justify-between gap-3 py-2">
                    <div>
                      <p className="font-semibold">{addon.label[lang]}</p>
                      <p className="text-muted-foreground">{addon.reason[lang]}</p>
                    </div>
                    <span className="price shrink-0 font-bold text-destructive">
                      +{formatPKR(addon.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Counter-offer reply (full view) */}
        {!compact && (
          <div className="space-y-2 rounded-xl border bg-muted/30 p-3.5">
            <p className="text-xs font-semibold">{s.counterTitle}</p>
            <Tabs defaultValue={lang === "ur" ? "ur" : "roman"}>
              <TabsList className="grid w-full grid-cols-3 sm:w-72">
                <TabsTrigger value="en" className="text-xs">English</TabsTrigger>
                <TabsTrigger value="roman" className="text-xs">Roman Urdu</TabsTrigger>
                <TabsTrigger value="ur" className="text-xs">اردو</TabsTrigger>
              </TabsList>
              {(["en", "roman", "ur"] as const).map((k) => (
                <TabsContent key={k} value={k} className="space-y-2 pt-2">
                  <p
                    dir={k === "ur" ? "rtl" : "ltr"}
                    className="rounded-lg border bg-card p-3 text-xs leading-relaxed"
                  >
                    {report.counterOffer[k]}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => copyReply(k, report.counterOffer[k])}
                    >
                      {copiedKey === k ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedKey === k ? s.copied : s.copyReply}
                    </Button>
                    <Button asChild size="sm">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(report.counterOffer[k])}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        {s.sendWa}
                      </a>
                    </Button>
                    {onAddQuote && (
                      <Button type="button" size="sm" variant="secondary" onClick={handleAdd}>
                        <Plus className="h-3.5 w-3.5" />
                        {s.addToCompare}
                      </Button>
                    )}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        )}

        {compact && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="text-[11px] text-muted-foreground">{s.disclaimer}</p>
            <Button asChild size="sm">
              <Link href="/quote-coach">
                {lang === "ur" ? "مکمل اسکینر اور جوابی اسکرپٹ" : "Full scanner & counter-offer"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        )}

        {!compact && <p className="text-[11px] text-muted-foreground">{s.disclaimer}</p>}
      </CardContent>
    </Card>
  );
}
