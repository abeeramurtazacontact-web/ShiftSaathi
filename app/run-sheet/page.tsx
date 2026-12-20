import type { Metadata } from "next";
import { cookies } from "next/headers";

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
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-success">
          {s.badge}
        </p>
        <h1 className="display-heading text-4xl text-foreground sm:text-5xl">
          {s.title}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">
          {s.subtitle}
        </p>
      </div>
      <MoveJourneyStrip className="mb-8" />
      <RunSheetTool />
    </div>
  );
}
