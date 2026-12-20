"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  Calculator,
  CalendarClock,
  CheckCircle2,
  FileSearch,
  MapPin,
  Search,
} from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { cn, formatPKR } from "@/lib/utils";

interface JourneySnapshot {
  shortlistCount: number;
  homesCount: number;
  estimateRange: string | null;
  quotesCount: number;
  inventoryQty: number;
  runSheetDone: number;
}

const EMPTY_SNAPSHOT: JourneySnapshot = {
  shortlistCount: 0,
  homesCount: 0,
  estimateRange: null,
  quotesCount: 0,
  inventoryQty: 0,
  runSheetDone: 0,
};

function readSnapshot(): JourneySnapshot {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  const next: JourneySnapshot = { ...EMPTY_SNAPSHOT };

  try {
    const huntRaw = window.localStorage.getItem("shiftsaathi:home-hunt:v1");
    if (huntRaw) {
      const parsed = JSON.parse(huntRaw) as { shortlist?: unknown[] };
      if (Array.isArray(parsed.shortlist)) next.shortlistCount = parsed.shortlist.length;
    }
  } catch {
    // ignore storage errors
  }

  try {
    const tcRaw = window.localStorage.getItem("shiftsaathi:true-cost:v1");
    if (tcRaw) {
      const parsed = JSON.parse(tcRaw) as unknown[];
      if (Array.isArray(parsed)) next.homesCount = parsed.length;
    }
  } catch {
    // ignore storage errors
  }

  try {
    const estRaw = window.localStorage.getItem("shiftsaathi:last-estimate");
    if (estRaw) {
      const parsed = JSON.parse(estRaw) as { low?: number; high?: number };
      if (typeof parsed.low === "number" && typeof parsed.high === "number" && parsed.high > 0) {
        next.estimateRange = `${formatPKR(parsed.low)}–${formatPKR(parsed.high)}`;
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const qcRaw = window.localStorage.getItem("shiftsaathi:quote-coach:v1");
    if (qcRaw) {
      const parsed = JSON.parse(qcRaw) as unknown[];
      if (Array.isArray(parsed)) next.quotesCount = parsed.length;
    }
  } catch {
    // ignore storage errors
  }

  try {
    const invRaw = window.localStorage.getItem("shiftsaathi:inventory:v1");
    if (invRaw) {
      const parsed = JSON.parse(invRaw) as { quantity?: number; qty?: number }[];
      if (Array.isArray(parsed)) {
        next.inventoryQty = parsed.reduce((sum, item) => {
          const val = Number(item?.quantity ?? item?.qty);
          return sum + (val > 0 ? val : 0);
        }, 0);
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const rsRaw = window.localStorage.getItem("shiftsaathi:run-sheet:v1");
    if (rsRaw) {
      const parsed = JSON.parse(rsRaw) as { done?: Record<string, boolean> };
      if (parsed.done && typeof parsed.done === "object") {
        next.runSheetDone = Object.values(parsed.done).filter(Boolean).length;
      }
    }
  } catch {
    // ignore storage errors
  }

  return next;
}

export function MoveJourneyStrip({ className }: { className?: string }) {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const isUr = lang === "ur";
  const [snap, setSnap] = React.useState<JourneySnapshot>(EMPTY_SNAPSHOT);

  React.useEffect(() => {
    setSnap(readSnapshot());
  }, [pathname]);

  const stages = [
    {
      href: "/home-hunt",
      icon: Search,
      label: isUr ? "گھر کی تلاش" : "Home Hunt",
      meta:
        snap.shortlistCount > 0
          ? isUr
            ? `${snap.shortlistCount} شارٹ لسٹ`
            : `${snap.shortlistCount} shortlisted`
          : isUr
            ? "شروع کریں"
            : "Start",
      active: snap.shortlistCount > 0,
    },
    {
      href: "/true-cost",
      icon: Calculator,
      label: isUr ? "اصل لاگت" : "True Cost",
      meta:
        snap.homesCount > 0
          ? isUr
            ? `${snap.homesCount} گھر`
            : `${snap.homesCount} compared`
          : isUr
            ? "موازنہ"
            : "Compare",
      active: snap.homesCount > 0,
    },
    {
      href: "/estimate",
      icon: MapPin,
      label: isUr ? "اندازہ" : "Estimate",
      meta: snap.estimateRange
        ? snap.estimateRange
        : isUr
          ? "لاگت معلوم کریں"
          : "Get range",
      active: Boolean(snap.estimateRange),
    },
    {
      href: "/quote-coach",
      icon: FileSearch,
      label: isUr ? "کوٹ اسکینر" : "Quote Scan",
      meta:
        snap.quotesCount > 0
          ? isUr
            ? `${snap.quotesCount} کوٹس`
            : `${snap.quotesCount} saved`
          : isUr
            ? "چیک کریں"
            : "Audit quotes",
      active: snap.quotesCount > 0,
    },
    {
      href: "/inventory",
      icon: Boxes,
      label: isUr ? "انوینٹری" : "Inventory",
      meta:
        snap.inventoryQty > 0
          ? isUr
            ? `${snap.inventoryQty} اشیاء`
            : `${snap.inventoryQty} items`
          : isUr
            ? "فہرست"
            : "List items",
      active: snap.inventoryQty > 0,
    },
    {
      href: "/run-sheet",
      icon: CalendarClock,
      label: isUr ? "رن شیٹ" : "Run Sheet",
      meta:
        snap.runSheetDone > 0
          ? isUr
            ? `${snap.runSheetDone} مکمل`
            : `${snap.runSheetDone} ticked`
          : isUr
            ? "شیڈول"
            : "Move day",
      active: snap.runSheetDone > 0,
    },
  ];

  const savedSteps = stages.filter((s) => s.active).length;

  return (
    <nav
      aria-label={isUr ? "منتقلی کا سفر" : "Your move journey"}
      className={cn(
        "no-print rounded-2xl border border-border bg-card p-3.5 shadow-soft",
        className
      )}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-semibold text-muted-foreground">
          {isUr ? "آپ کے پورے گھر کا سفر · اس براؤزر میں محفوظ" : "Your move journey · saved on this device"}
        </span>
        <span className="price text-xs font-bold text-foreground">
          {savedSteps}/{stages.length} {isUr ? "مراحل" : "started"}
        </span>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0">
        {stages.map((stage, i) => {
          const isCurrent = pathname === stage.href;
          return (
            <Link
              key={stage.href}
              href={stage.href}
              className={cn(
                "group flex min-w-[144px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-colors lg:min-w-0",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground shadow-soft"
                  : stage.active
                    ? "border-success/30 bg-success/5 hover:border-success/60 hover:bg-secondary/60"
                    : "border-border bg-background hover:border-foreground/25 hover:bg-secondary/60"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                  isCurrent
                    ? "bg-accent text-accent-foreground"
                    : stage.active
                      ? "bg-success/15 text-success"
                      : "bg-secondary text-muted-foreground"
                )}
              >
                {stage.active && !isCurrent ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <stage.icon className="h-3.5 w-3.5" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold leading-tight">
                  {i + 1}. {stage.label}
                </span>
                <span
                  className={cn(
                    "price block truncate text-[11px] leading-tight",
                    isCurrent ? "text-primary-foreground/80" : "text-muted-foreground"
                  )}
                >
                  {stage.meta}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
