import type { Metadata } from "next";
import { cookies } from "next/headers";

import { Badge } from "@/components/ui/badge";
import { RoommatesTool } from "@/components/roommates-tool";
import { ROOMMATE_STRINGS } from "@/lib/roommates";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Roommate Lab — ShiftSaathi",
  description:
    "Pass-the-phone 10-question compatibility quiz for 2 to 4 roommates with friction points, compromises, and a printable House Agreement.",
};

export default function RoommatesPage() {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";
  const s = ROOMMATE_STRINGS[lang];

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
      <RoommatesTool />
    </div>
  );
}
