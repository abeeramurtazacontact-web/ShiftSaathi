import type { Metadata } from "next";
import { cookies } from "next/headers";

import { MoveJourneyStrip } from "@/components/move-journey-strip";
import { InventoryTool } from "@/components/inventory-tool";
import { INVENTORY_STRINGS } from "@/lib/inventory";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Room-by-Room Inventory — ShiftSaathi",
  description:
    "Track Pakistani household items, mark fragile & dismantling pieces, print a 1-page handover sheet, and send counts to the estimator.",
};

export default function InventoryPage() {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";
  const s = INVENTORY_STRINGS[lang];

  return (
    <div className="container max-w-6xl py-10 md:py-14">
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
      <InventoryTool />
    </div>
  );
}
