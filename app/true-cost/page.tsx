import type { Metadata } from "next";
import { cookies } from "next/headers";

import { MoveJourneyStrip } from "@/components/move-journey-strip";
import { TrueCostTool } from "@/components/true-cost-tool";
import { TRUE_COST_STRINGS } from "@/lib/true-cost";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "True Cost of a Home — ShiftSaathi",
  description:
    "Compare up to 3 homes side by side including rent, deposit, bills, backup power, commute, and move cost.",
};

export default function TrueCostPage() {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";
  const s = TRUE_COST_STRINGS[lang];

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
      <TrueCostTool />
    </div>
  );
}
