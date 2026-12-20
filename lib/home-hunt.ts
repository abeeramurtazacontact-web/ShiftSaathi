import type { Lang } from "@/lib/i18n";

export type MustHaveId = "gas" | "backup" | "parking" | "transport" | "quiet";

export interface HomeHuntInput {
  city: string;
  area: string;
  budget: number;
  propertyType: string;
  mustHaves: MustHaveId[];
}

export interface SearchPhrase {
  lang: "en" | "roman";
  query: string;
  url: string;
}

export interface ShortlistEntry {
  id: string;
  title: string;
  rent: number;
  contactNote: string;
  verdict: "visit" | "maybe" | "skip";
  notes: string;
}

export const MUST_HAVES: {
  id: MustHaveId;
  en: string;
  ur: string;
  roman: string;
}[] = [
  { id: "gas", en: "Sui gas connection", ur: "سوئی گیس کنکشن", roman: "sui gas" },
  { id: "backup", en: "Backup power / UPS / solar", ur: "بیک اپ پاور / یو پی ایس / سولر", roman: "UPS ya generator" },
  { id: "parking", en: "Parking", ur: "پارکنگ", roman: "parking" },
  { id: "transport", en: "Near transport / main road", ur: "ٹرانسپورٹ / مین روڈ کے قریب", roman: "main road qareeb" },
  { id: "quiet", en: "Quiet street", ur: "پُرسکون گلی", roman: "khamosh gali" },
];

export const PROPERTY_TYPES = [
  { value: "1 bed flat", en: "1 Bedroom Flat", ur: "۱ بیڈ روم فلیٹ" },
  { value: "2 bed flat", en: "2 Bedroom Flat", ur: "۲ بیڈ روم فلیٹ" },
  { value: "3 bed portion", en: "3 Bedroom Portion", ur: "۳ بیڈ روم پورشن" },
  { value: "full house", en: "Full House", ur: "مکمل گھر" },
  { value: "shared room", en: "Shared Room / Hostel", ur: "شیئرڈ کمرہ / ہاسٹل" },
];

export const VISIT_CHECKLIST: { id: string; en: string; ur: string }[] = [
  {
    id: "water",
    en: "Water pressure & tank timing (check kitchen & bathroom taps)",
    ur: "پانی کا پریشر اور ٹینک ٹائمنگ (کچن اور باتھ روم کے نل کھولیں)",
  },
  {
    id: "gas",
    en: "Gas line & meter (ask about winter load-shedding)",
    ur: "گیس لائن اور میٹر (سردیوں کی لوڈشیڈنگ پوچھیں)",
  },
  {
    id: "damp",
    en: "Dampness, seepage & peeling paint near roof/bathrooms",
    ur: "چھت یا باتھ روم کے پاس سیم اور نمی چیک کریں",
  },
  {
    id: "wiring",
    en: "Wiring, breakers, AC points & earthing",
    ur: "وائرنگ، بریکر، اے سی پوائنٹس اور ارتھنگ",
  },
  {
    id: "backup",
    en: "Backup power setup (UPS wiring, generator hours, solar share)",
    ur: "بیک اپ پاور (یو پی ایس وائرنگ، جنریٹر اوقات، سولر)",
  },
  {
    id: "neighbours",
    en: "Neighbours, street noise, night lighting & parking fit",
    ur: "پڑوسی، گلی کا شور، رات کی روشنی اور پارکنگ",
  },
  {
    id: "rules",
    en: "Landlord rules (family/bachelor, visitors, notice period, deposit refund)",
    ur: "مالک مکان کی شرائط (فیملی/بیچلر، مہمان، نوٹس پیریڈ، ڈپازٹ واپسی)",
  },
];

export function buildSearchPhrases(input: HomeHuntInput): SearchPhrase[] {
  const city = input.city.trim() || "Lahore";
  const area = input.area.trim();
  const location = area ? `${area} ${city}` : city;
  const budgetK = input.budget > 0 ? Math.round(input.budget / 1000) : 50;
  const mustEn = input.mustHaves
    .map((id) => MUST_HAVES.find((m) => m.id === id)?.en.split("/")[0].trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");
  const mustRoman = input.mustHaves
    .map((id) => MUST_HAVES.find((m) => m.id === id)?.roman)
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");

  const enQueries = [
    `${input.propertyType} for rent in ${location} under ${budgetK}000`,
    `${input.propertyType} rent ${location} ${mustEn || "family"} owner`,
  ];
  const romanQueries = [
    `${location} mein ${input.propertyType} kiraye par ${budgetK} hazar tak`,
    `${location} ${input.propertyType} rent ${mustRoman || "gas parking"} direct owner`,
  ];

  const makeItem = (lang: "en" | "roman", query: string): SearchPhrase => ({
    lang,
    query: query.replace(/\s+/g, " ").trim(),
    url: `https://www.google.com/search?q=${encodeURIComponent(query.replace(/\s+/g, " ").trim())}`,
  });

  return [
    ...enQueries.map((q) => makeItem("en", q)),
    ...romanQueries.map((q) => makeItem("roman", q)),
  ];
}

export function buildBrokerMessages(input: HomeHuntInput): {
  en: string;
  roman: string;
  ur: string;
} {
  const place = [input.area.trim(), input.city.trim() || "Lahore"].filter(Boolean).join(", ");
  const budgetStr = `Rs ${Math.round(input.budget || 0).toLocaleString("en-PK")}`;
  const reqEn = input.mustHaves
    .map((id) => MUST_HAVES.find((m) => m.id === id)?.en)
    .filter(Boolean)
    .join(", ");
  const reqUr = input.mustHaves
    .map((id) => MUST_HAVES.find((m) => m.id === id)?.ur)
    .filter(Boolean)
    .join("، ");
  const reqRo = input.mustHaves
    .map((id) => MUST_HAVES.find((m) => m.id === id)?.roman)
    .filter(Boolean)
    .join(", ");

  return {
    en: `Assalam-o-Alaikum, I am looking for a ${input.propertyType} in ${place} with a monthly budget around ${budgetStr}.${
      reqEn ? ` Must-haves: ${reqEn}.` : ""
    } Please share verified options with exact rent, deposit, advance, and maintenance details. Thank you.`,
    roman: `Assalam-o-Alaikum, mujhe ${place} mein ${input.propertyType} chahiye, budget takreeban ${budgetStr} mahana hai.${
      reqRo ? ` Zaroori cheezein: ${reqRo}.` : ""
    } Please rent, deposit, advance aur maintenance ke sath details bhej dein. Shukriya.`,
    ur: `السلام علیکم، مجھے ${place} میں ${input.propertyType} درکار ہے، ماہانہ بجٹ تقریباً ${budgetStr} ہے۔${
      reqUr ? ` ضروری سہولیات: ${reqUr}۔` : ""
    } براہ کرم کرایہ، ڈپازٹ، ایڈوانس اور مینٹیننس کی تفصیل بھیج دیں۔ شکریہ۔`,
  };
}

export const HOME_HUNT_STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    badge: "No login · saved on this device",
    title: "Home Hunt Brief",
    subtitle:
      "Turn your budget and must-haves into ready Google search links, broker WhatsApp scripts, a visit checklist, and a local shortlist.",
    illustrative:
      "Default budget (Rs 50,000) is illustrative — edit for your city. No listings are scraped or stored.",
    city: "City",
    area: "Area / Sector (optional)",
    areaPh: "e.g. G-11, Johar Town, Gulshan",
    budget: "Max monthly rent (PKR)",
    type: "Home type",
    mustHaves: "Must-haves",
    searchesTitle: "Ready-to-use search phrases",
    openSearch: "Open search",
    brokerTitle: "Copy-ready WhatsApp message for brokers",
    copyBtn: "Copy message",
    copied: "Copied",
    waBtn: "Open in WhatsApp",
    checklistTitle: "House visit checklist",
    checklistSub: "Check these on site before paying any token or deposit.",
    shortlistTitle: "My shortlist (saved locally)",
    addTitle: "Add a place you saw",
    placeName: "Place / street note",
    placeNamePh: "e.g. G-11/2 2nd floor corner",
    placeRent: "Rent (PKR)",
    placeContact: "Broker / owner note",
    placeNotes: "Pros / cons",
    addBtn: "Add to shortlist",
    emptyShortlist: "No places added yet. Use the form above to track visits.",
    legalNote: "Checklist & templates only — not legal or brokerage advice.",
  },
  ur: {
    badge: "اکاؤنٹ ضروری نہیں · اسی ڈیوائس پر محفوظ",
    title: "گھر تلاش کرنے کا بریف",
    subtitle:
      "اپنے بجٹ اور ضروریات سے گوگل سرچ لنکس، بروکر کے لیے وہاٹس ایپ پیغام، وزٹ چیک لسٹ اور لوکل شارٹ لسٹ بنائیں۔",
    illustrative:
      "ابتدائی بجٹ (۵۰,۰۰۰ روپے) صرف مثال ہے — اپنے شہر کے مطابق بدلیں۔",
    city: "شہر",
    area: "علاقہ / سیکٹر (اختیاری)",
    areaPh: "مثلاً جی-۱۱، جوہر ٹاؤن، گلشن",
    budget: "زیادہ سے زیادہ کرایہ (روپے)",
    type: "گھر کی قسم",
    mustHaves: "ضروری سہولیات",
    searchesTitle: "تیار گوگل سرچ جملے",
    openSearch: "سرچ کھولیں",
    brokerTitle: "بروکر کے لیے وہاٹس ایپ پیغام",
    copyBtn: "پیغام کاپی کریں",
    copied: "کاپی ہو گیا",
    waBtn: "وہاٹس ایپ میں کھولیں",
    checklistTitle: "گھر دیکھنے کی چیک لسٹ",
    checklistSub: "ٹوکن یا ڈپازٹ دینے سے پہلے یہ چیزیں موقع پر چیک کریں۔",
    shortlistTitle: "میری شارٹ لسٹ (مقامی محفوظ)",
    addTitle: "دیکھا ہوا گھر شامل کریں",
    placeName: "جگہ / گلی کا نوٹ",
    placeNamePh: "مثلاً جی-۱۱/۲ دوسری منزل کارنر",
    placeRent: "کرایہ (روپے)",
    placeContact: "بروکر / مالک کا نوٹ",
    placeNotes: "اچھائی / کمی",
    addBtn: "شارٹ لسٹ میں شامل کریں",
    emptyShortlist: "ابھی کوئی گھر شامل نہیں۔",
    legalNote: "یہ صرف رہنمائی کے لیے ہے — قانونی یا بروکری مشورہ نہیں۔",
  },
};
