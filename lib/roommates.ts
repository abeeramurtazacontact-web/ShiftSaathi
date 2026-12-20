import type { Lang } from "@/lib/i18n";

export type QuizOptionValue = 1 | 2 | 3;

export type QuestionId =
  | "sleep"
  | "cleanliness"
  | "guests"
  | "noise"
  | "acBills"
  | "kitchen"
  | "chores"
  | "groceries"
  | "wfh"
  | "smoking";

export interface QuizQuestion {
  id: QuestionId;
  title: { en: string; ur: string };
  category: "quiet" | "chores" | "guests" | "costs" | "dealbreakers";
  options: {
    value: QuizOptionValue;
    label: { en: string; ur: string };
  }[];
  /** Used when people differ on this question */
  frictionTitle: { en: string; ur: string };
  compromise: { en: string; ur: string };
  agreementRule: { en: string; ur: string };
}

export interface RoommateColor {
  id: string;
  label: { en: string; ur: string };
  swatchClass: string;
}

export interface RoommateProfile {
  id: string;
  nickname: string;
  colorId: string;
  answers: Partial<Record<QuestionId, QuizOptionValue>>;
}

export interface FrictionPoint {
  questionId: QuestionId;
  spread: number; // 0..2
  title: { en: string; ur: string };
  compromise: { en: string; ur: string };
  agreementRule: { en: string; ur: string };
  detail: { en: string; ur: string };
}

export interface HouseAgreement {
  chores: { en: string[]; ur: string[] };
  guests: { en: string[]; ur: string[] };
  quietHours: { en: string[]; ur: string[] };
  sharedCosts: { en: string[]; ur: string[] };
  dealBreakers: { en: string[]; ur: string[] };
}

export interface CompatibilityResult {
  profiles: RoommateProfile[];
  matrix: number[][]; // matrix[i][j] = 0..100 compatibility score
  overallScore: number;
  topFriction: FrictionPoint[];
  agreement: HouseAgreement;
}

export const ROOMMATE_COLORS: RoommateColor[] = [
  { id: "navy", label: { en: "Navy", ur: "نیوی" }, swatchClass: "bg-primary" },
  { id: "marigold", label: { en: "Marigold", ur: "گیندے کا رنگ" }, swatchClass: "bg-accent" },
  { id: "green", label: { en: "Green", ur: "سبز" }, swatchClass: "bg-success" },
  { id: "brick", label: { en: "Brick", ur: "سرخ" }, swatchClass: "bg-destructive" },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "sleep",
    title: { en: "Sleep & wake schedule", ur: "سونے اور جاگنے کا وقت" },
    category: "quiet",
    options: [
      { value: 1, label: { en: "Early bird (sleep ~10:30 PM)", ur: "جلدی سونا (رات ۱۰:۳۰)" } },
      { value: 2, label: { en: "Balanced (sleep ~12 AM)", ur: "درمیانہ (رات ۱۲ بجے)" } },
      { value: 3, label: { en: "Night owl (sleep 1:30 AM+)", ur: "دیر سے سونا (رات ۱:۳۰+)" } },
    ],
    frictionTitle: {
      en: "Opposite sleep schedules",
      ur: "سونے اور جاگنے کے مختلف اوقات",
    },
    compromise: {
      en: "Use headphones, dim lamps, and keep bedroom doors closed after 11 PM so night owls and early birds both rest.",
      ur: "رات ۱۱ بجے کے بعد ہیڈ فون اور مدھم روشنی استعمال کریں اور دروازے بند رکھیں تاکہ سب آرام سے سو سکیں۔",
    },
    agreementRule: {
      en: "Quiet hours start at 11:00 PM on weeknights (lights dimmed, headphones for videos/calls, no loud kitchen prep).",
      ur: "ہفتے کے دنوں میں رات ۱۱ بجے کے بعد خاموشی کا وقت ہوگا (مدھم روشنی، کالز اور ویڈیوز کے لیے ہیڈ فون، باورچی خانے میں شور نہیں)۔",
    },
  },
  {
    id: "cleanliness",
    title: { en: "Common-area cleanliness", ur: "مشترکہ جگہ کی صفائی" },
    category: "chores",
    options: [
      { value: 1, label: { en: "Spotless daily", ur: "روزانہ بالکل صاف" } },
      { value: 2, label: { en: "Tidy every couple of days", ur: "دو دن میں ایک بار صفائی" } },
      { value: 3, label: { en: "Relaxed / weekly reset", ur: "ہفتہ وار صفائی" } },
    ],
    frictionTitle: {
      en: "Cleanliness expectations",
      ur: "صفائی کے مختلف معیار",
    },
    compromise: {
      en: "Keep personal rooms as you like, and reset shared kitchen/lounge spaces every evening in 10 minutes.",
      ur: "اپنا کمرہ اپنی مرضی سے رکھیں، مگر مشترکہ لاؤنج اور کچن ہر شام دس منٹ میں صاف کریں۔",
    },
    agreementRule: {
      en: "Wash or stack your own dishes the same day; shared lounge & kitchen are reset every evening.",
      ur: "اپنے برتن اسی دن دھوئیں؛ مشترکہ لاؤنج اور کچن ہر شام صاف کیا جائے گا۔",
    },
  },
  {
    id: "guests",
    title: { en: "Guests & hangouts", ur: "مہمان اور دوستوں کی آمد" },
    category: "guests",
    options: [
      { value: 1, label: { en: "Rarely / ask first", ur: "بہت کم / پہلے پوچھ کر" } },
      { value: 2, label: { en: "Occasional weekends", ur: "کبھی کبھار ویک اینڈ پر" } },
      { value: 3, label: { en: "Open door often", ur: "اکثر مہمان آ سکتے ہیں" } },
    ],
    frictionTitle: {
      en: "Guest frequency",
      ur: "مہمانوں کے آنے جانے کی تعداد",
    },
    compromise: {
      en: "Give a quick WhatsApp heads-up before inviting anyone, and agree on a max overnight stay limit.",
      ur: "کسی کو بلانے سے پہلے وہاٹس ایپ پر بتائیں، اور رات ٹھہرنے کی حد طے کریں۔",
    },
    agreementRule: {
      en: "Send a heads-up before guests arrive; overnight guests require everyone's okay at least 24 hours ahead.",
      ur: "مہمان آنے سے پہلے اطلاع دیں؛ رات ٹھہرانے کے لیے کم از کم ۲۴ گھنٹے پہلے سب کی رضامندی ضروری ہے۔",
    },
  },
  {
    id: "noise",
    title: { en: "Calls, TV & music volume", ur: "کالز، ٹی وی اور میوزک کی آواز" },
    category: "quiet",
    options: [
      { value: 1, label: { en: "Quiet home preferred", ur: "پُرسکون ماحول پسند ہے" } },
      { value: 2, label: { en: "Moderate daytime noise", ur: "دن میں مناسب آواز ٹھیک ہے" } },
      { value: 3, label: { en: "Lively / speakers okay", ur: "اسپیکر اور رونق ٹھیک ہے" } },
    ],
    frictionTitle: {
      en: "Noise tolerance",
      ur: "شور برداشت کرنے کا فرق",
    },
    compromise: {
      en: "No speakers in shared spaces after 10 PM; long voice/video calls happen inside bedrooms.",
      ur: "رات ۱۰ بجے کے بعد مشترکہ جگہ پر اسپیکر نہیں چلے گا؛ لمبی کالز اپنے کمرے میں کریں۔",
    },
    agreementRule: {
      en: "Keep speakers low during work hours and switch to headphones after 10:00 PM.",
      ur: "کام کے اوقات میں آواز دھیمی رکھیں اور رات ۱۰ بجے کے بعد ہیڈ فون استعمال کریں۔",
    },
  },
  {
    id: "acBills",
    title: { en: "AC usage & electricity bill split", ur: "اے سی کا استعمال اور بجلی بل" },
    category: "costs",
    options: [
      { value: 1, label: { en: "Save power / fans mostly", ur: "بجلی کی بچت / زیادہ تر پنکھا" } },
      { value: 2, label: { en: "Moderate AC (nights/peak heat)", ur: "درمیانہ اے سی (صرف گرمی/رات)" } },
      { value: 3, label: { en: "Heavy AC comfort", ur: "زیادہ اے سی استعمال" } },
    ],
    frictionTitle: {
      en: "AC & electricity bill split",
      ur: "اے سی اور بجلی بل کی تقسیم",
    },
    compromise: {
      en: "Use sub-meters per room if possible, or agree on a fixed AC-hour budget (e.g. 26°C) before summer starts.",
      ur: "ممکن ہو تو الگ سب میٹر لگوائیں یا گرمیوں سے پہلے اے سی کے اوقات اور درجہ حرارت (۲۶°C) طے کریں۔",
    },
    agreementRule: {
      en: "Split base utilities equally by the 5th of each month; heavy AC users cover extra units or use a room sub-meter.",
      ur: "بنیادی بل ہر مہینے کی ۵ تاریخ تک برابر تقسیم ہوں؛ زیادہ اے سی استعمال کرنے والے اضافی یونٹس دیں۔",
    },
  },
  {
    id: "kitchen",
    title: { en: "Cooking & kitchen style", ur: "کھانا پکانے اور کچن کا طریقہ" },
    category: "chores",
    options: [
      { value: 1, label: { en: "Mostly order out / light tea", ur: "زیادہ تر باہر سے / صرف چائے" } },
      { value: 2, label: { en: "Cook a few times a week", ur: "ہفتے میں چند بار کھانا" } },
      { value: 3, label: { en: "Cook fresh daily", ur: "روزانہ تازہ کھانا" } },
    ],
    frictionTitle: {
      en: "Kitchen & cooking habits",
      ur: "کچن اور کھانا پکانے کی عادات",
    },
    compromise: {
      en: "Label personal shelves, wipe the stove after frying/tarka, and decide whether meals are separate or shared.",
      ur: "اپنی شیلف الگ رکھیں، تڑکے کے بعد چولہا صاف کریں، اور طے کریں کہ کھانا الگ ہوگا یا مشترکہ۔",
    },
    agreementRule: {
      en: "Wipe the stove and counter right after cooking; label personal groceries clearly.",
      ur: "کھانا پکانے کے فوراً بعد چولہا اور کاؤنٹر صاف کریں؛ ذاتی سامان پر نام لکھیں۔",
    },
  },
  {
    id: "chores",
    title: { en: "Chores & house help", ur: "گھر کے کام اور ماسی/ہیلپر" },
    category: "chores",
    options: [
      { value: 1, label: { en: "Hire shared maid/cleaner", ur: "مشترکہ ہیلپر/صفائی والا رکھیں" } },
      { value: 2, label: { en: "Mix of DIY + helper", ur: "کچھ خود اور کچھ ہیلپر" } },
      { value: 3, label: { en: "Do all chores ourselves", ur: "سارے کام خود کریں" } },
    ],
    frictionTitle: {
      en: "Chores vs. hiring help",
      ur: "خود صفائی بمقابلہ ہیلپر رکھنا",
    },
    compromise: {
      en: "Post a simple weekly rota for trash, bathroom, and sweeping — or split a helper fee equally if all agree.",
      ur: "کوڑا، باتھ روم اور جھاڑو کا ہفتہ وار روٹا لگائیں، یا سب کے اتفاق سے ہیلپر کا خرچ برابر بانٹیں۔",
    },
    agreementRule: {
      en: "Rotate shared chores weekly on Sundays (or split helper wages equally on the 1st).",
      ur: "ہر اتوار مشترکہ کام کی باری تبدیل ہوگی (یا ہیلپر کی تنخواہ یکم کو برابر دی جائے گی)۔",
    },
  },
  {
    id: "groceries",
    title: { en: "Sharing food & essentials", ur: "راشن اور ضروری اشیاء کی شراکت" },
    category: "costs",
    options: [
      { value: 1, label: { en: "Keep everything separate", ur: "سب کچھ بالکل الگ رکھیں" } },
      { value: 2, label: { en: "Share basics (water, soap, salt)", ur: "صرف بنیادی چیزیں مشترکہ" } },
      { value: 3, label: { en: "Share most groceries", ur: "زیادہ تر راشن مشترکہ" } },
    ],
    frictionTitle: {
      en: "Shared vs. separate groceries",
      ur: "مشترکہ بمقابلہ الگ راشن",
    },
    compromise: {
      en: "Pool only shared basics (drinking water, dish soap, tissue, oil/spices if cooking together) and track in one note.",
      ur: "صرف بنیادی چیزیں (پینے کا پانی، صابن، ٹشو) مشترکہ رکھیں اور حساب ایک نوٹ میں لکھیں۔",
    },
    agreementRule: {
      en: "Shared basics (water bottles, cleaning supplies, Wi-Fi) go into a monthly split pool; personal food stays separate.",
      ur: "پانی، صفائی کا سامان اور وائی فائی ماہانہ مشترکہ فنڈ سے؛ ذاتی کھانا الگ رہے گا۔",
    },
  },
  {
    id: "wfh",
    title: { en: "Work / study from home", ur: "گھر سے کام یا پڑھائی" },
    category: "quiet",
    options: [
      { value: 1, label: { en: "Mostly out at office/uni", ur: "زیادہ تر آفس / یونیورسٹی میں" } },
      { value: 2, label: { en: "Hybrid (2–3 days home)", ur: "ہائبرڈ (۲–۳ دن گھر سے)" } },
      { value: 3, label: { en: "Full-time WFH / study", ur: "مکمل گھر سے کام یا پڑھائی" } },
    ],
    frictionTitle: {
      en: "Daytime WFH / study needs",
      ur: "دن میں کام یا پڑھائی کی ضرورت",
    },
    compromise: {
      en: "Keep daytime Wi-Fi reliable and give heads-up before loud chores or meetings in the lounge.",
      ur: "دن میں انٹرنیٹ درست رکھیں اور لاؤنج میں میٹنگ یا اونچی آواز والے کام سے پہلے بتائیں۔",
    },
    agreementRule: {
      en: "Respect daytime meetings/exams — keep the lounge calm during announced calls and protect Wi-Fi uptime.",
      ur: "دن میں میٹنگز اور امتحانات کا خیال رکھیں اور لاؤنج کو پُرسکون رکھیں۔",
    },
  },
  {
    id: "smoking",
    title: { en: "Smoking / strong scents indoors", ur: "سگریٹ نوشی یا تیز خوشبو اندر" },
    category: "dealbreakers",
    options: [
      { value: 1, label: { en: "Strict no-smoking home", ur: "بالکل اجازت نہیں" } },
      { value: 2, label: { en: "Balcony / roof only", ur: "صرف بالکونی یا چھت پر" } },
      { value: 3, label: { en: "Okay indoors", ur: "اندر اجازت ہے" } },
    ],
    frictionTitle: {
      en: "Smoking & indoor air rules",
      ur: "سگریٹ نوشی اور اندر کی ہوا",
    },
    compromise: {
      en: "Make shared indoor rooms smoke-free; if anyone smokes, use only the open balcony/roof with doors shut.",
      ur: "اندر کے کمرے اسموک فری رکھیں؛ سگریٹ صرف باہر بالکونی یا چھت پر دروازہ بند کر کے۔",
    },
    agreementRule: {
      en: "No smoking or vaping inside bedrooms or lounge; outdoor balcony/roof only if agreed by all.",
      ur: "کمروں یا لاؤنج کے اندر سگریٹ نوشی ممنوع ہے؛ صرف سب کی اجازت سے بالکونی یا چھت پر۔",
    },
  },
];

export function scorePair(
  a: RoommateProfile,
  b: RoommateProfile
): number {
  let totalDiff = 0;
  let answered = 0;
  for (const q of QUIZ_QUESTIONS) {
    const va = a.answers[q.id];
    const vb = b.answers[q.id];
    if (va !== undefined && vb !== undefined) {
      totalDiff += Math.abs(va - vb);
      answered += 1;
    }
  }
  if (answered === 0) return 0;
  const maxDiff = answered * 2;
  return Math.round(((maxDiff - totalDiff) / maxDiff) * 100);
}

export function analyzeRoommates(profiles: RoommateProfile[]): CompatibilityResult {
  const n = profiles.length;
  const matrix: number[][] = Array.from({ length: n }, () => Array(n).fill(100));
  let pairSum = 0;
  let pairCount = 0;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const score = scorePair(profiles[i], profiles[j]);
      matrix[i][j] = score;
      matrix[j][i] = score;
      pairSum += score;
      pairCount += 1;
    }
  }

  const overallScore = pairCount > 0 ? Math.round(pairSum / pairCount) : 100;

  // Rank questions by maximum spread among roommates
  const scoredQuestions: FrictionPoint[] = QUIZ_QUESTIONS.map((q) => {
    const entries = profiles
      .map((p) => ({ name: p.nickname, val: p.answers[q.id] }))
      .filter((e): e is { name: string; val: QuizOptionValue } => e.val !== undefined);

    if (entries.length < 2) {
      return {
        questionId: q.id,
        spread: 0,
        title: q.frictionTitle,
        compromise: q.compromise,
        agreementRule: q.agreementRule,
        detail: { en: "", ur: "" },
      };
    }

    const vals = entries.map((e) => e.val);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const spread = max - min;

    const minNames = entries.filter((e) => e.val === min).map((e) => e.name).join(", ");
    const maxNames = entries.filter((e) => e.val === max).map((e) => e.name).join(", ");
    const minOpt = q.options.find((o) => o.value === min)?.label;
    const maxOpt = q.options.find((o) => o.value === max)?.label;

    return {
      questionId: q.id,
      spread,
      title: q.frictionTitle,
      compromise: q.compromise,
      agreementRule: q.agreementRule,
      detail: {
        en: `${minNames}: ${minOpt?.en ?? ""} vs. ${maxNames}: ${maxOpt?.en ?? ""}`,
        ur: `${minNames}: ${minOpt?.ur ?? ""} بمقابلہ ${maxNames}: ${maxOpt?.ur ?? ""}`,
      },
    };
  });

  // Always pick up to 3 biggest friction points (prefer spread > 0; sleep prioritized on tie)
  const topFriction = [...scoredQuestions]
    .filter((item) => item.spread > 0)
    .sort((a, b) => {
      if (b.spread !== a.spread) return b.spread - a.spread;
      if (a.questionId === "sleep") return -1;
      if (b.questionId === "sleep") return 1;
      return 0;
    })
    .slice(0, 3);

  const agreement: HouseAgreement = {
    chores: { en: [], ur: [] },
    guests: { en: [], ur: [] },
    quietHours: { en: [], ur: [] },
    sharedCosts: { en: [], ur: [] },
    dealBreakers: { en: [], ur: [] },
  };

  for (const q of QUIZ_QUESTIONS) {
    const spread = scoredQuestions.find((sq) => sq.questionId === q.id)?.spread ?? 0;
    const ruleEn =
      spread > 0 ? `[Compromise] ${q.agreementRule.en}` : q.agreementRule.en;
    const ruleUr =
      spread > 0 ? `[درمیانی حل] ${q.agreementRule.ur}` : q.agreementRule.ur;
    if (q.category === "chores") {
      agreement.chores.en.push(ruleEn);
      agreement.chores.ur.push(ruleUr);
    } else if (q.category === "guests") {
      agreement.guests.en.push(ruleEn);
      agreement.guests.ur.push(ruleUr);
    } else if (q.category === "quiet") {
      agreement.quietHours.en.push(ruleEn);
      agreement.quietHours.ur.push(ruleUr);
    } else if (q.category === "costs") {
      agreement.sharedCosts.en.push(ruleEn);
      agreement.sharedCosts.ur.push(ruleUr);
    } else {
      agreement.dealBreakers.en.push(ruleEn);
      agreement.dealBreakers.ur.push(ruleUr);
    }
  }

  return {
    profiles,
    matrix,
    overallScore,
    topFriction,
    agreement,
  };
}

export function buildAgreementWhatsAppText(
  result: CompatibilityResult,
  lang: Lang
): string {
  const names = result.profiles.map((p) => p.nickname).join(", ");
  const header =
    lang === "ur"
      ? `گھر کا معاہدہ (Roommate Lab)\nشرکاء: ${names}\nمطابقت اسکور: ${result.overallScore}%`
      : `House Agreement (ShiftSaathi Roommate Lab)\nHousemates: ${names}\nCompatibility: ${result.overallScore}%`;

  const sec = (title: string, lines: string[]) =>
    `\n${title}\n${lines.map((l) => `• ${l}`).join("\n")}`;

  if (lang === "ur") {
    return [
      header,
      sec("خاموشی کے اوقات", result.agreement.quietHours.ur),
      sec("صفائی اور کام", result.agreement.chores.ur),
      sec("مہمان", result.agreement.guests.ur),
      sec("مشترکہ اخراجات", result.agreement.sharedCosts.ur),
      sec("اہم شرائط", result.agreement.dealBreakers.ur),
    ].join("\n");
  }

  return [
    header,
    sec("Quiet Hours", result.agreement.quietHours.en),
    sec("Chores", result.agreement.chores.en),
    sec("Guests", result.agreement.guests.en),
    sec("Shared Costs", result.agreement.sharedCosts.en),
    sec("Deal-Breakers", result.agreement.dealBreakers.en),
  ].join("\n");
}

export const ROOMMATE_STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    badge: "Pass-the-phone · zero data stored",
    title: "Roommate Lab",
    subtitle:
      "2 to 4 future roommates answer 10 living-style questions on one phone — no names, no codes, nothing saved.",
    countLabel: "How many people?",
    nicknamePh: "Color or nickname (e.g. Blue)",
    startBtn: "Start pass-the-phone quiz",
    passTitle: "Hand the phone to",
    passSub: "No peeking! Previous answers are hidden. Nothing is saved to the internet or this phone.",
    imReady: "I'm ready — show my 10 questions",
    questionProgress: "Question",
    of: "of",
    finishPerson: "Done — pass to next",
    seeResults: "See compatibility & agreement",
    matrixTitle: "Compatibility Matrix",
    overallLabel: "Group compatibility",
    frictionTitle: "Top friction points & compromises",
    noFriction: "Remarkable match — no major clashes found across the 10 questions!",
    agreementTitle: "Auto-Built House Agreement",
    agreementSub: "Discuss, adjust, and save a copy for everyone before moving in.",
    secQuiet: "Quiet hours",
    secChores: "Chores & kitchen",
    secGuests: "Guests",
    secCosts: "Shared costs",
    secDeal: "Deal-breakers",
    whatsappBtn: "Send agreement on WhatsApp",
    printBtn: "Print agreement",
    startOver: "Clear & start over",
    safetyTitle: "Safety checklist before sharing a flat",
    s1: "Meet in a public place first (cafe, university, or office area).",
    s2: "Verify each other through mutual contacts, campus groups, or workplace links.",
    s3: "Never send original ID/CNIC photos or money to strangers before meeting.",
    s4: "Always visit the flat together and inspect the landlord/lease terms before paying.",
    legalNote: "Informal roommate guideline — not a legal tenancy contract.",
    privacyNote: "Zero data leaves or stays on this device. Refreshing wipes the quiz.",
  },
  ur: {
    badge: "ایک فون پر · کوئی ڈیٹا محفوظ نہیں",
    title: "روم میٹ لیب",
    subtitle:
      "۲ سے ۴ روم میٹس ایک ہی فون پر ۱۰ سوالات کے جواب دیں — نام، کوڈ یا اکاؤنٹ کے بغیر، کچھ بھی محفوظ نہیں ہوتا۔",
    countLabel: "کتنے لوگ ہیں؟",
    nicknamePh: "رنگ یا عرفیت (مثلاً سبز)",
    startBtn: "کوئز شروع کریں",
    passTitle: "اب فون دیں:",
    passSub: "پچھلے جوابات چھپے ہیں۔ کوئی معلومات انٹرنیٹ یا فون پر محفوظ نہیں ہوتی۔",
    imReady: "میں تیار ہوں — میرے ۱۰ سوالات دکھائیں",
    questionProgress: "سوال",
    of: "از",
    finishPerson: "مکمل — اگلے کو دیں",
    seeResults: "مطابقت اور گھر کا معاہدہ دیکھیں",
    matrixTitle: "مطابقت میٹرکس",
    overallLabel: "مجموعی مطابقت",
    frictionTitle: "اہم اختلافات اور درمیانی حل",
    noFriction: "زبردست — ۱۰ سوالات میں کوئی بڑا اختلاف نہیں ملا!",
    agreementTitle: "خودکار گھر کا معاہدہ",
    agreementSub: "منتقلی سے پہلے آپس میں بات کریں، ترمیم کریں اور سب کے پاس ایک کاپی رکھیں۔",
    secQuiet: "خاموشی کے اوقات",
    secChores: "صفائی اور باورچی خانہ",
    secGuests: "مہمان",
    secCosts: "مشترکہ اخراجات",
    secDeal: "اہم شرائط",
    whatsappBtn: "وہاٹس ایپ پر معاہدہ بھیجیں",
    printBtn: "معاہدہ پرنٹ کریں",
    startOver: "صاف کر کے دوبارہ شروع کریں",
    safetyTitle: "فلیٹ شیئر کرنے سے پہلے حفاظتی اصول",
    s1: "پہلی ملاقات کسی عوامی جگہ (کیفے، یونیورسٹی، دفتر) میں کریں۔",
    s2: "مشترکہ دوستوں، یونیورسٹی گروپ یا دفتر کے ذریعے ایک دوسرے کی تصدیق کریں۔",
    s3: "ملنے سے پہلے شناختی کارڈ کی تصویر یا رقم کبھی کسی اجنبی کو نہ بھیجیں۔",
    s4: "ادائیگی سے پہلے فلیٹ مل کر دیکھیں اور مالک مکان کی شرائط پڑھیں۔",
    legalNote: "یہ صرف آپسی رہنمائی ہے — قانونی معاہدہ نہیں۔",
    privacyNote: "کوئی ڈیٹا محفوظ نہیں ہوتا۔ صفحہ ریفریش کرتے ہی سب صاف ہو جائے گا۔",
  },
};
