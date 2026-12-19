import { CITIES } from "@/lib/cities";
import type { MoveType, ParsedMove } from "@/types";

/** Keyword synonyms → catalogue item names (English + Roman Urdu + Urdu). */
const ITEM_SYNONYMS: Record<string, string[]> = {
  "Sofa Set (3+2)": ["sofa", "sofa set", "couch", "صوفہ"],
  "Center / Coffee Table": ["center table", "coffee table", "centre table", "ٹیبل"],
  "TV & TV Trolley": ["tv", "television", "led", "tv trolley", "ٹی وی"],
  "Dining Table & Chairs": ["dining table", "dining", "دائننگ ٹیبل"],
  "King Bed & Mattress": ["king bed", "bed", "mattress", "palang", "bister", "پلنگ", "بستر"],
  "Wardrobe / Almari": ["wardrobe", "almari", "almirah", "cupboard", "الماری"],
  "Dressing Table": ["dressing table", "dressing", "ڈریسنگ"],
  "Bedside Tables": ["bedside", "side table"],
  "Study Table & Chair": ["study table", "study"],
  "Refrigerator": ["fridge", "refrigerator", "freezer", "فرج", "فریج"],
  "Washing Machine": ["washing machine", "washer", "واشنگ مشین"],
  "Air Conditioner": ["air conditioner", "ac", "split ac", "a.c", "اے سی"],
  "Microwave Oven": ["microwave", "oven", "مائیکرو ویو"],
  "Ceiling / Pedestal Fans": ["fan", "fans", "پنکھا"],
  "Kitchen Utensils Boxes": ["kitchen utensils", "utensils", "bartan", "برتن"],
  "Dishes & Crockery Boxes": ["dishes", "crockery", "crockerry"],
  "Clothes & Bedding Cartons": ["clothes", "bedding", "kapray", "کپڑے"],
  "Books & Files Boxes": ["books", "files", "kitab", "کتابیں"],
  "Decorative Items & Paintings": ["decoration", "decorative", "paintings", "frames"],
  "Office Desks": ["desks", "desk"],
  "Office Chairs": ["office chairs", "chairs"],
  "Filing Cabinets": ["filing cabinet", "cabinets"],
  "Computers & Printers": ["computer", "computers", "printer", "printers", "laptop"],
};

const CITY_LOOKUP: { term: string; name: string }[] = [
  ...CITIES.map((c) => ({ term: c.name.toLowerCase(), name: c.name })),
  // Common Urdu-script spellings → English city names
  ...Object.entries({
    "لاہور": "Lahore",
    "اسلام آباد": "Islamabad",
    "کراچی": "Karachi",
    "راولپنڈی": "Rawalpindi",
    "فیصل آباد": "Faisalabad",
    "ملتان": "Multan",
    "پشاور": "Peshawar",
    "کوئٹہ": "Quetta",
    "حیدرآباد": "Hyderabad",
    "گجرانوالہ": "Gujranwala",
    "سیالکوٹ": "Sialkot",
    "بہاولپور": "Bahawalpur",
    "ایبٹ آباد": "Abbottabad",
  } satisfies Record<string, string>).map(([term, name]) => ({ term, name })),
];

const URDU_RE = /[\u0600-\u06FF]/;
const ROMAN_MARKERS = [
  " se ",
  " sai ",
  " sy ",
  " say ",
  " hai ",
  " karna ",
  " ghar ",
  " saman ",
  " manzil ",
  " sey ",
  " tak ",
];

function detectLanguage(text: string): ParsedMove["language"] {
  if (URDU_RE.test(text)) return "ur";
  const padded = ` ${text.toLowerCase()} `;
  if (ROMAN_MARKERS.some((m) => padded.includes(m))) return "roman";
  return "en";
}

/** Find city mentions in order of appearance. */
function findCities(text: string): string[] {
  const lower = text.toLowerCase();
  const found: { index: number; name: string }[] = [];
  for (const city of CITY_LOOKUP) {
    const term = city.term.toLowerCase();
    const idx = lower.indexOf(term);
    if (idx === -1) continue;
    const isLatin = /^[a-z]/.test(term);
    const before = lower[idx - 1];
    const after = lower[idx + term.length];
    const boundary = (ch: string | undefined) => ch === undefined || /[^a-z]/.test(ch);
    if (!isLatin || (boundary(before) && boundary(after))) {
      found.push({ index: idx, name: city.name });
    }
  }
  found.sort((a, b) => a.index - b.index);
  // de-dupe consecutive repeats
  const out: string[] = [];
  for (const f of found) {
    if (out[out.length - 1] !== f.name) out.push(f.name);
  }
  return out;
}

function detectMoveType(text: string): MoveType | undefined {
  const t = text.toLowerCase();
  if (/(office|daftar|دفتر)/.test(t)) return "Office";
  if (/(studio|1\s*bed|one bed|ek bed|ek kamr|1 bedroom|ایک بیڈ)/.test(t)) {
    return "1 Bedroom";
  }
  if (/(4\s*bed|four bed|full house|double stor|poora ghar|4 bedroom|پورا گھر)/.test(t)) {
    return "Full House";
  }
  if (/(3\s*bed|three bed|3 bedroom|teen bed|تین بیڈ)/.test(t)) return "3 Bedroom";
  if (/(2\s*bed|two bed|2 bedroom|do bed|دو بیڈ)/.test(t)) return "2 Bedroom";
  return undefined;
}

function detectFloors(text: string): number | undefined {
  const t = text.toLowerCase();
  const m =
    t.match(/(\d+)\s*(?:st|nd|rd|th)?\s*(?:floor|manzil|منزل)/) ||
    t.match(/(?:floor|manzil|منزل)\s*(?:number|no\.?)?\s*(\d+)/);
  if (m) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n >= 0 && n <= 30) return n;
  }
  return undefined;
}

// Roman/Urdu digits → keep simple: only ASCII digits handled.

function matchItems(text: string): string[] {
  const t = text.toLowerCase();
  const matched = new Set<string>();
  for (const [name, keys] of Object.entries(ITEM_SYNONYMS)) {
    if (keys.some((k) => t.includes(k))) matched.add(name);
  }
  return Array.from(matched);
}

/**
 * Read a free-text move description (English, Urdu or Roman Urdu) and pull out
 * as much structure as possible. Everything is best-effort — anything we can't
 * read is reported in `missing` so the form can ask for it.
 */
export function parseMoveText(raw: string): ParsedMove {
  const text = (raw || "").trim();
  const language = detectLanguage(text);

  const cities = findCities(text);
  const moveType = detectMoveType(text);
  const floors = detectFloors(text);
  const t = text.toLowerCase();

  const hasElevator = /(lift|elevator|لفٹ)/.test(t) && !/(no lift|without lift|bina lift|lift nahi|لفٹ نہیں)/.test(t);
  const needPacking = /(packing|pack|پیکنگ)/.test(t);
  const needInsurance = /(insurance|insure|بیمہ)/.test(t);
  const itemNames = matchItems(text);

  const matched: { label: string; value: string }[] = [];
  if (cities[0]) matched.push({ label: "From", value: cities[0] });
  if (cities[1]) matched.push({ label: "To", value: cities[1] });
  if (moveType) matched.push({ label: "Move type", value: moveType });
  if (floors !== undefined) matched.push({ label: "Floors", value: String(floors) });
  if (/(lift|elevator|لفٹ)/.test(t)) {
    matched.push({ label: "Lift", value: hasElevator ? "Yes" : "No" });
  }
  if (itemNames.length > 0) {
    matched.push({ label: "Items", value: `${itemNames.length} recognised` });
  }

  const missing: string[] = [];
  if (!cities[0]) missing.push("from city");
  if (!cities[1]) missing.push("to city");
  if (!moveType) missing.push("home size");

  return {
    language,
    fromCity: cities[0],
    toCity: cities[1],
    moveType,
    floors,
    hasElevator: /(lift|elevator|لفٹ)/.test(t) ? hasElevator : undefined,
    needPacking: needPacking ? true : undefined,
    needInsurance: needInsurance ? true : undefined,
    itemNames,
    matched,
    missing,
  };
}

/** A realistic example, used by the "Try an example" button. */
export function buildExampleText(lang: "en" | "ur"): string {
  if (lang === "ur") {
    return "لاہور سے اسلام آباد دو بیڈ روم گھر اگلے مہینے، تیسری منزل، لفٹ نہیں، فرج، صوفہ اور پلنگ کے ساتھ۔";
  }
  return "Moving a 2 bedroom flat from Lahore to Islamabad next month, 3rd floor, no lift, with a fridge, a sofa and a king bed.";
}
