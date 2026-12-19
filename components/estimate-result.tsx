"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Minus,
  Save,
  Share2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { PlanMarkdown } from "@/components/plan-markdown";
import { saveMoveAction } from "@/app/actions/moves";
import { buildShareText, downloadEstimatePdf, openWhatsAppShare, type ReportMeta } from "@/lib/report";
import { formatDate, formatPKR } from "@/lib/utils";
import type { MoveItem, MoveType } from "@/types";

const impactIcon = {
  increase: <ArrowUp className="h-3.5 w-3.5 text-destructive" />,
  decrease: <ArrowDown className="h-3.5 w-3.5 text-primary" />,
  neutral: <Minus className="h-3.5 w-3.5 text-muted-foreground" />,
};

export function EstimateResult({
  meta,
  items,
  isSignedIn,
  savedId: initialSavedId,
}: {
  meta: ReportMeta;
  items: MoveItem[];
  isSignedIn: boolean;
  savedId?: string;
}) {
  const router = useRouter();
  const [savedId, setSavedId] = React.useState<string | undefined>(initialSavedId);
  const [saving, setSaving] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const { estimate } = meta;

  async function handleSave() {
    if (!isSignedIn) {
      toast.info("Sign in to save this estimate to your dashboard.");
      router.push(`/login?next=/estimate`);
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
      toast.success(savedId ? "Estimate updated" : "Estimate saved to your dashboard");
      router.refresh();
    } else {
      toast.error(res.error ?? "Could not save the estimate");
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildShareText(meta));
      setCopied(true);
      toast.success("Estimate copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy");
    }
  }

  return (
    <Card className="overflow-hidden shadow-soft-lg">
      <CardHeader className="border-b bg-muted/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{meta.fromCity}</span>
            <span aria-hidden>→</span>
            <span className="font-medium text-foreground">{meta.toCity}</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={estimate.source === "ai" ? "accent" : "secondary"} className="gap-1">
              <Sparkles className="h-3 w-3" />
              {estimate.source === "ai" ? "AI estimate" : "Smart estimate"}
            </Badge>
            {savedId && (
              <Badge variant="outline" className="gap-1">
                <Check className="h-3 w-3" /> Saved
              </Badge>
            )}
          </div>
        </div>

        <CardDescription>
          {meta.moveType} · ~{Math.round(meta.distanceKm)} km ·{" "}
          {formatDate(meta.moveDate)}
        </CardDescription>

        <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
          <div>
            <CardTitle className="text-4xl font-extrabold tracking-tight">
              {formatPKR(estimate.total)}
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Typical range{" "}
              <span className="font-medium text-foreground">
                {formatPKR(estimate.low)} – {formatPKR(estimate.high)}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4 text-primary" />
            {estimate.breakdown.length} cost categories
          </div>
        </div>

        {estimate.summary && (
          <p className="pt-3 text-sm text-muted-foreground">{estimate.summary}</p>
        )}
      </CardHeader>

      <CardContent className="p-6">
        <Tabs defaultValue="breakdown" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
            <TabsTrigger value="factors">Factors</TabsTrigger>
            <TabsTrigger value="plan">Moving Plan</TabsTrigger>
          </TabsList>

          <TabsContent value="breakdown" className="pt-4">
            <div className="space-y-1">
              {estimate.breakdown.map((line) => (
                <div
                  key={line.key}
                  className="flex items-start justify-between gap-4 rounded-lg px-2 py-2.5 odd:bg-muted/40"
                >
                  <div>
                    <p className="text-sm font-medium">{line.label}</p>
                    {line.description && (
                      <p className="text-xs text-muted-foreground">
                        {line.description}
                      </p>
                    )}
                  </div>
                  <span className="whitespace-nowrap text-sm font-semibold">
                    {line.amount > 0 ? formatPKR(line.amount) : "—"}
                  </span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between px-2">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-bold text-primary">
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
        </Tabs>

        <Separator className="my-6" />

        <div className="flex flex-wrap gap-2">
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4" />
            {saving
              ? "Saving…"
              : savedId
                ? "Update saved estimate"
                : "Save to dashboard"}
          </Button>
          <Button variant="outline" onClick={() => openWhatsAppShare(meta)}>
            <Share2 className="h-4 w-4" />
            Share on WhatsApp
          </Button>
          <Button variant="outline" onClick={() => downloadEstimatePdf(meta)}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="ghost" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
