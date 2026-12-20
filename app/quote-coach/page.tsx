import type { Metadata } from "next";
import { cookies } from "next/headers";

import { Badge } from "@/components/ui/badge";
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
        <Badge variant="accent" className="mb-4">
          {s.badge}
        </Badge>
        <h1 className="display-heading text-4xl sm:text-5xl">{s.title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          {s.subtitle}
        </p>
      </div>
      <MoveJourneyStrip className="mb-8" />
      <QuoteCoachTool />
    </div>
  );
}
