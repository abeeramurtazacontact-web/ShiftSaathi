"use client";

import Link from "next/link";
import { Truck } from "lucide-react";

import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserNav } from "@/components/user-nav";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";

export function HeaderBar({ email }: { email: string | null }) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
            <Truck className="h-5 w-5" />
          </span>
          <span className="display-heading text-xl">
            Shift<span className="text-accent-foreground">Saathi</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex">
          <Link href="/#features" className="transition-colors hover:text-foreground">
            {t("nav.features")}
          </Link>
          <Link href="/#how" className="transition-colors hover:text-foreground">
            {t("nav.how")}
          </Link>
          <Link href="/estimate" className="transition-colors hover:text-foreground">
            {t("nav.estimate")}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          {email ? (
            <UserNav email={email} />
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link href="/login">{t("nav.login")}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/estimate">{t("nav.estimateCta")}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
