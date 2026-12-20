import type { Metadata } from "next";
import { cookies } from "next/headers";

import { Badge } from "@/components/ui/badge";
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
        <Badge variant="accent" className="mb-4">
          {s.badge}
        </Badge>
        <h1 className="display-heading text-4xl sm:text-5xl">{s.title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          {s.subtitle}
        </p>
      </div>
      <MoveJourneyStrip className="mb-8" />
      <InventoryTool />
    </div>
  );
}
