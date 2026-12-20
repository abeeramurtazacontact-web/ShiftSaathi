"use client";

import * as React from "react";
import { Check, Copy, Plus, RotateCcw, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useLanguage } from "@/components/language-provider";
import {
  COMMUTE_MODES,
  DEFAULT_HOMES,
  ILLUSTRATIVE_COMMUTE_RATE_PKR_PER_KM,
  TRUE_COST_STRINGS,
  compareHomes,
  type CommuteMode,
  type HomeOption,
} from "@/lib/true-cost";
import { formatPKR } from "@/lib/utils";

const STORAGE_KEY = "shiftsaathi:true-cost:v1";

function encodeHomes(homes: HomeOption[]): string {
  try {
    return encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(homes)))));
  } catch {
    return "";
  }
}

function decodeHomes(hash: string): HomeOption[] | null {
  try {
    const match = hash.match(/homes=([^&]+)/);
    if (!match) return null;
    const raw = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(match[1])))));
    if (!Array.isArray(raw) || raw.length === 0) return null;
    return raw.slice(0, 3).map((item, idx) => ({
      id: typeof item?.id === "string" ? item.id : `home-${idx + 1}`,
      label: typeof item?.label === "string" ? item.label.slice(0, 40) : `Home ${idx + 1}`,
      rent: Number(item?.rent) || 0,
      securityDeposit: Number(item?.securityDeposit) || 0,
      advanceMonths: Number(item?.advanceMonths) || 0,
      maintenance: Number(item?.maintenance) || 0,
      utilities: Number(item?.utilities) || 0,
      backupPower: Number(item?.backupPower) || 0,
      commuteKmOneWay: Number(item?.commuteKmOneWay) || 0,
      commuteDaysPerMonth: Number(item?.commuteDaysPerMonth) || 22,
      commuteMode: COMMUTE_MODES.some((m) => m.id === item?.commuteMode)
        ? (item.commuteMode as CommuteMode)
        : "car",
      moveCost: Number(item?.moveCost) || 0,
    }));
  } catch {
    return null;
  }
}

export function TrueCostTool() {
  const { lang } = useLanguage();
  const s = TRUE_COST_STRINGS[lang];
  const [homes, setHomes] = React.useState<HomeOption[]>(DEFAULT_HOMES);
  const [hydrated, setHydrated] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    const fromHash = decodeHomes(window.location.hash);
    if (fromHash) {
      setHomes(fromHash);
      setHydrated(true);
      return;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as HomeOption[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHomes(parsed.slice(0, 3));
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
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(homes));
    } catch {
      // Ignore storage errors
    }
  }, [homes, hydrated]);

  const comparison = React.useMemo(() => compareHomes(homes), [homes]);

  function updateHome<K extends keyof HomeOption>(id: string, key: K, value: HomeOption[K]) {
    setHomes((prev) => prev.map((h) => (h.id === id ? { ...h, [key]: value } : h)));
  }

  function addHome() {
    if (homes.length >= 3) return;
    const nextLetter = String.fromCharCode(65 + homes.length);
    setHomes((prev) => [
      ...prev,
      {
        ...DEFAULT_HOMES[0],
        id: `home-${Date.now()}`,
        label: lang === "ur" ? `گھر ${nextLetter}` : `Home ${nextLetter}`,
        rent: 50000,
        commuteKmOneWay: 10,
      },
    ]);
  }

  function removeHome(id: string) {
    if (homes.length <= 1) return;
    setHomes((prev) => prev.filter((h) => h.id !== id));
  }

  async function copyShareLink() {
    const encoded = encodeHomes(homes);
    const url = `${window.location.origin}/true-cost#homes=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(s.linkCopied);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(s.shareLink);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-xs text-foreground">
        <p>{s.illustrative}</p>
        <div className="flex flex-wrap gap-2">
          {homes.length < 3 && (
            <Button type="button" size="sm" variant="outline" onClick={addHome}>
              <Plus className="h-4 w-4" />
              {s.addHome}
            </Button>
          )}
          <Button type="button" size="sm" variant="outline" onClick={copyShareLink}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {s.shareLink}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setHomes(DEFAULT_HOMES)}
          >
            <RotateCcw className="h-4 w-4" />
            {s.resetDefaults}
          </Button>
        </div>
      </div>

      {/* Winner Summary */}
      <Card className="overflow-hidden shadow-soft-lg">
        <div className="ta-strip ta-strip-thin w-full" />
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="display-heading flex items-center gap-2 text-2xl">
              <Trophy className="h-5 w-5 text-accent-foreground" />
              {s.summaryTitle}
            </CardTitle>
            <Badge variant="accent">
              {s.winnerBadge}: {comparison.winner.home.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-base leading-relaxed">{comparison.explanation[lang]}</p>
          <div className="rounded-xl bg-muted/60 p-3 text-sm">
            <p className="font-semibold">{s.whatChangesTitle}</p>
            <p className="mt-1 text-muted-foreground">{comparison.flipNote[lang]}</p>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Cards */}
      <div
        className={`grid gap-5 ${
          homes.length === 1
            ? "lg:grid-cols-1"
            : homes.length === 2
              ? "lg:grid-cols-2"
              : "lg:grid-cols-3"
        }`}
      >
        {comparison.results.map((result) => {
          const isWinner = result.home.id === comparison.winner.home.id && homes.length > 1;
          return (
            <Card
              key={result.home.id}
              className={`flex flex-col shadow-soft ${
                isWinner ? "border-success/60 ring-1 ring-success/40" : ""
              }`}
            >
              <CardHeader className="space-y-3 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Input
                    value={result.home.label}
                    onChange={(e) => updateHome(result.home.id, "label", e.target.value)}
                    aria-label={s.homeLabel}
                    className="h-9 font-semibold"
                  />
                  {homes.length > 1 && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => removeHome(result.home.id)}
                      aria-label={s.removeHome}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>

                {isWinner && (
                  <Badge className="w-fit bg-success text-success-foreground hover:bg-success">
                    {s.winnerBadge}
                  </Badge>
                )}

                <div className="rounded-xl bg-muted/50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {s.realMonthly}
                  </p>
                  <p className="price mt-1 text-2xl font-extrabold sm:text-3xl">
                    {formatPKR(result.realMonthlyCost)}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 border-t pt-2 text-xs">
                    <div>
                      <span className="block text-muted-foreground">{s.upfrontCash}</span>
                      <span className="price font-semibold">{formatPKR(result.upfrontCash)}</span>
                    </div>
                    <div>
                      <span className="block text-muted-foreground">{s.twelveMonth}</span>
                      <span className="price font-semibold">
                        {formatPKR(result.twelveMonthTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3 pt-0">
                <div className="grid grid-cols-2 gap-3">
                  <NumberField
                    label={s.rent}
                    value={result.home.rent}
                    onChange={(v) => updateHome(result.home.id, "rent", v)}
                  />
                  <NumberField
                    label={s.maintenance}
                    value={result.home.maintenance}
                    onChange={(v) => updateHome(result.home.id, "maintenance", v)}
                  />
                  <NumberField
                    label={s.deposit}
                    value={result.home.securityDeposit}
                    onChange={(v) => updateHome(result.home.id, "securityDeposit", v)}
                  />
                  <NumberField
                    label={s.advanceMonths}
                    value={result.home.advanceMonths}
                    max={24}
                    onChange={(v) => updateHome(result.home.id, "advanceMonths", v)}
                  />
                  <NumberField
                    label={s.utilities}
                    value={result.home.utilities}
                    onChange={(v) => updateHome(result.home.id, "utilities", v)}
                  />
                  <NumberField
                    label={s.backupPower}
                    value={result.home.backupPower}
                    onChange={(v) => updateHome(result.home.id, "backupPower", v)}
                  />
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-3">
                  <NumberField
                    label={s.commuteKm}
                    value={result.home.commuteKmOneWay}
                    onChange={(v) => updateHome(result.home.id, "commuteKmOneWay", v)}
                  />
                  <NumberField
                    label={s.commuteDays}
                    value={result.home.commuteDaysPerMonth}
                    max={31}
                    onChange={(v) => updateHome(result.home.id, "commuteDaysPerMonth", v)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">{s.commuteMode}</Label>
                  <Select
                    value={result.home.commuteMode}
                    onValueChange={(v) =>
                      updateHome(result.home.id, "commuteMode", v as CommuteMode)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COMMUTE_MODES.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.label[lang]} (Rs {ILLUSTRATIVE_COMMUTE_RATE_PKR_PER_KM[m.id]}/km)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-secondary/50 px-3 py-2 text-xs">
                  <span className="text-muted-foreground">{s.estMonthlyCommute}</span>
                  <span className="price font-semibold">
                    {formatPKR(result.monthlyCommute)}
                  </span>
                </div>

                <NumberField
                  label={s.moveCost}
                  value={result.home.moveCost}
                  onChange={(v) => updateHome(result.home.id, "moveCost", v)}
                />
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="space-y-1 text-center text-xs text-muted-foreground">
        <p>{s.twelveMonthHint}</p>
        <p>
          {s.storageNote} · {s.legalNote}
        </p>
      </div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="block text-xs leading-tight">{label}</Label>
      <Input
        type="number"
        min={0}
        max={max}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="price h-9 text-sm"
      />
    </div>
  );
}
