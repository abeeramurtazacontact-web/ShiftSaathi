"use client";

import Link from "next/link";
import { Truck } from "lucide-react";

import { useLanguage } from "@/components/language-provider";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t bg-secondary/40">
      <div className="ta-strip ta-strip-thin w-full" />
      <div className="container flex flex-col items-center justify-between gap-5 py-9 text-sm text-muted-foreground md:flex-row">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Truck className="h-4 w-4" />
          </span>
          <span className="display-heading text-lg text-foreground">ShiftSaathi</span>
        </div>
        <p className="max-w-md text-center md:text-left">{t("footer.note")}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:justify-end">
          <Link href="/estimate" className="hover:text-foreground">
            {t("nav.estimate")}
          </Link>
          <Link href="/true-cost" className="hover:text-foreground">
            {t("nav.trueCost")}
          </Link>
          <Link href="/quote-coach" className="hover:text-foreground">
            {t("nav.quoteCoach")}
          </Link>
          <Link href="/inventory" className="hover:text-foreground">
            {t("nav.inventory")}
          </Link>
          <Link href="/roommates" className="hover:text-foreground">
            {t("nav.roommates")}
          </Link>
          <Link href="/home-hunt" className="hover:text-foreground">
            {t("nav.homeHunt")}
          </Link>
          <Link href="/run-sheet" className="hover:text-foreground">
            {t("nav.runSheet")}
          </Link>
          <Link href="/dashboard" className="hover:text-foreground">
            {t("nav.dashboard")}
          </Link>
          <Link href="/login" className="hover:text-foreground">
            {t("nav.login")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
