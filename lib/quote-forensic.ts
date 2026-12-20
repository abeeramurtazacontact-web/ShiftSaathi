import type { Lang } from "@/lib/i18n";
import type { IncludedItemKey, MoverQuote } from "@/lib/quote-coach";

export interface TrapSpan {
  start: number;
  end: number;
  text: string;
  ruleId: string;
  severity: "high" | "medium";
  reason: { en: string; ur: string };
}

export interface ShadowAddon {
  key: string;
  label: { en: string; ur: string };
  amount: number;
  reason: { en: string; ur: string };
  status: "excluded" | "unmentioned";
}

export interface ForensicReport {
  originalText: string;
  headlinePrice: number | null;
  advancePct: number | null;
  advanceAmount: number | null;
  isVerbalOrChat: boolean;
  hasInsurance: boolean;
  included: Record<IncludedItemKey, boolean>;
  trapSpans: TrapSpan[];
  hiddenAddons: ShadowAddon[];
  shadowBillTotal: number;
  hiddenTotal: number;
  trapGapPct: number;
  riskLevel: "low" | "medium" | "high";
  counterOffer: {
    en: string;
    ur: string;
    roman: string;
  };
}

export interface ForensicSample {
  id: string;
  label: { en: string; ur: string };
  text: string;
}

export const FORENSIC_SAMPLES: ForensicSample[] = [
  {
    id: "lowball-trap",
    label: { en: "Lowball WhatsApp trap", ur: "سستا وہاٹس ایپ جال" },
    text: "Salam bhai 2 bed ka saman Lahore se Islamabad 52,000 ho jaye ga, mazda gaari aur 4 larke. 60% advance bhej dein booking k liye. Packing material aur AC fitting ka alag hisab hoga. Stairs extra, toll tax alag, aur damage ki zimmedari nahi. Baaki cash unloading pe.",
  },
  {
    id: "english-verbal",
    label: { en: "English vague quote", ur: "ادھورا انگریزی ریٹ" },
    text: "Hi sir, shifting within Karachi will cost around 38k total. Please transfer half advance to confirm the truck. Waiting charges extra after 1 hour. Bubble wrap and cartons excluded, no refund if cancelled.",
  },
  {
    id: "clean-written",
    label: { en: "Transparent written quote", ur: "صاف اور تحریری ریٹ" },
    text: "Written quotation: 2 Bedroom move Rs 78,000 all-inclusive (16ft Mazda truck, fuel, tolls, packing cartons, bubble wrap, labour, 2nd floor stairs included, 2h free waiting). AC dismantling included. Transit insurance cover included. 20% booking advance, balance after unloading.",
  },
];

/** Convert Urdu/Arabic-Indic digits (۰-۹ / ٠-٩) to ASCII digits. */
function normalizeDigits(text: string): string {
  return text
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 1632));
}

interface TrapPattern {
  ruleId: string;
  regex: RegExp;
  severity: "high" | "medium";
  reason: { en: string; ur: string };
}

const TRAP_PATTERNS: TrapPattern[] = [
  {
    ruleId: "separate-billing",
    regex:
      /\b(?:alag\s+hisab|alag\s+charge(?:s)?|alag\s+lag(?:ay|ega|e)?\s*ga|extra\s+charge(?:s)?|charged\s+separately|excluded|not\s+included)\b|الگ\s*حساب|اضافی\s*چارج/gi,
    severity: "high",
    reason: {
      en: "Unpriced add-on language — ask for the exact PKR amount in writing.",
      ur: "غیر متعین اضافی خرچ — تحریری رقم پہلے طے کریں۔",
    },
  },
  {
    ruleId: "no-liability",
    regex:
      /\b(?:damage\s+ki\s+zimmedari\s+nahi|no\s+liability|not\s+responsible|owner(?:'s)?\s+risk|no\s+insurance|no\s+claim)\b|نقصان\s*کی\s*ذمہ\s*داری\s*نہیں/gi,
    severity: "high",
    reason: {
      en: "Mover shifts all breakage risk onto you — photograph fragile items and ask for cover terms.",
      ur: "موور نقصان کی ذمہ داری آپ پر ڈال رہا ہے — نازک سامان کی تصاویر اور شرائط طے کریں۔",
    },
  },
  {
    ruleId: "no-refund",
    regex: /\b(?:no\s+refund|non[- ]refundable|wapas\s+nahi)\b|واپس\s*نہیں/gi,
    severity: "high",
    reason: {
      en: "Non-refundable booking clause — keep the advance small until the truck arrives.",
      ur: "ایڈوانس واپس نہ ہونے کی شرط — ٹرک آنے سے پہلے کم رقم دیں۔",
    },
  },
  {
    ruleId: "high-advance-phrase",
    regex:
      /\b(?:half\s+advance|aadha\s+advance|adha\s+advance|full\s+advance|\d{2,3}\s*%\s*advance)\b|آدھا\s*ایڈوانس|مکمل\s*ایڈوانس/gi,
    severity: "high",
    reason: {
      en: "High upfront payment requested before loading — standard safe range is 10–25%.",
      ur: "سامان لوڈ ہونے سے پہلے بہت زیادہ ایڈوانس — محفوظ حد ۱۰–۲۵٪ ہے۔",
    },
  },
  {
    ruleId: "stairs-extra",
    regex:
      /\b(?:stairs\s+extra|floor\s+extra|per\s+floor|seerhi(?:yan|yon)?\s+(?:extra|alag)|manzil\s+(?:extra|alag))\b|سیڑھی(?:وں)?\s*(?:اضافی|الگ)/gi,
    severity: "medium",
    reason: {
      en: "Stair-carrying fees are frequently inflated once furniture is already outside.",
      ur: "سیڑھیوں کا اضافی خرچ اکثر موقع پر بڑھا دیا جاتا ہے۔",
    },
  },
  {
    ruleId: "toll-fuel-extra",
    regex:
      /\b(?:toll(?:\s+tax)?\s+(?:alag|extra)|fuel\s+(?:alag|extra)|diesel\s+(?:alag|extra)|petrol\s+(?:alag|extra))\b|ٹول\s*ٹیکس\s*الگ|ایندھن\s*الگ/gi,
    severity: "medium",
    reason: {
      en: "Variable road costs left outside the quote — ask for an all-in route price.",
      ur: "سفر اور ٹول ٹیکس ریٹ سے باہر ہیں — مکمل راستے کی حتمی قیمت لیں۔",
    },
  },
  {
    ruleId: "waiting-extra",
    regex:
      /\b(?:waiting\s+charge(?:s)?(?:\s+extra)?|delay\s+charge(?:s)?|intezar\s+(?:alag|extra))\b|انتظار\s*چارج/gi,
    severity: "medium",
    reason: {
      en: "Ask how many free waiting hours are included and the exact hourly rate after.",
      ur: "پوچھیں کتنے گھنٹے انتظار مفت ہے اور اس کے بعد فی گھنٹہ ریٹ کیا ہے۔",
    },
  },
  {
    ruleId: "cash-only",
    regex: /\b(?:cash\s+only|baaki\s+cash|sirf\s+cash)\b|صرف\s*کیش/gi,
    severity: "medium",
    reason: {
      en: "Cash-only requests remove payment records — always get a signed receipt.",
      ur: "صرف نقد ادائیگی کا ریکارڈ نہیں رہتا — دستخط شدہ رسید لازمی لیں۔",
    },
  },
];

function extractHeadlinePrice(normalized: string): number | null {
  // Check "1.2 lac / lakh"
  const lacMatch = normalized.match(/\b(\d+(?:\.\d+)?)\s*(?:lac|lakh|لاکھ)\b/i);
  if (lacMatch) {
    const val = Number(lacMatch[1]) * 100000;
    if (Number.isFinite(val) && val >= 5000 && val <= 5000000) return Math.round(val);
  }

  // Check "52k" / "52 hazar" / "52 ہزار"
  const kMatch = normalized.match(/\b(\d+(?:\.\d+)?)\s*(?:k|hazar|hazaar|ہزار)\b/i);
  if (kMatch) {
    const val = Number(kMatch[1]) * 1000;
    if (Number.isFinite(val) && val >= 3000 && val <= 5000000) return Math.round(val);
  }

  // Check explicit currency numbers like "Rs 52,000" or bare "52,000" / "52000"
  const candidates: number[] = [];
  const numRegex = /(?:rs\.?\s*|pkr\s*)?(\d{1,3}(?:,\d{3})+|\d{4,7})/gi;
  let m: RegExpExecArray | null;
  while ((m = numRegex.exec(normalized)) !== null) {
    // Ignore year-like 2024-2030 if small standalone
    const raw = Number(m[1].replace(/,/g, ""));
    if (raw >= 5000 && raw <= 5000000 && !(raw >= 2020 && raw <= 2035)) {
      candidates.push(raw);
    }
  }
  if (candidates.length > 0) return candidates[0];
  return null;
}

function extractAdvancePct(normalized: string, headlinePrice: number | null): number | null {
  const pctMatch = normalized.match(/(\d{1,3})\s*%\s*(?:advance|booking|token)?/i);
  if (pctMatch) {
    const pct = Number(pctMatch[1]);
    if (pct > 0 && pct <= 100) return pct;
  }
  if (/\b(?:half|aadha|adha)\s+advance\b|آدھا\s*ایڈوانس/i.test(normalized)) return 50;
  if (/\b(?:full|100\s*%)\s+advance\b|مکمل\s*ایڈوانس/i.test(normalized)) return 100;

  if (headlinePrice && headlinePrice > 0) {
    const advAmtMatch = normalized.match(
      /(?:advance|token)\s*(?:of\s*)?(?:rs\.?\s*)?(\d+(?:\.\d+)?)\s*(k|hazar|hazaar)?/i
    );
    if (advAmtMatch) {
      const mult = advAmtMatch[2] ? 1000 : 1;
      const amt = Number(advAmtMatch[1]) * mult;
      if (amt > 0 && amt <= headlinePrice) {
        return Math.round((amt / headlinePrice) * 100);
      }
    }
  }
  return null;
}

function findTrapSpans(rawText: string): TrapSpan[] {
  const rawSpans: TrapSpan[] = [];
  for (const pattern of TRAP_PATTERNS) {
    const re = new RegExp(pattern.regex.source, pattern.regex.flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(rawText)) !== null) {
      rawSpans.push({
        start: m.index,
        end: m.index + m[0].length,
        text: m[0],
        ruleId: pattern.ruleId,
        severity: pattern.severity,
        reason: pattern.reason,
      });
    }
  }
  // Sort by start index and drop overlapping duplicates
  rawSpans.sort((a, b) => a.start - b.start || b.end - a.end);
  const kept: TrapSpan[] = [];
  for (const span of rawSpans) {
    const last = kept[kept.length - 1];
    if (!last || span.start >= last.end) {
      kept.push(span);
    }
  }
  return kept;
}

/**
 * Deterministically inspect a messy mover WhatsApp/SMS quote in EN/UR/Roman Urdu.
 * Zero network calls, zero HTML injection, transparent illustrative Shadow Bill.
 */
export function analyzeQuoteText(text: string): ForensicReport {
  const originalText = (text || "").trim().slice(0, 1500);
  const normalized = normalizeDigits(originalText);
  const lower = normalized.toLowerCase();

  const headlinePrice = extractHeadlinePrice(normalized);
  const advancePct = extractAdvancePct(normalized, headlinePrice);
  const advanceAmount =
    headlinePrice && advancePct !== null
      ? Math.round((headlinePrice * advancePct) / 100)
      : null;

  const isWritten = /\b(?:written\s+quot(?:e|ation)|all[- ]inclusive|itemi[sz]ed|invoice|pdf)\b|تحریری/i.test(
    lower
  );
  const isVerbalOrChat = !isWritten;

  const hasNegative = (re: RegExp) => re.test(lower);
  const hasAllInclusive = /\ball[- ]in(?:clusive)?\b/i.test(lower);

  const packingExcluded = hasNegative(
    /\b(?:packing|carton|box(?:es)?|bubble\s*wrap)[^.!\n]{0,30}(?:alag|extra|excluded|not\s+included)/i
  );
  const acExcluded = hasNegative(
    /\b(?:ac|a\.c\.?|air\s*con|fitting|dismantl\w*)[^.!\n]{0,30}(?:alag|extra|excluded|not\s+included)/i
  );
  const stairsExcluded = hasNegative(
    /\b(?:stairs|floor|seerhi|manzil)[^.!\n]{0,25}(?:alag|extra|excluded|not\s+included)/i
  );
  const waitingExcluded = hasNegative(
    /\b(?:waiting|delay|intezar)[^.!\n]{0,25}(?:alag|extra|excluded|not\s+included)/i
  );
  const tollExcluded = hasNegative(
    /\b(?:toll|fuel|diesel|petrol)[^.!\n]{0,25}(?:alag|extra|excluded|not\s+included)/i
  );
  const noLiability = hasNegative(
    /\b(?:damage\s+ki\s+zimmedari\s+nahi|no\s+liability|not\s+responsible|owner(?:'s)?\s+risk|no\s+insurance|no\s+claim)\b|نقصان\s*کی\s*ذمہ\s*داری\s*نہیں/i
  );

  const included: Record<IncludedItemKey, boolean> = {
    transport:
      hasAllInclusive ||
      /\b(?:truck|mazda|suzuki|shehzore|gaari|gari|vehicle|transport)\b|گاڑی|ٹرک/i.test(lower),
    labour:
      hasAllInclusive ||
      /\b(?:labour|labor|crew|helper|larke|larkay|mazdoor|loading)\b|مزدور|لڑکے|لوڈنگ/i.test(lower),
    packing:
      !packingExcluded &&
      (hasAllInclusive || /\b(?:packing|carton|bubble\s*wrap|tape|wrap)\b|پیکنگ|کارٹن/i.test(lower)),
    stairs:
      !stairsExcluded &&
      (hasAllInclusive || /\b(?:stairs?\s+included|floor\s+included|lift)\b/i.test(lower)),
    waiting:
      !waitingExcluded &&
      (hasAllInclusive || /\b(?:free\s+waiting|\d+\s*h(?:ours?|r)?\s+waiting)\b/i.test(lower)),
    acDismantle:
      !acExcluded &&
      (hasAllInclusive || /\b(?:ac\s+(?:dismantl\w*|fitting)\s+included)\b/i.test(lower)),
  };

  const hasInsurance =
    !noLiability &&
    /\b(?:insurance|insured|damage\s+cover|transit\s+cover)\b|انشورنس|بیمہ/i.test(lower);

  // Illustrative hidden-cost "Shadow Bill" add-ons (typical Pakistani market buffers)
  const hiddenAddons: ShadowAddon[] = [];

  if (!included.packing) {
    hiddenAddons.push({
      key: "packing",
      label: { en: "Cartons, tape & bubble wrap", ur: "کارٹن، ٹیپ اور ببل ریپ" },
      amount: 11500,
      status: packingExcluded ? "excluded" : "unmentioned",
      reason: {
        en: packingExcluded
          ? "Explicitly excluded in message"
          : "Not mentioned — often charged on moving morning",
        ur: packingExcluded
          ? "پیغام میں واضح طور پر الگ بتایا گیا ہے"
          : "پیغام میں ذکر نہیں — اکثر الگ بل آتا ہے",
      },
    });
  }
  if (!included.acDismantle) {
    hiddenAddons.push({
      key: "ac",
      label: { en: "AC / furniture dismantling", ur: "اے سی / فرنیچر اتارنا اور فٹنگ" },
      amount: 6000,
      status: acExcluded ? "excluded" : "unmentioned",
      reason: {
        en: acExcluded
          ? "Marked as separate charge"
          : "Technicians are commonly billed separately",
        ur: acExcluded ? "الگ چارج لکھا گیا ہے" : "اکثر الگ ٹیکنیشن فیس لی جاتی ہے",
      },
    });
  }
  if (!included.stairs) {
    hiddenAddons.push({
      key: "stairs",
      label: { en: "Stairs / upper-floor carrying", ur: "سیڑھیاں / اوپری منزل چارجز" },
      amount: 3200,
      status: stairsExcluded ? "excluded" : "unmentioned",
      reason: {
        en: stairsExcluded ? "Stated as extra" : "Unconfirmed — confirm floor count in writing",
        ur: stairsExcluded ? "اضافی بتایا گیا ہے" : "واضح نہیں — منزل تحریری طے کریں",
      },
    });
  }
  if (tollExcluded || (!included.waiting && !hasAllInclusive)) {
    hiddenAddons.push({
      key: "waiting-toll",
      label: { en: "Tolls, fuel buffer & waiting time", ur: "ٹول ٹیکس اور انتظار کے چارجز" },
      amount: tollExcluded ? 4500 : 2500,
      status: tollExcluded || waitingExcluded ? "excluded" : "unmentioned",
      reason: {
        en: tollExcluded
          ? "Toll/fuel left outside headline quote"
          : "No free waiting hours promised",
        ur: tollExcluded ? "ٹول یا ایندھن الگ لکھا گیا" : "مفت انتظار کے گھنٹے واضح نہیں",
      },
    });
  }
  if (!hasInsurance) {
    hiddenAddons.push({
      key: "cover",
      label: { en: "Uninsured breakage buffer", ur: "بغیر انشورنس نقصان کا رسک" },
      amount: 3500,
      status: noLiability ? "excluded" : "unmentioned",
      reason: {
        en: noLiability
          ? "Mover explicitly disclaims damage liability"
          : "No damage cover stated",
        ur: noLiability
          ? "موور نے نقصان کی ذمہ داری سے انکار کیا ہے"
          : "نقصان کی ذمہ داری کا ذکر نہیں",
      },
    });
  }

  const trapSpans = findTrapSpans(originalText);
  const hiddenTotal = hiddenAddons.reduce((sum, a) => sum + a.amount, 0);
  const basePrice = headlinePrice ?? 0;
  const shadowBillTotal = basePrice + hiddenTotal;
  const trapGapPct = basePrice > 0 ? Math.round((hiddenTotal / basePrice) * 100) : 0;

  let riskScore = 0;
  if (isVerbalOrChat) riskScore += 20;
  if (advancePct !== null && advancePct >= 50) riskScore += 30;
  else if (advancePct !== null && advancePct >= 30) riskScore += 15;
  riskScore += trapSpans.filter((s) => s.severity === "high").length * 14;
  riskScore += trapSpans.filter((s) => s.severity === "medium").length * 8;
  if (!included.packing) riskScore += 10;
  if (!hasInsurance) riskScore += 10;

  const riskLevel: ForensicReport["riskLevel"] =
    riskScore >= 45 ? "high" : riskScore >= 20 ? "medium" : "low";

  const missingEn = hiddenAddons.map((a) => a.label.en).join(", ");
  const missingUr = hiddenAddons.map((a) => a.label.ur).join("، ");
  const priceText = headlinePrice
    ? `Rs ${headlinePrice.toLocaleString("en-PK")}`
    : "your quoted price";

  const counterOffer = {
    en: `Assalam-o-Alaikum, thanks for sharing ${priceText}. Before booking, please send one written, all-inclusive price on WhatsApp covering: ${
      missingEn || "all listed items"
    }. I can pay up to 20% booking advance with the remaining balance after unloading. Please also confirm no extra charges on moving day.`,
    roman: `Assalam-o-Alaikum, ${priceText} quote ka shukriya. Booking se pehle please aik final written, all-inclusive rate WhatsApp kar dein jis mein ${
      missingEn || "sab cheezein"
    } shamil hon. Main 20% advance de sakta/sakti hoon aur baqi payment unloading ke baad. Shifting wale din koi extra charge nahi hona chahiye.`,
    ur: `السلام علیکم، ${priceText} بتانے کا شکریہ۔ بکنگ سے پہلے براہ کرم ایک حتمی تحریری اور آل انکلوسیو ریٹ وہاٹس ایپ کریں جس میں ${
      missingUr || "تمام شرائط"
    } شامل ہوں۔ میں ۲۰٪ تک ایڈوانس دے سکتا/سکتی ہوں اور باقی رقم سامان اترنے کے بعد۔ منتقلی کے دن کوئی اضافی چارج نہ ہو۔`,
  };

  return {
    originalText,
    headlinePrice,
    advancePct,
    advanceAmount,
    isVerbalOrChat,
    hasInsurance,
    included,
    trapSpans,
    hiddenAddons,
    shadowBillTotal,
    hiddenTotal,
    trapGapPct,
    riskLevel,
    counterOffer,
  };
}

export function forensicToMoverQuote(report: ForensicReport, label = "WhatsApp Quote"): MoverQuote {
  return {
    id: `scan-${Date.now()}`,
    label,
    price: report.headlinePrice ?? 0,
    advancePct: report.advancePct ?? 20,
    format: report.isVerbalOrChat ? "verbal" : "written",
    hasInsurance: report.hasInsurance,
    included: report.included,
    notes:
      report.trapSpans.length > 0
        ? `Scanned: ${report.trapSpans.length} trap phrase(s) spotted`
        : "Scanned from message",
  };
}

export const FORENSIC_STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    eyebrow: "Signature Feature",
    title: "WhatsApp Quote Forensic Scanner",
    subtitle:
      "Paste any messy English, Urdu, or Roman Urdu mover message. We highlight the exact trap phrases and calculate the real Shadow Bill.",
    placeholder:
      "Paste a mover's WhatsApp message or voice-note transcript here…",
    tryLabel: "Try a real-world example:",
    headlineLabel: "Advertised price",
    notFound: "Not found",
    advanceLabel: "Advance demanded",
    shadowLabel: "Likely Shadow Bill",
    hiddenExtra: "est. hidden extras",
    trapsTitle: "Highlighted trap phrases",
    noTraps: "No suspicious trap wording detected in this message.",
    addonsTitle: "Unpriced or excluded costs (illustrative)",
    allCovered: "All major moving items appear covered in writing.",
    counterTitle: "1-tap counter-offer reply",
    copyReply: "Copy reply",
    copied: "Copied",
    sendWa: "Reply on WhatsApp",
    addToCompare: "Add to side-by-side comparison",
    addedToast: "Added scanned quote to comparison",
    engineBadge: "Instant offline forensic parser · no data leaves your browser",
    disclaimer:
      "Shadow Bill add-ons are illustrative Pakistani market buffers to help you negotiate — not official mover prices.",
  },
  ur: {
    eyebrow: "خاص فیچر",
    title: "وہاٹس ایپ کوٹ فارینسک اسکینر",
    subtitle:
      "موور کا کوئی بھی انگریزی، اردو یا رومن اردو پیغام پیسٹ کریں۔ ہم مشکوک الفاظ نمایاں کر کے اصل ممکنہ بل (Shadow Bill) نکالتے ہیں۔",
    placeholder: "موور کا وہاٹس ایپ پیغام یہاں پیسٹ کریں…",
    tryLabel: "ایک مثال آزمائیں:",
    headlineLabel: "بتایا گیا ریٹ",
    notFound: "نہیں ملا",
    advanceLabel: "مانگا گیا ایڈوانس",
    shadowLabel: "اصل ممکنہ بل (Shadow Bill)",
    hiddenExtra: "اندازاً پوشیدہ خرچ",
    trapsTitle: "نمایاں کیے گئے خطرناک الفاظ",
    noTraps: "اس پیغام میں کوئی مشکوک جملہ نہیں ملا۔",
    addonsTitle: "الگ یا غیر واضح اخراجات (مثالی)",
    allCovered: "تمام بڑے اخراجات تحریری طور پر شامل لگتے ہیں۔",
    counterTitle: "ایک کلک جوابی پیغام",
    copyReply: "جواب کاپی کریں",
    copied: "کاپی ہو گیا",
    sendWa: "وہاٹس ایپ پر جواب دیں",
    addToCompare: "موازنہ ٹیبل میں شامل کریں",
    addedToast: "اسکین کیا گیا ریٹ موازنے میں شامل ہو گیا",
    engineBadge: "فوری آف لائن اسکینر · کوئی ڈیٹا باہر نہیں جاتا",
    disclaimer:
      "اضافی رقمیں صرف اندازے ہیں تاکہ آپ بہتر سودے بازی کر سکیں — حتمی ریٹ نہیں۔",
  },
};
