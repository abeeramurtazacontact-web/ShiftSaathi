"use client";

import Link from "next/link";
import { Truck } from "lucide-react";

import { useLanguage } from "@/components/language-provider";

export function SiteFooter() {
  const { t, lang } = useLanguage();
  const isUr = lang === "ur";

  return (
    <footer className="no-print border-t border-border bg-card">
      <div className="brand-bar ta-strip-thin w-full" />
      <div className="container grid gap-8 py-12 text-sm text-muted-foreground md:grid-cols-[1.2fr_2fr]">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Truck className="h-4 w-4" />
            </span>
            <span className="display-heading text-lg text-foreground">
              Shift<span className="text-success">Saathi</span>
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed">{t("footer.note")}</p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">
          <Link href="/estimate" className="font-medium transition-colors hover:text-foreground">
            {t("nav.estimate")}
          </Link>
          <Link href="/cost" className="font-medium transition-colors hover:text-foreground">
            {isUr ? "روٹس" : "Routes"}
          </Link>
          <Link href="/share-quote" className="font-medium transition-colors hover:text-foreground">
            {isUr ? "اپنی قیمت شیئر کریں" : "Share what you paid"}
          </Link>
          <Link href="/true-cost" className="font-medium transition-colors hover:text-foreground">
            {t("nav.trueCost")}
          </Link>
          <Link href="/quote-coach" className="font-medium transition-colors hover:text-foreground">
            {t("nav.quoteCoach")}
          </Link>
          <Link href="/inventory" className="font-medium transition-colors hover:text-foreground">
            {t("nav.inventory")}
          </Link>
          <Link href="/roommates" className="font-medium transition-colors hover:text-foreground">
            {t("nav.roommates")}
          </Link>
          <Link href="/home-hunt" className="font-medium transition-colors hover:text-foreground">
            {t("nav.homeHunt")}
          </Link>
          <Link href="/run-sheet" className="font-medium transition-colors hover:text-foreground">
            {t("nav.runSheet")}
          </Link>
          <Link href="/for-movers" className="font-medium transition-colors hover:text-foreground">
            {isUr ? "موورز کے لیے" : "For movers"}
          </Link>
          <Link href="/privacy" className="font-medium transition-colors hover:text-foreground">
            {isUr ? "پرائیویسی" : "Privacy"}
          </Link>
          <Link href="/terms" className="font-medium transition-colors hover:text-foreground">
            {isUr ? "شرائط" : "Terms"}
          </Link>
        </div>
      </div>
    </footer>
  );
}
