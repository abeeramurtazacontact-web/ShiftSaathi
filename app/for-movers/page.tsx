import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CheckCircle2, FileText, ShieldCheck, Truck } from "lucide-react";

import { MoverApplicationForm } from "@/components/mover-application-form";
import { LeadCaptureCard } from "@/components/lead-capture-card";

export const metadata: Metadata = {
  title: "For Movers — Join the ShiftSaathi Pilot",
  description:
    "Early pilot programme for Pakistani moving companies that commit to written, transparent quotes.",
};

export default function ForMoversPage() {
  const isUr = cookies().get("lang")?.value === "ur";

  const standards = isUr
    ? [
        {
          icon: FileText,
          title: "تحریری کوٹ کا وعدہ",
          body: "کلائنٹ کو شفٹنگ سے پہلے ٹرانسپورٹ، پیکنگ، لیبر اور فلور چارج الگ الگ لکھ کر دیں۔",
        },
        {
          icon: ShieldCheck,
          title: "کوئی جعلی ریویو یا بیج نہیں",
          body: "ہم ابھی ابتدائی پائلٹ مرحلے میں ہیں۔ کوئی کمپنی ادائیگی کر کے ریٹنگ نہیں خرید سکتی۔",
        },
        {
          icon: Truck,
          title: "صرف حقیقی ڈیمانڈ",
          body: "صرف وہ صارفین جو اپنی مرضی سے رابطے کی اجازت دیں، پائلٹ میں آپ کے روٹ سے جوڑے جاتے ہیں۔",
        },
      ]
    : [
        {
          icon: FileText,
          title: "Written quotes upfront",
          body: "Break transport, packing, labour, and floor charges down in writing before moving day so households know what is included.",
        },
        {
          icon: ShieldCheck,
          title: "Honest early pilot",
          body: "ShiftSaathi is in early pilot. We display zero fake logos, zero paid rankings, and zero invented lead counts.",
        },
        {
          icon: Truck,
          title: "Consent-first leads",
          body: "We only store personal contact info when a household explicitly opts in to hear from a mover on their route.",
        },
      ];

  return (
    <div className="container max-w-4xl py-10 md:py-14" dir={isUr ? "rtl" : "ltr"}>
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-success">
          {isUr ? "موور پائلٹ پروگرام" : "Early pilot programme"}
        </p>
        <h1 className="display-heading mt-2 text-4xl text-foreground sm:text-5xl">
          {isUr
            ? "شفاف کوٹ دینے والے موورز کے ساتھ کام کریں"
            : "Built for movers who quote clearly"}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {isUr
            ? "ہم پاکستان کے چند بڑے شہروں میں ایک چھوٹا پائلٹ چلا رہے ہیں۔ اگر آپ تحریری ریٹس دیتے ہیں اور آخری وقت پر چھپے چارجز سے گریز کرتے ہیں تو درخواست دیں۔"
            : "We are inviting a small pilot cohort of moving companies across Pakistan that stand behind written, itemized quotes. There are no partner logos or inflated numbers here yet — just an honest pilot starting from clear standards."}
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {standards.map((s) => (
          <div
            key={s.title}
            className="rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-success">
              <s.icon className="h-5 w-5" />
            </span>
            <h2 className="font-display mt-4 text-lg font-bold text-foreground">
              {s.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {s.body}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-muted/40 p-5 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">
          {isUr ? "پائلٹ میں فی الحال کیا شامل ہے" : "What the pilot includes right now"}
        </p>
        <ul className="mt-2 space-y-1.5">
          {(isUr
            ? [
                "دستی جائزہ — ہم ہر درخواست خود چیک کرتے ہیں۔",
                "کوئی اپ فرنٹ فیس نہیں۔ مستقبل کی قیمتوں کا فیصلہ پائلٹ سیکھنے کے بعد ہوگا۔",
                "اگر ہم آپ کے شہر میں شروع نہیں ہوئے تو ہم آپ کو انتظار کی فہرست میں رکھیں گے۔",
              ]
            : [
                "Manual review — every application is checked before listing or routing.",
                "Free during the pilot phase; future pricing terms will only be set after pilot learnings.",
                "If your city is not active yet, we keep you on the waitlist without sharing your info.",
              ]
          ).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8">
        <MoverApplicationForm />
      </div>

      <div className="mt-10">
        <LeadCaptureCard />
      </div>
    </div>
  );
}
