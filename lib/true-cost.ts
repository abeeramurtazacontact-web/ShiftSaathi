import type { Lang } from "@/lib/i18n";

export type CommuteMode =
  | "motorbike"
  | "car"
  | "bus"
  | "metro"
  | "rickshaw"
  | "walk";

export interface HomeOption {
  id: string;
  label: string;
  rent: number;
  securityDeposit: number;
  advanceMonths: number;
  maintenance: number;
  utilities: number; // gas + electricity
  backupPower: number; // UPS battery / generator / solar share
  commuteKmOneWay: number;
  commuteDaysPerMonth: number;
  commuteMode: CommuteMode;
  moveCost: number;
}

export interface HomeCostBreakdown {
  home: HomeOption;
  monthlyCommute: number;
  monthlyRecurring: number; // rent + maintenance + utilities + backupPower + commute
  realMonthlyCost: number; // monthlyRecurring + amortized moveCost/12
  upfrontCash: number; // deposit + advance rent + moveCost
  twelveMonthTotal: number; // monthlyRecurring * 12 + moveCost (excludes refundable deposit)
  twelveMonthCashOutlay: number; // twelveMonthTotal + securityDeposit
}

export interface TrueCostComparison {
  results: HomeCostBreakdown[];
  winner: HomeCostBreakdown;
  runnerUp: HomeCostBreakdown | null;
  monthlySaving: number;
  yearlySaving: number;
  commuteKmToFlip: number | null;
  explanation: { en: string; ur: string };
  flipNote: { en: string; ur: string };
}

/**
 * Illustrative per-km round-trip running cost in PKR.
 * Edit these assumptions via the UI or for your city's fuel/fare prices.
 */
export const ILLUSTRATIVE_COMMUTE_RATE_PKR_PER_KM: Record<CommuteMode, number> = {
  motorbike: 7,
  car: 26,
  bus: 8,
  metro: 6,
  rickshaw: 22,
  walk: 0,
};

export const COMMUTE_MODES: {
  id: CommuteMode;
  label: { en: string; ur: string };
}[] = [
  { id: "motorbike", label: { en: "Motorbike", ur: "موٹر سائیکل" } },
  { id: "car", label: { en: "Car", ur: "کار" } },
  { id: "rickshaw", label: { en: "Rickshaw / Ride-hail", ur: "رکشہ / رائیڈ ایپ" } },
  { id: "bus", label: { en: "Bus / Van", ur: "بس / وین" } },
  { id: "metro", label: { en: "Metro / Orange Line", ur: "میٹرو / اورنج لائن" } },
  { id: "walk", label: { en: "Walk / Remote", ur: "پیدل / گھر سے کام" } },
];

export const DEFAULT_HOMES: HomeOption[] = [
  {
    id: "home-a",
    label: "Home A",
    rent: 55000,
    securityDeposit: 110000,
    advanceMonths: 1,
    maintenance: 3500,
    utilities: 14000,
    backupPower: 3000,
    commuteKmOneWay: 4,
    commuteDaysPerMonth: 22,
    commuteMode: "car",
    moveCost: 25000,
  },
  {
    id: "home-b",
    label: "Home B",
    rent: 45000,
    securityDeposit: 90000,
    advanceMonths: 2,
    maintenance: 2500,
    utilities: 15000,
    backupPower: 4500,
    commuteKmOneWay: 18,
    commuteDaysPerMonth: 22,
    commuteMode: "car",
    moveCost: 30000,
  },
];

function safeNum(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function calculateMonthlyCommute(
  home: Pick<HomeOption, "commuteKmOneWay" | "commuteDaysPerMonth" | "commuteMode">,
  customRatePerKm?: number
): number {
  const rate =
    customRatePerKm !== undefined && Number.isFinite(customRatePerKm) && customRatePerKm >= 0
      ? customRatePerKm
      : ILLUSTRATIVE_COMMUTE_RATE_PKR_PER_KM[home.commuteMode];
  const kmPerDay = safeNum(home.commuteKmOneWay) * 2;
  const days = Math.min(31, safeNum(home.commuteDaysPerMonth));
  return Math.round(kmPerDay * days * rate);
}

export function calculateHomeCost(home: HomeOption): HomeCostBreakdown {
  const rent = safeNum(home.rent);
  const deposit = safeNum(home.securityDeposit);
  const advanceMonths = Math.min(24, safeNum(home.advanceMonths));
  const maintenance = safeNum(home.maintenance);
  const utilities = safeNum(home.utilities);
  const backupPower = safeNum(home.backupPower);
  const moveCost = safeNum(home.moveCost);

  const monthlyCommute = calculateMonthlyCommute(home);
  const monthlyRecurring = Math.round(
    rent + maintenance + utilities + backupPower + monthlyCommute
  );
  const realMonthlyCost = Math.round(monthlyRecurring + moveCost / 12);
  const upfrontCash = Math.round(deposit + rent * advanceMonths + moveCost);
  const twelveMonthTotal = Math.round(monthlyRecurring * 12 + moveCost);
  const twelveMonthCashOutlay = Math.round(twelveMonthTotal + deposit);

  return {
    home,
    monthlyCommute,
    monthlyRecurring,
    realMonthlyCost,
    upfrontCash,
    twelveMonthTotal,
    twelveMonthCashOutlay,
  };
}

function formatShortPKR(n: number): string {
  return `Rs ${Math.round(n).toLocaleString("en-PK")}`;
}

export function compareHomes(homes: HomeOption[]): TrueCostComparison {
  const validHomes = homes.length > 0 ? homes : DEFAULT_HOMES;
  const results = validHomes.map(calculateHomeCost);
  const sorted = [...results].sort((a, b) => a.twelveMonthTotal - b.twelveMonthTotal);
  const winner = sorted[0];
  const runnerUp = sorted[1] ?? null;

  const monthlySaving = runnerUp
    ? Math.max(0, runnerUp.realMonthlyCost - winner.realMonthlyCost)
    : 0;
  const yearlySaving = runnerUp
    ? Math.max(0, runnerUp.twelveMonthTotal - winner.twelveMonthTotal)
    : 0;

  // How many extra one-way km on the winner would flip the 12-month ranking?
  const winnerRate = ILLUSTRATIVE_COMMUTE_RATE_PKR_PER_KM[winner.home.commuteMode];
  const winnerDays = Math.min(31, safeNum(winner.home.commuteDaysPerMonth));
  const yearlyCostPerOneWayKm = winnerRate * 2 * winnerDays * 12;

  let commuteKmToFlip: number | null = null;
  if (runnerUp && yearlySaving > 0 && yearlyCostPerOneWayKm > 0) {
    commuteKmToFlip = Math.ceil(yearlySaving / yearlyCostPerOneWayKm);
  }

  let explanationEn = `${winner.home.label} is the cheapest option at ${formatShortPKR(
    winner.realMonthlyCost
  )}/month real cost.`;
  let explanationUr = `${winner.home.label} اصل ماہانہ خرچ ${formatShortPKR(
    winner.realMonthlyCost
  )} کے ساتھ سب سے سستا آپشن ہے۔`;

  if (runnerUp) {
    if (yearlySaving === 0) {
      explanationEn = `${winner.home.label} and ${runnerUp.home.label} cost the same over 12 months (${formatShortPKR(
        winner.twelveMonthTotal
      )}). Pick based on upfront cash and comfort.`;
      explanationUr = `${winner.home.label} اور ${runnerUp.home.label} کا بارہ ماہ کا خرچ برابر (${formatShortPKR(
        winner.twelveMonthTotal
      )}) ہے۔ پیشگی رقم اور سہولت دیکھ کر فیصلہ کریں۔`;
    } else {
      const rentDiff = winner.home.rent - runnerUp.home.rent;
      const driverEn =
        rentDiff > 0
          ? ` Even though its rent is ${formatShortPKR(rentDiff)} higher, lower extras and commute make it cheaper overall.`
          : ` Lower rent plus running costs keep it ahead over the year.`;
      const driverUr =
        rentDiff > 0
          ? ` اگرچہ اس کا کرایہ ${formatShortPKR(rentDiff)} زیادہ ہے، مگر کم اضافی اخراجات اور سفر کی وجہ سے یہ مجموعی طور پر سستا ہے۔`
          : ` کم کرایہ اور روزمرہ اخراجات اسے سال بھر سستا رکھتے ہیں۔`;

      explanationEn = `${winner.home.label} beats ${runnerUp.home.label} by ${formatShortPKR(
        monthlySaving
      )}/month (${formatShortPKR(yearlySaving)} over 12 months, excluding refundable deposit).${driverEn}`;
      explanationUr = `${winner.home.label} بارہ ماہ میں ${runnerUp.home.label} سے ${formatShortPKR(
        yearlySaving
      )} (ماہانہ ${formatShortPKR(
        monthlySaving
      )}) سستا ہے (واپس ملنے والی سیکیورٹی ڈپازٹ الگ ہے)۔${driverUr}`;
    }
  }

  let flipEn = "Add a second home to see what would change the winner.";
  let flipUr = "موازنے کے لیے دوسرا گھر شامل کریں۔";
  if (runnerUp && yearlySaving > 0) {
    const rentFlip = Math.ceil(yearlySaving / 12);
    if (commuteKmToFlip !== null) {
      flipEn = `${runnerUp.home.label} would overtake ${winner.home.label} if ${winner.home.label}'s monthly costs rose by ${formatShortPKR(
        rentFlip
      )}, or its one-way commute grew by about ${commuteKmToFlip} km.`;
      flipUr = `اگر ${winner.home.label} کا ماہانہ خرچ ${formatShortPKR(
        rentFlip
      )} بڑھ جائے یا یک طرفہ سفر تقریباً ${commuteKmToFlip} کلومیٹر بڑھ جائے تو ${runnerUp.home.label} سستا ہو جائے گا۔`;
    } else {
      flipEn = `${runnerUp.home.label} would overtake ${winner.home.label} if ${winner.home.label}'s monthly costs rose by ${formatShortPKR(
        rentFlip
      )} (or upfront move cost increased by ${formatShortPKR(yearlySaving)}).`;
      flipUr = `اگر ${winner.home.label} کا ماہانہ خرچ ${formatShortPKR(
        rentFlip
      )} بڑھ جائے تو ${runnerUp.home.label} سستا ہو جائے گا۔`;
    }
  } else if (runnerUp) {
    flipEn = "Even a small change in rent, utilities, or commute distance would break the tie.";
    flipUr = "کرایہ، بل یا سفر کے فاصلے میں معمولی تبدیلی سے بھی فیصلہ بدل جائے گا۔";
  }

  return {
    results,
    winner,
    runnerUp,
    monthlySaving,
    yearlySaving,
    commuteKmToFlip,
    explanation: { en: explanationEn, ur: explanationUr },
    flipNote: { en: flipEn, ur: flipUr },
  };
}

export const TRUE_COST_STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    badge: "No login · saved on this device",
    title: "True Cost of a Home",
    subtitle:
      "Compare up to 3 homes beyond rent — include deposits, bills, backup power, commute, and moving cost.",
    illustrative:
      "Default numbers and commute rates (motorbike Rs 7/km, car Rs 26/km, rickshaw Rs 22/km, bus Rs 8/km, metro Rs 6/km) are illustrative — edit for your city.",
    addHome: "Add home",
    removeHome: "Remove",
    resetDefaults: "Reset example",
    shareLink: "Copy comparison link",
    linkCopied: "Comparison link copied",
    winnerBadge: "Best value",
    homeLabel: "Home name",
    rent: "Monthly rent (PKR)",
    deposit: "Security deposit (refundable)",
    advanceMonths: "Advance rent (months)",
    maintenance: "Maintenance / society fee",
    utilities: "Gas & electricity (est./mo)",
    backupPower: "Backup power / UPS / gen",
    commuteKm: "One-way commute (km)",
    commuteDays: "Commute days / month",
    commuteMode: "Commute mode",
    moveCost: "One-time move cost",
    estMonthlyCommute: "Est. monthly commute",
    realMonthly: "Real monthly cost",
    upfrontCash: "Upfront cash needed",
    twelveMonth: "12-month total cost",
    twelveMonthHint: "Includes recurring costs + move cost. Refundable deposit shown separately in upfront cash.",
    summaryTitle: "Plain-words verdict",
    whatChangesTitle: "What would change it",
    storageNote: "Saved locally in your browser only. Nothing is uploaded.",
    legalNote: "For planning only — not financial or legal advice.",
  },
  ur: {
    badge: "اکاؤنٹ ضروری نہیں · اسی ڈیوائس پر محفوظ",
    title: "گھر کا اصل خرچ",
    subtitle:
      "صرف کرایہ نہیں بلکہ ڈپازٹ، بل، بیک اپ پاور، روزانہ سفر اور منتقلی کا خرچ ملا کر ۳ گھروں کا موازنہ کریں۔",
    illustrative:
      "ابتدائی نمبر اور سفر کے ریٹ (موٹر سائیکل ۷، کار ۲۶، رکشہ ۲۲، بس ۸، میٹرو ۶ روپے/کلومیٹر) صرف مثال ہیں — اپنے شہر کے مطابق بدلیں۔",
    addHome: "گھر شامل کریں",
    removeHome: "ہٹائیں",
    resetDefaults: "مثال دوبارہ لائیں",
    shareLink: "موازنہ لنک کاپی کریں",
    linkCopied: "لنک کاپی ہو گیا",
    winnerBadge: "بہترین انتخاب",
    homeLabel: "گھر کا نام",
    rent: "ماہانہ کرایہ (روپے)",
    deposit: "سیکیورٹی ڈپازٹ (واپس ملنے والی)",
    advanceMonths: "ایڈوانس کرایہ (مہینے)",
    maintenance: "مینٹیننس / سوسائٹی فیس",
    utilities: "گیس اور بجلی (ماہانہ اندازہ)",
    backupPower: "بیک اپ پاور / یو پی ایس / جنریٹر",
    commuteKm: "یک طرفہ سفر (کلومیٹر)",
    commuteDays: "مہینے میں سفر کے دن",
    commuteMode: "سفر کا ذریعہ",
    moveCost: "منتقلی کا یکمشت خرچ",
    estMonthlyCommute: "ماہانہ سفر کا اندازہ",
    realMonthly: "اصل ماہانہ خرچ",
    upfrontCash: "شروع میں درکار رقم",
    twelveMonth: "۱۲ ماہ کا کل خرچ",
    twelveMonthHint: "اس میں ماہانہ اخراجات اور منتقلی شامل ہیں۔ واپس ملنے والا ڈپازٹ شروع کی رقم میں الگ ہے۔",
    summaryTitle: "آسان الفاظ میں فیصلہ",
    whatChangesTitle: "کون سی تبدیلی نتیجہ بدل دے گی",
    storageNote: "یہ ڈیٹا صرف آپ کے براؤزر میں محفوظ ہوتا ہے۔",
    legalNote: "یہ صرف منصوبہ بندی کے لیے ہے — مالی یا قانونی مشورہ نہیں۔",
  },
};
