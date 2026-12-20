"use client";

import * as React from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/components/language-provider";
import { QuoteForensicPanel } from "@/components/quote-forensic-panel";
import {
  DEFAULT_QUOTES,
  INCLUDED_KEYS,
  QUOTE_COACH_STRINGS,
  analyzeMoverQuote,
  type EstimateRange,
  type IncludedItemKey,
  type MoverQuote,
  type QuoteFormat,
} from "@/lib/quote-coach";
import { formatPKR } from "@/lib/utils";

const STORAGE_KEY = "shiftsaathi:quote-coach:v1";
const LAST_ESTIMATE_KEY = "shiftsaathi:last-estimate";

export function QuoteCoachTool() {
  const { lang } = useLanguage();
  const s = QUOTE_COACH_STRINGS[lang];
  const [quotes, setQuotes] = React.useState<MoverQuote[]>(DEFAULT_QUOTES);
  const [rangeLow, setRangeLow] = React.useState<number>(0);
  const [rangeHigh, setRangeHigh] = React.useState<number>(0);
  const [loadedFromEstimate, setLoadedFromEstimate] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MoverQuote[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setQuotes(parsed.slice(0, 3));
        }
      }
      const lastEst = window.localStorage.getItem(LAST_ESTIMATE_KEY);
      if (lastEst) {
        const parsedEst = JSON.parse(lastEst) as EstimateRange;
        if (parsedEst.low > 0 && parsedEst.high > 0) {
          setRangeLow(Math.round(parsedEst.low));
          setRangeHigh(Math.round(parsedEst.high));
          setLoadedFromEstimate(true);
        }
      }
      const match = window.location.hash.match(/quote=(\d+)/);
      if (match) {
        const quoted = Number(match[1]);
        if (Number.isFinite(quoted) && quoted > 0) {
          setQuotes((prev) =>
            prev.map((q, idx) => (idx === 0 ? { ...q, price: quoted } : q))
          );
        }
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes));
    } catch {
      // Ignore storage errors
    }
  }, [quotes, hydrated]);

  const estimateRange: EstimateRange | null = React.useMemo(
    () => (rangeLow > 0 && rangeHigh >= rangeLow ? { low: rangeLow, high: rangeHigh } : null),
    [rangeLow, rangeHigh]
  );

  const analyses = React.useMemo(
    () => quotes.map((q) => analyzeMoverQuote(q, estimateRange)),
    [quotes, estimateRange]
  );

  const lowestRiskId = React.useMemo(() => {
    if (analyses.length < 2) return null;
    const sorted = [...analyses].sort((a, b) => a.riskScore - b.riskScore);
    return sorted[0].riskScore < sorted[1].riskScore ? sorted[0].quote.id : null;
  }, [analyses]);

  function updateQuote<K extends keyof MoverQuote>(
    id: string,
    key: K,
    value: MoverQuote[K]
  ) {
    setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, [key]: value } : q)));
  }

  function toggleIncluded(id: string, key: IncludedItemKey) {
    setQuotes((prev) =>
      prev.map((q) =>
        q.id === id
          ? { ...q, included: { ...q.included, [key]: !q.included[key] } }
          : q
      )
    );
  }

  function addQuote() {
    if (quotes.length >= 3) return;
    const letter = String.fromCharCode(65 + quotes.length);
    setQuotes((prev) => [
      ...prev,
      {
        ...DEFAULT_QUOTES[1],
        id: `q-${Date.now()}`,
        label: lang === "ur" ? `موور ${letter}` : `Mover ${letter}`,
        price: 70000,
        notes: "",
      },
    ]);
  }

  function removeQuote(id: string) {
    if (quotes.length <= 1) return;
    setQuotes((prev) => prev.filter((q) => q.id !== id));
  }

  async function copyText(id: string, lines: string[]) {
    try {
      await navigator.clipboard.writeText(lines.map((l, i) => `${i + 1}. ${l}`).join("\n"));
      setCopiedId(id);
      toast.success(s.copied);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error(s.copyScript);
    }
  }

  function addScannedQuote(scanned: MoverQuote) {
    setQuotes((prev) => (prev.length < 3 ? [scanned, ...prev] : [scanned, prev[0], prev[1]]));
  }

  return (
    <div className="space-y-6">
      <QuoteForensicPanel onAddQuote={addScannedQuote} />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/70 px-4 py-3 text-xs text-foreground">
        <p>{s.illustrative}</p>
        {quotes.length < 3 && (
          <Button type="button" size="sm" variant="outline" onClick={addQuote}>
            <Plus className="h-4 w-4" />
            {s.addQuote}
          </Button>
        )}
      </div>

      {/* Optional Estimate Range */}
      <Card className="shadow-soft">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold">{s.rangeTitle}</p>
            {loadedFromEstimate && (
              <p className="text-xs text-success">{s.rangeLoaded}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-80">
            <div className="space-y-1">
              <Label className="text-xs">{s.rangeLow}</Label>
              <Input
                type="number"
                min={0}
                value={rangeLow}
                onChange={(e) => setRangeLow(Math.max(0, Number(e.target.value) || 0))}
                className="price h-9 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{s.rangeHigh}</Label>
              <Input
                type="number"
                min={0}
                value={rangeHigh}
                onChange={(e) => setRangeHigh(Math.max(0, Number(e.target.value) || 0))}
                className="price h-9 text-sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quote Cards */}
      <div
        className={`grid gap-5 ${
          quotes.length === 1
            ? "lg:grid-cols-1"
            : quotes.length === 2
              ? "lg:grid-cols-2"
              : "lg:grid-cols-3"
        }`}
      >
        {analyses.map((analysis) => {
          const { quote, flags, riskLevel, rangeVerdict, advanceAmount, callScript, whatsappMessage } =
            analysis;
          const isSafest = lowestRiskId === quote.id;
          const riskStyle =
            riskLevel === "high"
              ? "bg-destructive/10 text-destructive border-destructive/40"
              : riskLevel === "medium"
                ? "bg-warning/15 text-foreground border-warning/45"
                : "bg-success/15 text-success border-success/40";
          const riskLabel =
            riskLevel === "high"
              ? s.riskHigh
              : riskLevel === "medium"
                ? s.riskMedium
                : s.riskLow;

          return (
            <Card
              key={quote.id}
              className={`flex flex-col shadow-soft ${
                isSafest ? "border-success/60 ring-1 ring-success/40" : ""
              }`}
            >
              <CardHeader className="space-y-3 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Input
                    value={quote.label}
                    onChange={(e) => updateQuote(quote.id, "label", e.target.value)}
                    aria-label={s.quoteName}
                    className="h-9 font-semibold"
                  />
                  {quotes.length > 1 && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => removeQuote(quote.id)}
                      aria-label={s.removeQuote}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${riskStyle}`}
                  >
                    {riskLevel === "low" ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5" />
                    )}
                    {riskLabel}
                  </span>
                  {isSafest && <Badge className="bg-success text-success-foreground">{s.safestBadge}</Badge>}
                  {rangeVerdict !== "none" && (
                    <Badge variant="outline">
                      {rangeVerdict === "below"
                        ? s.verdictBelow
                        : rangeVerdict === "above"
                          ? s.verdictAbove
                          : s.verdictFair}
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col space-y-4 pt-0">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">{s.price}</Label>
                    <Input
                      type="number"
                      min={0}
                      value={quote.price}
                      onChange={(e) =>
                        updateQuote(quote.id, "price", Math.max(0, Number(e.target.value) || 0))
                      }
                      className="price h-9 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">{s.advancePct}</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={quote.advancePct}
                      onChange={(e) =>
                        updateQuote(
                          quote.id,
                          "advancePct",
                          Math.min(100, Math.max(0, Number(e.target.value) || 0))
                        )
                      }
                      className="price h-9 text-sm"
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  {s.advanceLabel}: <span className="price font-medium">{formatPKR(advanceAmount)}</span>
                </p>

                <div className="space-y-1">
                  <Label className="text-xs">{s.format}</Label>
                  <Select
                    value={quote.format}
                    onValueChange={(v) => updateQuote(quote.id, "format", v as QuoteFormat)}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="written">{s.written}</SelectItem>
                      <SelectItem value="verbal">{s.verbal}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <label className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium">
                  <Checkbox
                    checked={quote.hasInsurance}
                    onCheckedChange={(v) => updateQuote(quote.id, "hasInsurance", Boolean(v))}
                  />
                  {s.insurance}
                </label>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold">{s.includedTitle}</p>
                  <div className="space-y-1">
                    {INCLUDED_KEYS.map((item) => (
                      <label
                        key={item.key}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-xs hover:bg-muted/50"
                      >
                        <Checkbox
                          checked={quote.included[item.key]}
                          onCheckedChange={() => toggleIncluded(quote.id, item.key)}
                        />
                        <span>{item.label[lang]}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Hidden-cost flags */}
                <div className="space-y-2">
                  <CardTitle className="text-sm font-semibold">{s.flagsTitle}</CardTitle>
                  {flags.length === 0 ? (
                    <p className="rounded-lg bg-success/10 p-2.5 text-xs text-success">
                      {s.noFlags}
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {flags.map((flag) => (
                        <li
                          key={flag.code}
                          className={`flex items-start gap-2 rounded-lg border p-2 text-xs ${
                            flag.severity === "high"
                              ? "border-destructive/30 bg-destructive/5"
                              : "border-border bg-muted/40"
                          }`}
                        >
                          <AlertTriangle
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              flag.severity === "high"
                                ? "text-destructive"
                                : "text-warning"
                            }`}
                          />
                          <span>{lang === "ur" ? flag.message.ur : flag.message.en}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Call scripts in EN / UR / Roman Urdu */}
                <div className="mt-auto space-y-2 pt-2">
                  <p className="text-xs font-semibold">{s.scriptTitle}</p>
                  <Tabs defaultValue={lang === "ur" ? "ur" : "en"}>
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="en" className="text-xs">
                        {s.tabEn}
                      </TabsTrigger>
                      <TabsTrigger value="ur" className="text-xs">
                        {s.tabUr}
                      </TabsTrigger>
                      <TabsTrigger value="roman" className="text-xs">
                        {s.tabRoman}
                      </TabsTrigger>
                    </TabsList>
                    {(["en", "ur", "roman"] as const).map((scriptLang) => (
                      <TabsContent key={scriptLang} value={scriptLang} className="space-y-2 pt-2">
                        <ol
                          dir={scriptLang === "ur" ? "rtl" : "ltr"}
                          className="space-y-1 rounded-lg bg-muted/40 p-2.5 text-xs leading-relaxed"
                        >
                          {callScript[scriptLang].map((line, i) => (
                            <li key={i}>
                              {i + 1}. {line}
                            </li>
                          ))}
                        </ol>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="w-full"
                          onClick={() => copyText(`${quote.id}-${scriptLang}`, callScript[scriptLang])}
                        >
                          {copiedId === `${quote.id}-${scriptLang}` ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedId === `${quote.id}-${scriptLang}` ? s.copied : s.copyScript}
                        </Button>
                      </TabsContent>
                    ))}
                  </Tabs>

                  <Button asChild size="sm" className="w-full">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {s.whatsappBtn}
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
