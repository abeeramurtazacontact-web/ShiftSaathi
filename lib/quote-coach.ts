import type { Lang } from "@/lib/i18n";

export type QuoteFormat = "written" | "verbal";

export type IncludedItemKey =
  | "transport"
  | "labour"
  | "packing"
  | "stairs"
  | "waiting"
  | "acDismantle";

export interface MoverQuote {
  id: string;
  label: string;
  price: number;
  advancePct: number;
  format: QuoteFormat;
  hasInsurance: boolean;
  included: Record<IncludedItemKey, boolean>;
  notes: string;
}

export type FlagSeverity = "high" | "medium" | "low";

export interface QuoteFlag {
  code:
    | "verbal_only"
    | "high_advance"
    | "moderate_advance"
    | "no_packing"
    | "no_stairs"
    | "no_waiting"
    | "no_insurance"
    | "no_labour"
    | "no_transport"
    | "below_range"
    | "above_range";
  severity: FlagSeverity;
  message: { en: string; ur: string; roman: string };
}

export interface EstimateRange {
  low: number;
  high: number;
  total?: number;
  fromCity?: string;
  toCity?: string;
}

export interface QuoteAnalysis {
  quote: MoverQuote;
  flags: QuoteFlag[];
  riskScore: number; // 0 (safest) to 100 (riskiest)
  riskLevel: "low" | "medium" | "high";
  rangeVerdict: "none" | "below" | "fair" | "above";
  advanceAmount: number;
  callScript: {
    en: string[];
    ur: string[];
    roman: string[];
  };
  whatsappMessage: string;
}

export const INCLUDED_KEYS: {
  key: IncludedItemKey;
  label: { en: string; ur: string };
}[] = [
  { key: "transport", label: { en: "Vehicle & fuel", ur: "گاڑی اور ایندھن" } },
  { key: "labour", label: { en: "Loading / unloading labour", ur: "لوڈنگ / ان لوڈنگ مزدوری" } },
  { key: "packing", label: { en: "Packing material (cartons, wrap)", ur: "پیکنگ میٹریل (کارٹن، ریپ)" } },
  { key: "stairs", label: { en: "Stairs / upper-floor charges", ur: "سیڑھیوں / اوپری منزل کے چارجز" } },
  { key: "waiting", label: { en: "Waiting / delay charges", ur: "انتظار / تاخیر کے چارجز" } },
  { key: "acDismantle", label: { en: "Furniture / AC dismantling", ur: "فرنیچر / اے سی اتارنا" } },
];

export const DEFAULT_QUOTES: MoverQuote[] = [
  {
    id: "q-1",
    label: "Mover A",
    price: 58000,
    advancePct: 50,
    format: "verbal",
    hasInsurance: false,
    included: {
      transport: true,
      labour: true,
      packing: false,
      stairs: false,
      waiting: false,
      acDismantle: false,
    },
    notes: "Phone quote only",
  },
  {
    id: "q-2",
    label: "Mover B",
    price: 76000,
    advancePct: 20,
    format: "written",
    hasInsurance: true,
    included: {
      transport: true,
      labour: true,
      packing: true,
      stairs: true,
      waiting: true,
      acDismantle: false,
    },
    notes: "WhatsApp PDF quote",
  },
];

function safeNum(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function analyzeMoverQuote(
  quote: MoverQuote,
  range?: EstimateRange | null
): QuoteAnalysis {
  const flags: QuoteFlag[] = [];
  const price = safeNum(quote.price);
  const advancePct = Math.min(100, safeNum(quote.advancePct));
  const advanceAmount = Math.round((price * advancePct) / 100);

  if (quote.format === "verbal") {
    flags.push({
      code: "verbal_only",
      severity: "high",
      message: {
        en: "Verbal-only quote — no written proof if the price changes on moving day.",
        ur: "صرف زبانی ریٹ — منتقلی کے دن قیمت بدلنے پر کوئی تحریری ثبوت نہیں ہوگا۔",
        roman: "Sirf zabani rate hai — shifting wale din bill barh jaye to koi likha hua saboot nahi hoga.",
      },
    });
  }

  if (advancePct >= 50) {
    flags.push({
      code: "high_advance",
      severity: "high",
      message: {
        en: `High advance asked (${advancePct}% / Rs ${advanceAmount.toLocaleString("en-PK")}). Keep advance low (10–25%) until truck arrives.`,
        ur: `بہت زیادہ ایڈوانس مانگا جا رہا ہے (${advancePct}٪)۔ ٹرک آنے سے پہلے ۱۰–۲۵٪ سے زیادہ نہ دیں۔`,
        roman: `Bohat zyada advance manga ja raha hai (${advancePct}%). Truck aanay se pehle 10–25% se zyada na dein.`,
      },
    });
  } else if (advancePct >= 30) {
    flags.push({
      code: "moderate_advance",
      severity: "medium",
      message: {
        en: `Above-typical advance (${advancePct}%). Try negotiating down to 15–25%.`,
        ur: `عام سے زیادہ ایڈوانس (${advancePct}٪)۔ ۱۵–۲۵٪ پر بات کرنے کی کوشش کریں۔`,
        roman: `Aam se zyada advance (${advancePct}%). 15–25% par negotiate karein.`,
      },
    });
  }

  if (!quote.included.packing) {
    flags.push({
      code: "no_packing",
      severity: "medium",
      message: {
        en: "Packing material not mentioned — cartons, tape and bubble wrap are often billed extra.",
        ur: "پیکنگ میٹریل کا ذکر نہیں — کارٹن، ٹیپ اور ببل ریپ کا الگ بل آ سکتا ہے۔",
        roman: "Packing material shamil nahi — cartons, tape aur bubble wrap ka alag charge aa sakta hai.",
      },
    });
  }

  if (!quote.included.stairs) {
    flags.push({
      code: "no_stairs",
      severity: "medium",
      message: {
        en: "No mention of stairs / floor charges — surprise fees are common on upper floors.",
        ur: "سیڑھیوں یا منزل کے چارجز واضح نہیں — اوپری منزل پر اضافی فیس مانگی جا سکتی ہے۔",
        roman: "Seerhiyon ya floor charges ka zikr nahi — upar wali manzil par extra paisay mangay ja saktay hain.",
      },
    });
  }

  if (!quote.included.waiting) {
    flags.push({
      code: "no_waiting",
      severity: "low",
      message: {
        en: "Waiting / delay charges not clarified — ask what happens if traffic or keys delay unloading.",
        ur: "انتظار یا تاخیر کے چارجز واضح نہیں — ٹریفک یا چابی کی تاخیر کی شرط پوچھیں۔",
        roman: "Waiting charges clear nahi — poochein agar traffic ya chabi late ho to kya charge hoga.",
      },
    });
  }

  if (!quote.hasInsurance) {
    flags.push({
      code: "no_insurance",
      severity: "medium",
      message: {
        en: "No damage cover or transit insurance stated — confirm responsibility for breakage.",
        ur: "نقصان کی ذمہ داری یا انشورنس شامل نہیں — ٹوٹ پھوٹ کی شرط طے کریں۔",
        roman: "Damage cover ya insurance shamil nahi — agar saman tootay to zimmedari kiski hogi?",
      },
    });
  }

  if (!quote.included.labour) {
    flags.push({
      code: "no_labour",
      severity: "high",
      message: {
        en: "Loading / unloading labour not included — movers may ask extra cash per worker.",
        ur: "لوڈنگ / ان لوڈنگ کی مزدوری شامل نہیں — فی مزدور اضافی رقم مانگی جا سکتی ہے۔",
        roman: "Loading/unloading labour shamil nahi — mazdooron ke alag paisay lag saktay hain.",
      },
    });
  }

  if (!quote.included.transport) {
    flags.push({
      code: "no_transport",
      severity: "high",
      message: {
        en: "Vehicle & fuel not marked included — confirm truck size and tolls.",
        ur: "گاڑی اور ایندھن شامل نہیں — ٹرک سائز اور ٹول ٹیکس کی تصدیق کریں۔",
        roman: "Gaari aur fuel shamil nahi — truck size aur toll tax confirm karein.",
      },
    });
  }

  let rangeVerdict: QuoteAnalysis["rangeVerdict"] = "none";
  if (range && range.low > 0 && range.high >= range.low && price > 0) {
    if (price < range.low) {
      rangeVerdict = "below";
      flags.push({
        code: "below_range",
        severity: "medium",
        message: {
          en: `Below the app's illustrative range (Rs ${Math.round(range.low).toLocaleString("en-PK")}–${Math.round(range.high).toLocaleString("en-PK")}). Very low quotes often add hidden extras later.`,
          ur: `ایپ کی متوقع حد (Rs ${Math.round(range.low).toLocaleString("en-PK")}–${Math.round(range.high).toLocaleString("en-PK")}) سے کم ہے — بعد میں پوشیدہ چارجز لگ سکتے ہیں۔`,
          roman: `App ki range se kaafi kam hai — aise quotes aksar baad mein hidden charges laga dete hain.`,
        },
      });
    } else if (price > range.high) {
      rangeVerdict = "above";
      flags.push({
        code: "above_range",
        severity: "medium",
        message: {
          en: `Above the app's illustrative range (Rs ${Math.round(range.low).toLocaleString("en-PK")}–${Math.round(range.high).toLocaleString("en-PK")}). Ask for an itemised breakdown and negotiate.`,
          ur: `ایپ کی متوقع حد (Rs ${Math.round(range.low).toLocaleString("en-PK")}–${Math.round(range.high).toLocaleString("en-PK")}) سے زیادہ ہے۔ تفصیلی بل مانگیں اور سودے بازی کریں۔`,
          roman: `App ki range se zyada hai — itemised bill maang kar negotiate karein.`,
        },
      });
    } else {
      rangeVerdict = "fair";
    }
  }

  const weights: Record<FlagSeverity, number> = { high: 22, medium: 12, low: 6 };
  const rawScore = flags.reduce((sum, f) => sum + weights[f.severity], 0);
  const riskScore = Math.min(100, rawScore);
  const riskLevel: QuoteAnalysis["riskLevel"] =
    riskScore >= 45 ? "high" : riskScore >= 20 ? "medium" : "low";

  const enQuestions = [
    `Can you send a written, itemised quote for Rs ${price.toLocaleString("en-PK")} on WhatsApp?`,
    !quote.included.packing
      ? "Does this price include cartons, bubble wrap, tape and mattress covers?"
      : "How many cartons and rolls of bubble wrap are included?",
    !quote.included.stairs
      ? "Are there any extra charges for stairs, upper floors or long carries?"
      : "Please confirm in writing that stairs and floor carrying are included.",
    !quote.included.waiting
      ? "Are there waiting/delay charges if traffic or keys hold up unloading?"
      : "How many free waiting hours are included?",
    !quote.hasInsurance
      ? "What happens if an item is broken or scratched during transit?"
      : "What does your damage cover include, and how do we file a claim?",
    advancePct >= 30
      ? `Can we do a smaller booking advance (15–20%) and pay the balance after unloading?`
      : "When is the final balance due — only after unloading is complete?",
  ];

  const urQuestions = [
    `کیا آپ Rs ${price.toLocaleString("en-PK")} کا تحریری اور تفصیلی کوٹیشن وہاٹس ایپ پر بھیج سکتے ہیں؟`,
    !quote.included.packing
      ? "کیا اس قیمت میں کارٹن، ببل ریپ، ٹیپ اور گدے کے کور شامل ہیں؟"
      : "اس پیکج میں کتنے کارٹن اور ببل ریپ شامل ہیں؟",
    !quote.included.stairs
      ? "سیڑھیوں یا اوپری منزل کے لیے کوئی اضافی چارج ہوگا؟"
      : "براہ کرم تحریری لکھ دیں کہ سیڑھیوں کے چارجز شامل ہیں۔",
    !quote.included.waiting
      ? "اگر ٹریفک یا چابی کی وجہ سے تاخیر ہو تو کیا انتظار کے الگ پیسے ہوں گے؟"
      : "انتظار کے کتنے گھنٹے مفت شامل ہیں؟",
    !quote.hasInsurance
      ? "اگر راستے میں کوئی چیز ٹوٹ جائے تو اس کی کیا ذمہ داری ہوگی؟"
      : "ڈیمیج کور میں کیا کیا شامل ہے اور کلیم کا طریقہ کیا ہے؟",
    advancePct >= 30
      ? "کیا ایڈوانس ۱۵–۲۰٪ رکھ کر باقی رقم سامان اترنے کے بعد دی جا سکتی ہے؟"
      : "آخری ادائیگی سامان مکمل اترنے کے بعد ہوگی؟",
  ];

  const romanQuestions = [
    `Kya aap Rs ${price.toLocaleString("en-PK")} ka written aur itemised quote WhatsApp par bhej sakte hain?`,
    !quote.included.packing
      ? "Kya is rate mein cartons, bubble wrap, tape aur mattress covers shamil hain?"
      : "Kitne cartons aur bubble wrap rolls shamil hain?",
    !quote.included.stairs
      ? "Seerhiyon ya upar wali manzil ka koi extra charge to nahi hoga?"
      : "Please likh kar confirm kar dein ke stairs charges shamil hain.",
    !quote.included.waiting
      ? "Agar traffic ya chabi ki wajah se wait karna pare to waiting charges kya honge?"
      : "Kitne ghante free waiting shamil hai?",
    !quote.hasInsurance
      ? "Agar shift ke dauran koi cheez toot jaye to zimmedari kiski hogi?"
      : "Damage cover mein kya shamil hai aur claim kaise hoga?",
    advancePct >= 30
      ? "Kya advance 15–20% rakh kar baqi payment unloading ke baad ho sakti hai?"
      : "Final payment saman utarne ke baad hi hogi?",
  ];

  const whatsappMessage = [
    `Assalam-o-Alaikum,`,
    `Please send a written itemised quote for my move (your quoted price: Rs ${price.toLocaleString("en-PK")}).`,
    `Kindly confirm in writing:`,
    `1. Vehicle size, fuel & toll taxes`,
    `2. Packing material (cartons, bubble wrap, tape)`,
    `3. Loading/unloading labour & stairs/floor charges`,
    `4. Waiting/delay charges (if any)`,
    `5. Damage cover / insurance terms`,
    `6. Advance amount & payment after unloading`,
    `Thank you.`,
  ].join("\n");

  return {
    quote,
    flags,
    riskScore,
    riskLevel,
    rangeVerdict,
    advanceAmount,
    callScript: {
      en: enQuestions,
      ur: urQuestions,
      roman: romanQuestions,
    },
    whatsappMessage,
  };
}

export const QUOTE_COACH_STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    badge: "No login · stays in your browser",
    title: "Mover Quote Coach",
    subtitle:
      "Compare up to 3 mover quotes, spot hidden charges, and get a call script in English, Urdu, and Roman Urdu.",
    illustrative:
      "Risk flags and typical advance guidance (10–25%) are illustrative best practices — not legal advice.",
    rangeTitle: "Compare against estimate range (optional)",
    rangeLoaded: "Loaded from your last ShiftSaathi estimate",
    rangeLow: "Estimate low (PKR)",
    rangeHigh: "Estimate high (PKR)",
    addQuote: "Add quote",
    removeQuote: "Remove",
    quoteName: "Mover name",
    price: "Quoted price (PKR)",
    advancePct: "Advance asked (%)",
    format: "Quote format",
    written: "Written (WhatsApp/PDF)",
    verbal: "Verbal (phone only)",
    insurance: "Damage cover / insurance included",
    includedTitle: "Confirmed as included",
    notes: "Notes",
    riskLow: "Looks solid",
    riskMedium: "Check details",
    riskHigh: "High hidden-cost risk",
    verdictBelow: "Below estimate range",
    verdictFair: "Inside estimate range",
    verdictAbove: "Above estimate range",
    flagsTitle: "Hidden-cost detector",
    noFlags: "No major gaps flagged — still get the final quote in writing.",
    scriptTitle: "Call script for this mover",
    tabEn: "English",
    tabUr: "اردو",
    tabRoman: "Roman Urdu",
    copyScript: "Copy script",
    copied: "Copied",
    whatsappBtn: "Ask for written quote on WhatsApp",
    advanceLabel: "Advance amount",
    safestBadge: "Lowest risk",
  },
  ur: {
    badge: "اکاؤنٹ ضروری نہیں · براؤزر میں محفوظ",
    title: "موور کوٹ کوچ",
    subtitle:
      "۳ موور ریٹس کا موازنہ کریں، پوشیدہ چارجز پکڑیں، اور انگریزی، اردو اور رومن اردو میں کال اسکرپٹ حاصل کریں۔",
    illustrative:
      "خطرے کے اشارے اور عام ایڈوانس کی حد (۱۰–۲۵٪) صرف رہنمائی ہیں — قانونی مشورہ نہیں۔",
    rangeTitle: "تخمینے کی حد سے موازنہ (اختیاری)",
    rangeLoaded: "آپ کے آخری شفت ساتھی تخمینے سے لوڈ ہوا",
    rangeLow: "کم از کم تخمینہ (روپے)",
    rangeHigh: "زیادہ سے زیادہ تخمینہ (روپے)",
    addQuote: "ریٹ شامل کریں",
    removeQuote: "ہٹائیں",
    quoteName: "موور کا نام",
    price: "بتایا گیا ریٹ (روپے)",
    advancePct: "مانگا گیا ایڈوانس (٪)",
    format: "ریٹ کی قسم",
    written: "تحریری (وہاٹس ایپ / پی ڈی ایف)",
    verbal: "زبانی (صرف فون پر)",
    insurance: "نقصان کی ذمہ داری / انشورنس شامل",
    includedTitle: "جن چیزوں کی تصدیق ہوئی",
    notes: "نوٹس",
    riskLow: "بہتر لگ رہا ہے",
    riskMedium: "تفصیل چیک کریں",
    riskHigh: "پوشیدہ خرچ کا زیادہ خطرہ",
    verdictBelow: "تخمینے سے کم",
    verdictFair: "تخمینے کی حد میں",
    verdictAbove: "تخمینے سے زیادہ",
    flagsTitle: "پوشیدہ چارجز کا پتا",
    noFlags: "کوئی بڑی کمی نہیں ملی — پھر بھی تحریری کوٹیشن لیں۔",
    scriptTitle: "اس موور کے لیے کال اسکرپٹ",
    tabEn: "English",
    tabUr: "اردو",
    tabRoman: "Roman Urdu",
    copyScript: "اسکرپٹ کاپی کریں",
    copied: "کاپی ہو گیا",
    whatsappBtn: "وہاٹس ایپ پر تحریری ریٹ مانگیں",
    advanceLabel: "ایڈوانس رقم",
    safestBadge: "کم خطرہ",
  },
};
