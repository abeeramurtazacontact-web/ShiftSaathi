import type { Metadata } from "next";
import { cookies } from "next/headers";

import { MoveJourneyStrip } from "@/components/move-journey-strip";
import { QuoteCoachTool } from "@/components/quote-coach-tool";
import { QUOTE_COACH_STRINGS } from "@/lib/quote-coach";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Mover Quote Coach — ShiftSaathi",
  description:
    "Compare up to 3 mover quotes, detect hidden charges, and get call scripts in English, Urdu, and Roman Urdu.",
};

export default function QuoteCoachPage() {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";
  const s = QUOTE_COACH_STRINGS[lang];

  return (
    <div className="container max-w-6xl py-10 md:py-14">
      <div className="mb-8 text-center">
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
      <QuoteCoachTool />
    </div>
  );
}
