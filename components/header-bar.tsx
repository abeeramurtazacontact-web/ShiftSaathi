"use client";

import Link from "next/link";
import { ChevronDown, Truck } from "lucide-react";

import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/components/language-provider";

const TOOL_LINKS = [
  { href: "/true-cost", key: "nav.trueCost" as const },
  { href: "/quote-coach", key: "nav.quoteCoach" as const },
  { href: "/inventory", key: "nav.inventory" as const },
  { href: "/roommates", key: "nav.roommates" as const },
  { href: "/home-hunt", key: "nav.homeHunt" as const },
  { href: "/run-sheet", key: "nav.runSheet" as const },
];

export function HeaderBar() {
  const { t, lang } = useLanguage();
  const isUr = lang === "ur";

  return (
    <header className="no-print sticky top-0 z-40 w-full border-b border-border bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap font-semibold sm:gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-soft">
            <Truck className="h-5 w-5" />
          </span>
          <span className="display-heading text-lg text-foreground sm:text-xl">
            Shift<span className="text-success">Saathi</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-semibold text-muted-foreground md:flex">
          <Link
            href="/estimate"
            className="whitespace-nowrap rounded-lg px-3 py-2 transition-colors hover:bg-secondary hover:text-foreground"
          >
            {t("nav.estimate")}
          </Link>
          <Link
            href="/cost"
            className="whitespace-nowrap rounded-lg px-3 py-2 transition-colors hover:bg-secondary hover:text-foreground"
          >
            {isUr ? "روٹس" : "Routes"}
          </Link>
          <Link
            href="/share-quote"
            className="whitespace-nowrap rounded-lg px-3 py-2 transition-colors hover:bg-secondary hover:text-foreground"
          >
            {isUr ? "کوٹ شیئر کریں" : "Share quote"}
          </Link>
          <Link
            href="/for-movers"
            className="whitespace-nowrap rounded-lg px-3 py-2 transition-colors hover:bg-secondary hover:text-foreground"
          >
            {isUr ? "موورز کے لیے" : "For movers"}
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 transition-colors hover:bg-secondary hover:text-foreground focus:outline-none">
              {isUr ? "مزید ٹولز" : "More tools"}
              <ChevronDown className="h-3.5 w-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              {TOOL_LINKS.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href} className="cursor-pointer font-medium">
                    {t(item.key)}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="px-2.5 md:hidden">
                {isUr ? "مینیو" : "Tools"}
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem asChild>
                <Link href="/estimate" className="cursor-pointer font-semibold">
                  {t("nav.estimate")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/cost" className="cursor-pointer font-medium">
                  {isUr ? "روٹس" : "Routes"}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/share-quote" className="cursor-pointer font-medium">
                  {isUr ? "کوٹ شیئر کریں" : "Share quote"}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/for-movers" className="cursor-pointer font-medium">
                  {isUr ? "موورز کے لیے" : "For movers"}
                </Link>
              </DropdownMenuItem>
              {TOOL_LINKS.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href} className="cursor-pointer font-medium">
                    {t(item.key)}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <LanguageToggle />
          <ThemeToggle />
          <Button
            asChild
            variant="accent"
            size="sm"
            className="hidden sm:inline-flex"
          >
            <Link href="/estimate">{t("nav.estimateCta")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
