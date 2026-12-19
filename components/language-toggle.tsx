"use client";

import { Languages } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";

export function LanguageToggle() {
  const { lang, toggle, t } = useLanguage();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={toggle}
      aria-label={t("nav.langSwitchAria")}
      title={t("nav.langSwitchAria")}
      className="gap-1.5"
    >
      <Languages className="h-4 w-4" />
      <span className="font-semibold">{t("nav.langSwitch")}</span>
      <span className="sr-only">{lang}</span>
    </Button>
  );
}
