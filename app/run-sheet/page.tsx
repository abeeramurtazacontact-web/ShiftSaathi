import type { Metadata } from "next";
import { cookies } from "next/headers";

import { Badge } from "@/components/ui/badge";
import { MoveJourneyStrip } from "@/components/move-journey-strip";
import { RunSheetTool } from "@/components/run-sheet-tool";
import { RUN_SHEET_STRINGS } from "@/lib/run-sheet";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Move Day Run Sheet — ShiftSaathi",
  description:
    "Hour-by-hour moving day timeline with countdown, checkboxes, WhatsApp share, and 1-page printing.",
};

export default function RunSheetPage() {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";
  const s = RUN_SHEET_STRINGS[lang];

  return (
    <div className="container max-w-4xl py-10 md:py-14">
      <div className="no-print mb-8 text-center">
        <Badge variant="accent" className="mb-4">
          {s.badge}
        </Badge>
        <h1 className="display-heading text-4xl sm:text-5xl">{s.title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          {s.subtitle}
        </p>
      </div>
      <MoveJourneyStrip className="mb-8" />
      <RunSheetTool />
    </div>
  );
}
