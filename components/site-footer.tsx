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
        <div className="flex items-center gap-4">
          <Link href="/estimate" className="hover:text-foreground">
            {t("nav.estimate")}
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
