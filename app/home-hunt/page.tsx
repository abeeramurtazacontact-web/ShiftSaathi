import type { Metadata } from "next";
import { cookies } from "next/headers";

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
      <HomeHuntTool />
    </div>
  );
}
