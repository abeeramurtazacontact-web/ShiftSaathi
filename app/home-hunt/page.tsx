import type { Metadata } from "next";
import { cookies } from "next/headers";

import { Badge } from "@/components/ui/badge";
import { MoveJourneyStrip } from "@/components/move-journey-strip";
import { HomeHuntTool } from "@/components/home-hunt-tool";
import { HOME_HUNT_STRINGS } from "@/lib/home-hunt";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Home Hunt Brief — ShiftSaathi",
  description:
    "Generate English & Roman Urdu Google search links, broker WhatsApp messages, a visit checklist, and a local shortlist.",
};

export default function HomeHuntPage() {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";
  const s = HOME_HUNT_STRINGS[lang];

  return (
    <div className="container max-w-5xl py-10 md:py-14">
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
      <HomeHuntTool />
    </div>
  );
}
