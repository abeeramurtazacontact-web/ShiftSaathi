import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Terms of Use — ShiftSaathi",
  description: "Plain-language terms for using ShiftSaathi moving estimates and quote benchmarks.",
};

export default function TermsPage() {
  const isUr = cookies().get("lang")?.value === "ur";

  const sections = isUr
    ? [
        {
          title: "1. اندازے حتمی کوٹیشن نہیں ہیں",
          body: "ShiftSaathi کے اندازے اور رینجز معلوماتی رہنمائی کے لیے ہیں۔ ہر نتیجے پر واضح بتایا جاتا ہے کہ آیا وہ منظور شدہ حقیقی کوٹس، فعال ریٹ کارڈ یا مثالی بیس لائن پر مبنی ہے۔ شفٹنگ سے پہلے موور سے تحریری شرائط طے کریں۔",
        },
        {
          title: "2. قانونی یا مالی مشورہ نہیں",
          body: "کوٹ اسکینر، ٹرو کاسٹ، روم میٹ ایگریمنٹ اور ہوم ہنٹ چیک لسٹ صرف عام منصوبہ بندی کے ٹولز ہیں۔ یہ قانونی، مالی یا رئیل اسٹیٹ مشورہ نہیں ہیں۔",
        },
        {
          title: "3. کمیونٹی ڈیٹا کی ایمانداری",
          body: "اپنی قیمت شیئر کرتے وقت صرف وہی رقم درج کریں جو واقعی ادا کی گئی یا تحریری طور پر کوٹ کی گئی۔ تمام کوٹس عوامی اعدادوشمار میں شامل ہونے سے پہلے دستی جائزے اور آؤٹ لائر فلٹرنگ سے گزرتے ہیں۔",
        },
        {
          title: "4. ذمہ داری کی حد",
          body: "ShiftSaathi فی الحال کوئی شفٹنگ کمپنی یا بروکر نہیں ہے۔ کسی بھی موور کے انتخاب، سامان کی حفاظت یا معاہدے کی ذمہ داری صارف اور متعلقہ موور کے درمیان ہوتی ہے۔",
        },
      ]
    : [
        {
          title: "1. Estimates are guidance, not binding quotes",
          body: "ShiftSaathi price ranges are informational benchmarks. Every result states its exact basis: approved community quotes (when at least 5 exist), an active dated rate card, or illustrative default assumptions. Always confirm final terms in writing with your mover.",
        },
        {
          title: "2. Not legal, financial, or tenancy advice",
          body: "Quote Coach, True Cost, Roommate Lab agreements, and Home Hunt checklists are practical planning tools only. Review contracts independently before paying deposits or advances.",
        },
        {
          title: "3. Honest community submissions",
          body: "When sharing what you paid, submit only genuine moving quotes or completed move prices. Submissions stay pending until manually reviewed and never appear raw on public pages.",
        },
        {
          title: "4. Independent service notice",
          body: "ShiftSaathi is an estimation and comparison tool, not a carrier or broker. Final agreements, packing quality, transit safety, and payment terms remain between you and the mover you hire.",
        },
      ];

  return (
    <div className="container max-w-3xl py-12 md:py-16" dir={isUr ? "rtl" : "ltr"}>
      <p className="text-xs font-bold uppercase tracking-wider text-success">
        {isUr ? "سادہ زبان میں شرائط" : "Plain-language terms"}
      </p>
      <h1 className="display-heading mt-2 text-4xl text-foreground sm:text-5xl">
        {isUr ? "استعمال کی شرائط" : "Terms of Use"}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {isUr ? "آخری اپ ڈیٹ: دسمبر 2026" : "Last updated: December 2026"}
      </p>

      <div className="mt-8 space-y-6">
        {sections.map((s) => (
          <section
            key={s.title}
            className="rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            <h2 className="font-display text-xl font-bold text-foreground">
              {s.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {s.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
