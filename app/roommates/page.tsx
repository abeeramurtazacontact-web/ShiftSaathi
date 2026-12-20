import type { Metadata } from "next";
import { cookies } from "next/headers";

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
      <RoommatesTool />
    </div>
  );
}
