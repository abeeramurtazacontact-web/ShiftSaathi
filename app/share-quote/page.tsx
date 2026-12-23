import type { Metadata } from "next";
import { cookies } from "next/headers";

import { ShareQuoteForm } from "@/components/share-quote-form";
import { CITY_NAMES } from "@/lib/cities";
import { MOVE_TYPES, type MoveType } from "@/types";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Share What You Paid — ShiftSaathi",
  description:
    "Anonymously share what your Pakistani house move cost in 30 seconds to build real price ranges — no name, phone, or account needed.",
  openGraph: {
    title: "Share What You Paid — ShiftSaathi",
    description:
      "Anonymously contribute your move price and see how it compares to the current range.",
    type: "website",
  },
};

export default function ShareQuotePage({
  searchParams,
}: {
  searchParams: { from?: string; to?: string; size?: string };
}) {
  const lang: Lang = cookies().get("lang")?.value === "ur" ? "ur" : "en";
  const isUr = lang === "ur";

  const from =
    searchParams.from && CITY_NAMES.includes(searchParams.from)
      ? searchParams.from
      : "Lahore";
  const to =
    searchParams.to && CITY_NAMES.includes(searchParams.to)
      ? searchParams.to
      : "Islamabad";
  const size =
    searchParams.size && (MOVE_TYPES as string[]).includes(searchParams.size)
      ? (searchParams.size as MoveType)
      : "2 Bedroom";

  return (
    <div className="container max-w-2xl py-10 md:py-14">
      <div className="mb-8 text-center">
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-success">
          {isUr ? "گمنام ڈیٹا · اکاؤنٹ کی ضرورت نہیں" : "Community data · no account"}
        </p>
        <h1 className="display-heading text-4xl text-foreground sm:text-5xl">
          {isUr ? "آپ نے کتنے پیسے دیے؟" : "Share what you paid"}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground sm:text-lg">
          {isUr
            ? "صرف 30 سیکنڈ میں اپنا خرچ بتائیں اور فوری دیکھیں کہ وہ موجودہ رینج سے کم تھا یا زیادہ۔"
            : "Takes 30 seconds with no name or phone number. Every verified submission sharpens real PKR ranges for everyone in Pakistan."}
        </p>
      </div>

      <ShareQuoteForm defaultFrom={from} defaultTo={to} defaultSize={size} />
    </div>
  );
}
