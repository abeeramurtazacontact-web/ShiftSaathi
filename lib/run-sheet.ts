import type { Lang } from "@/lib/i18n";

export interface RunSheetInput {
  fromCity: string;
  toCity: string;
  moveDate: string;
  startHour: number; // 0..23
  distanceKm: number;
  moveType: string;
}

export interface RunSheetStep {
  id: string;
  time: string;
  title: { en: string; ur: string };
  detail: { en: string; ur: string };
}

function formatHour(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function buildRunSheet(input: RunSheetInput): RunSheetStep[] {
  const startMin = Math.max(5, Math.min(18, input.startHour || 8)) * 60;
  const isIntercity =
    Boolean(input.fromCity && input.toCity && input.fromCity !== input.toCity) ||
    input.distanceKm > 60;
  const travelHours = isIntercity
    ? Math.max(2, Math.min(12, Math.round((input.distanceKm || 300) / 65)))
    : 1;
  const loadMinutes = /3|Full|Office/i.test(input.moveType) ? 150 : 105;

  const t1 = startMin - 45;
  const t2 = startMin;
  const t3 = startMin + 30;
  const t4 = t3 + loadMinutes;
  const t5 = t4 + travelHours * 60;
  const t6 = t5 + loadMinutes;
  const t7 = t6 + 60;

  return [
    {
      id: "prep",
      time: formatHour(t1),
      title: { en: "Final prep & valuables", ur: "آخری تیاری اور قیمتی اشیاء" },
      detail: {
        en: "Keep CNIC, lease papers, cash, jewellery, medicines & chargers with you.",
        ur: "شناختی کارڈ، معاہدے، نقدی، زیور، دوائیاں اور چارجر اپنے پاس رکھیں۔",
      },
    },
    {
      id: "arrival",
      time: formatHour(t2),
      title: { en: "Mover arrival & walk-through", ur: "موور کی آمد اور جائزہ" },
      detail: {
        en: "Confirm written price, vehicle size, fragile items, and sign handover sheet.",
        ur: "تحریری ریٹ، گاڑی کا سائز، نازک سامان چیک کریں اور ہینڈ اوور شیٹ پر دستخط کریں۔",
      },
    },
    {
      id: "loading",
      time: formatHour(t3),
      title: { en: "Loading & meter photos", ur: "لوڈنگ اور میٹر کی تصاویر" },
      detail: {
        en: "Load heavy furniture first, fragile last. Photo old electricity/gas meters before leaving.",
        ur: "بھاری فرنیچر پہلے اور نازک سامان آخر میں۔ نکلنے سے پہلے بجلی و گیس میٹر کی تصویر لیں۔",
      },
    },
    {
      id: "travel",
      time: formatHour(t4),
      title: {
        en: isIntercity
          ? `Departure & intercity travel (~${travelHours}h)`
          : "Transit to new home (~1h)",
        ur: isIntercity
          ? `روانگی اور سفر (تقریباً ${travelHours} گھنٹے)`
          : "نئے گھر کی طرف روانگی (~۱ گھنٹہ)",
      },
      detail: {
        en: "Share driver phone + truck plate with a family member. Lock old house & hand over keys.",
        ur: "ڈرائیور نمبر اور گاڑی نمبر گھر والے کو بھیجیں۔ پرانا گھر بند کر کے چابیاں دیں۔",
      },
    },
    {
      id: "unload",
      time: formatHour(t5),
      title: { en: "Unloading & room placement", ur: "ان لوڈنگ اور کمروں میں ترتیب" },
      detail: {
        en: "Direct cartons by room label. Tick off the handover sheet before paying the balance.",
        ur: "کارٹن کمرے کے حساب سے رکھوائیں۔ آخری ادائیگی سے پہلے ہینڈ اوور شیٹ چیک کریں۔",
      },
    },
    {
      id: "utilities",
      time: formatHour(t6),
      title: { en: "Utilities, water & essentials", ur: "بجلی، پانی، گیس اور ضروریات" },
      detail: {
        en: "Check water pump/tank, breakers, gas stove, UPS, internet router & new meter readings.",
        ur: "پانی کی موٹر، بریکر، گیس، یو پی ایس، انٹرنیٹ اور نئے میٹر کی ریڈنگ چیک کریں۔",
      },
    },
    {
      id: "first-night",
      time: formatHour(t7),
      title: { en: "First-night reset", ur: "پہلی رات کی سیٹنگ" },
      detail: {
        en: "Set up beds, tea/kettle, bathroom basics & change or test door locks.",
        ur: "بستر، چائے کا سامان، باتھ روم کی ضروری چیزیں لگائیں اور دروازوں کے تالے چیک کریں۔",
      },
    },
  ];
}

export function getCountdownDays(moveDate: string): number | null {
  if (!moveDate) return null;
  const target = new Date(`${moveDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function buildRunSheetShareText(
  input: RunSheetInput,
  steps: RunSheetStep[],
  lang: Lang
): string {
  const route =
    input.fromCity && input.toCity ? `${input.fromCity} → ${input.toCity}` : "Moving Day";
  const header =
    lang === "ur"
      ? `منتقلی کے دن کا شیڈول (${route}${input.moveDate ? ` · ${input.moveDate}` : ""})`
      : `Move Day Run Sheet (${route}${input.moveDate ? ` · ${input.moveDate}` : ""})`;
  const body = steps
    .map((step) => `${step.time} — ${step.title[lang]}`)
    .join("\n");
  return `${header}\n\n${body}`;
}

export const RUN_SHEET_STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    badge: "No login · prints on 1 page",
    title: "Move Day Run Sheet",
    subtitle:
      "An hour-by-hour timeline built from your move details — with countdown, checkboxes, sharing, and clean 1-page printing.",
    loadedNote: "Loaded from your last ShiftSaathi estimate",
    fromCity: "From city",
    toCity: "To city",
    moveDate: "Move date",
    startHour: "Mover arrival hour",
    distanceKm: "Distance (km)",
    moveType: "Move size",
    daysLeft: "days to go",
    today: "Moving day is today!",
    past: "Move date has passed",
    setDate: "Add a move date for countdown",
    printBtn: "Print 1-page run sheet",
    copyBtn: "Copy timeline",
    copied: "Copied",
    waBtn: "Share on WhatsApp",
    resetTicks: "Reset ticks",
    routeLabel: "Route",
    footerNote: "Times are illustrative planning guides — add buffer for traffic and weather.",
  },
  ur: {
    badge: "اکاؤنٹ ضروری نہیں · ۱ صفحے پر پرنٹ",
    title: "منتقلی کے دن کا شیڈول",
    subtitle:
      "آپ کی منتقلی کی تفصیل سے گھنٹہ وار منصوبہ — کاؤنٹ ڈاؤن، چیک باکس، شیئرنگ اور ایک صفحہ پرنٹ کے ساتھ۔",
    loadedNote: "آپ کے آخری شفت ساتھی تخمینے سے لوڈ ہوا",
    fromCity: "کہاں سے",
    toCity: "کہاں تک",
    moveDate: "منتقلی کی تاریخ",
    startHour: "موور آنے کا وقت",
    distanceKm: "فاصلہ (کلومیٹر)",
    moveType: "گھر کا سائز",
    daysLeft: "دن باقی ہیں",
    today: "آج منتقلی کا دن ہے!",
    past: "یہ تاریخ گزر چکی ہے",
    setDate: "کاؤنٹ ڈاؤن کے لیے تاریخ لکھیں",
    printBtn: "۱ صفحہ پرنٹ کریں",
    copyBtn: "شیڈول کاپی کریں",
    copied: "کاپی ہو گیا",
    waBtn: "وہاٹس ایپ پر شیئر",
    resetTicks: "نشانات صاف کریں",
    routeLabel: "راستہ",
    footerNote: "اوقات صرف رہنمائی کے لیے ہیں — ٹریفک اور موسم کا اضافی وقت رکھیں۔",
  },
};
