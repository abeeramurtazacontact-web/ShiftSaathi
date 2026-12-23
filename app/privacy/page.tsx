import type { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Privacy Policy — ShiftSaathi",
  description: "Plain-language explanation of what ShiftSaathi collects and does not collect.",
};

export default function PrivacyPage() {
  const isUr = cookies().get("lang")?.value === "ur";

  const sections = isUr
    ? [
        {
          title: "1. ہم کیا اکٹھا نہیں کرتے",
          body: "اندازہ لگانے، واٹس ایپ کوٹ اسکین کرنے، یا انوینٹری، ٹرو کاسٹ، روم میٹ لیب، ہوم ہنٹ اور رن شیٹ استعمال کرنے کے لیے کسی اکاؤنٹ، نام یا فون نمبر کی ضرورت نہیں۔ ہم کبھی بھی خام (raw) IP ایڈریس محفوظ نہیں کرتے۔",
        },
        {
          title: "2. آپ کے براؤزر میں محفوظ ڈیٹا",
          body: "مقامی ٹولز (انوینٹری، رن شیٹ، ٹرو کاسٹ وغیرہ) صرف آپ کے ڈیوائس کے localStorage میں محفوظ ہوتے ہیں۔ روم میٹ لیب کچھ بھی محفوظ نہیں کرتا۔",
        },
        {
          title: "3. گمنام کوٹس ('اپنی قیمت شیئر کریں')",
          body: "جب آپ ادا کردہ رقم شیئر کرتے ہیں تو صرف شہر، گھر کا سائز، فاصلے کی رینج، قیمت، مہینہ، لفٹ/فلور اور اختیاری مختصر نوٹ محفوظ کیا جاتا ہے۔ اسپیم روکنے کے لیے IP کا صرف ہیش (hashed SHA-256) استعمال ہوتا ہے اور خام IP ضائع کر دیا جاتا ہے۔",
        },
        {
          title: "4. رضامندی کے ساتھ رابطہ",
          body: "ای میل یا فون نمبر صرف اس وقت محفوظ کیا جاتا ہے جب آپ موور پائلٹ کے لیے درخواست دیں یا خود رضامندی کا باکس ٹک کریں۔ رضامندی کے بغیر ڈیٹابیس کی پابندی (CHECK constraint) ذاتی ڈیٹا محفوظ ہونے ہی نہیں دیتی۔",
        },
        {
          title: "5. کوکیز اور اینالیٹکس",
          body: "عوامی صفحات صرف آپ کی زبان (انگریزی/اردو) یاد رکھنے کے لیے ایک سادہ کوکی استعمال کرتے ہیں۔ اختیاری اینالیٹکس صرف اس وقت چلتا ہے جب ماحول کا ویری ایبل سیٹ ہو، اور یہ کوئی کوکی استعمال نہیں کرتا۔",
        },
      ]
    : [
        {
          title: "1. What we do not collect",
          body: "You do not need an account, name, email, or phone number to estimate a move, scan a quote, or use any planning tool. We never store raw IP addresses.",
        },
        {
          title: "2. Data that stays in your browser",
          body: "True Cost, Quote Coach, Inventory, Home Hunt, and Run Sheet store your work only in your browser's localStorage (or inside the URL hash when you copy a link). Roommate Lab stores nothing at all.",
        },
        {
          title: "3. Anonymous quote submissions",
          body: "When you use 'Share what you paid', we store only route cities, home size, coarse distance band, PKR price, month, lift/floors, and optional short notes. We hash the request IP with a server salt (SHA-256) solely for rate limiting and discard the raw IP immediately.",
        },
        {
          title: "4. Consent-gated contact info",
          body: "We only store an email or phone number when you explicitly apply to the mover pilot or tick the consent checkbox on a route-alert form. A database CHECK constraint rejects personal contact info whenever consent is false.",
        },
        {
          title: "5. Cookies, logging, and analytics",
          body: "Public pages use only a language preference cookie (en/ur). Our structured server logger automatically redacts user text and contact fields. Optional analytics runs only when configured via environment variables and uses zero cookies.",
        },
      ];

  return (
    <div className="container max-w-3xl py-12 md:py-16" dir={isUr ? "rtl" : "ltr"}>
      <p className="text-xs font-bold uppercase tracking-wider text-success">
        {isUr ? "سادہ زبان میں پرائیویسی" : "Plain-language privacy"}
      </p>
      <h1 className="display-heading mt-2 text-4xl text-foreground sm:text-5xl">
        {isUr ? "پرائیویسی پالیسی" : "Privacy Policy"}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {isUr
          ? "آخری اپ ڈیٹ: دسمبر 2026"
          : "Last updated: December 2026"}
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
