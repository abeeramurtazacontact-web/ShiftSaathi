import type { Lang } from "@/lib/i18n";

export type RoomId =
  | "bedroom"
  | "lounge"
  | "kitchen"
  | "appliances"
  | "study"
  | "misc";

export interface InventoryItem {
  id: string;
  room: RoomId;
  name: string;
  nameUr: string;
  /** Matches an item name in lib/items.ts when sending to /estimate */
  estimateName?: string;
  estimateCategory?: string;
  quantity: number;
  fragile: boolean;
  needsDismantling: boolean;
  /** Illustrative box equivalents per unit (0 for large standalone furniture) */
  boxWeight: number;
}

export interface InventorySummary {
  activeItems: InventoryItem[];
  totalItemCount: number;
  uniqueLines: number;
  fragileCount: number;
  dismantlingCount: number;
  suggestedBoxes: number;
  fragileList: InventoryItem[];
  dismantleList: InventoryItem[];
}

export const ROOM_LABELS: Record<RoomId, { en: string; ur: string }> = {
  bedroom: { en: "Bedroom", ur: "بیڈ روم" },
  lounge: { en: "Lounge / Drawing Room", ur: "لاؤنج / ڈرائنگ روم" },
  kitchen: { en: "Kitchen & Dining", ur: "کچن اور ڈائننگ" },
  appliances: { en: "Appliances & Cooling", ur: "بجلی کے آلات" },
  study: { en: "Study / Office", ur: "اسٹڈی / آفس" },
  misc: { en: "Misc & Storage", ur: "متفرق سامان" },
};

export const ROOM_ORDER: RoomId[] = [
  "bedroom",
  "lounge",
  "kitchen",
  "appliances",
  "study",
  "misc",
];

export const DEFAULT_INVENTORY: InventoryItem[] = [
  // Bedroom
  {
    id: "bed-king",
    room: "bedroom",
    name: "King Bed & Mattress",
    nameUr: "کنگ بیڈ اور گدا",
    estimateName: "King Bed & Mattress",
    estimateCategory: "Bedroom",
    quantity: 1,
    fragile: false,
    needsDismantling: true,
    boxWeight: 0,
  },
  {
    id: "wardrobe",
    room: "bedroom",
    name: "Wardrobe / Almari",
    nameUr: "الماری",
    estimateName: "Wardrobe / Almari",
    estimateCategory: "Bedroom",
    quantity: 1,
    fragile: false,
    needsDismantling: true,
    boxWeight: 0,
  },
  {
    id: "dressing",
    room: "bedroom",
    name: "Dressing Table & Mirror",
    nameUr: "ڈریسنگ ٹیبل اور آئینہ",
    estimateName: "Dressing Table",
    estimateCategory: "Bedroom",
    quantity: 1,
    fragile: true,
    needsDismantling: true,
    boxWeight: 0.5,
  },
  {
    id: "bedside",
    room: "bedroom",
    name: "Bedside Tables",
    nameUr: "بیڈ سائیڈ ٹیبل",
    estimateName: "Bedside Tables",
    estimateCategory: "Bedroom",
    quantity: 2,
    fragile: false,
    needsDismantling: false,
    boxWeight: 0,
  },
  {
    id: "clothes",
    room: "bedroom",
    name: "Clothes & Bedding Cartons",
    nameUr: "کپڑوں اور بستروں کے کارٹن",
    estimateName: "Clothes & Bedding Cartons",
    estimateCategory: "Miscellaneous",
    quantity: 3,
    fragile: false,
    needsDismantling: false,
    boxWeight: 1,
  },
  // Lounge
  {
    id: "sofa",
    room: "lounge",
    name: "Sofa Set (3+2)",
    nameUr: "صوفہ سیٹ",
    estimateName: "Sofa Set (3+2)",
    estimateCategory: "Living Room",
    quantity: 1,
    fragile: false,
    needsDismantling: false,
    boxWeight: 0,
  },
  {
    id: "coffee-table",
    room: "lounge",
    name: "Center / Coffee Table",
    nameUr: "سینٹر ٹیبل",
    estimateName: "Center / Coffee Table",
    estimateCategory: "Living Room",
    quantity: 1,
    fragile: true,
    needsDismantling: false,
    boxWeight: 0,
  },
  {
    id: "tv-trolley",
    room: "lounge",
    name: "LED TV & TV Trolley",
    nameUr: "ٹی وی اور ٹرالی",
    estimateName: "TV & TV Trolley",
    estimateCategory: "Living Room",
    quantity: 1,
    fragile: true,
    needsDismantling: true,
    boxWeight: 0.5,
  },
  {
    id: "showcase",
    room: "lounge",
    name: "Showcase / Crockery Cabinet",
    nameUr: "شوکیس / کراکری الماری",
    estimateName: "Showcase / Crockery Cabinet",
    estimateCategory: "Living Room",
    quantity: 0,
    fragile: true,
    needsDismantling: true,
    boxWeight: 1,
  },
  {
    id: "rugs",
    room: "lounge",
    name: "Carpets / Rugs / Curtains",
    nameUr: "قالین اور پردے",
    estimateName: "Clothes & Bedding Cartons",
    estimateCategory: "Miscellaneous",
    quantity: 1,
    fragile: false,
    needsDismantling: false,
    boxWeight: 1,
  },
  // Kitchen
  {
    id: "dining",
    room: "kitchen",
    name: "Dining Table & Chairs",
    nameUr: "ڈائننگ ٹیبل اور کرسیاں",
    estimateName: "Dining Table & Chairs",
    estimateCategory: "Living Room",
    quantity: 1,
    fragile: false,
    needsDismantling: true,
    boxWeight: 0,
  },
  {
    id: "fridge",
    room: "kitchen",
    name: "Refrigerator",
    nameUr: "فریج",
    estimateName: "Refrigerator",
    estimateCategory: "Kitchen",
    quantity: 1,
    fragile: true,
    needsDismantling: false,
    boxWeight: 0,
  },
  {
    id: "utensils",
    room: "kitchen",
    name: "Kitchen Utensils (Pots & Pans)",
    nameUr: "برتن اور کچن کا سامان",
    estimateName: "Kitchen Utensils Boxes",
    estimateCategory: "Kitchen",
    quantity: 2,
    fragile: false,
    needsDismantling: false,
    boxWeight: 1,
  },
  {
    id: "crockery",
    room: "kitchen",
    name: "Glassware / Crockery Sets",
    nameUr: "شیشے کے برتن / کراکری",
    estimateName: "Dishes & Crockery Boxes",
    estimateCategory: "Kitchen",
    quantity: 1,
    fragile: true,
    needsDismantling: false,
    boxWeight: 1,
  },
  {
    id: "gas-cylinder",
    room: "kitchen",
    name: "Gas Stove / Empty Cylinder",
    nameUr: "چولہا / خالی سلنڈر",
    estimateName: "Kitchen Utensils Boxes",
    estimateCategory: "Kitchen",
    quantity: 0,
    fragile: false,
    needsDismantling: false,
    boxWeight: 0.5,
  },
  // Appliances
  {
    id: "ac",
    room: "appliances",
    name: "Split Air Conditioner",
    nameUr: "اسپلٹ اے سی",
    estimateName: "Air Conditioner",
    estimateCategory: "Electronics",
    quantity: 1,
    fragile: true,
    needsDismantling: true,
    boxWeight: 0.5,
  },
  {
    id: "washer",
    room: "appliances",
    name: "Washing Machine",
    nameUr: "واشنگ مشین",
    estimateName: "Washing Machine",
    estimateCategory: "Electronics",
    quantity: 1,
    fragile: false,
    needsDismantling: false,
    boxWeight: 0,
  },
  {
    id: "microwave",
    room: "appliances",
    name: "Microwave / Oven",
    nameUr: "مائیکرو ویو / اوون",
    estimateName: "Microwave Oven",
    estimateCategory: "Electronics",
    quantity: 1,
    fragile: true,
    needsDismantling: false,
    boxWeight: 1,
  },
  {
    id: "ups",
    room: "appliances",
    name: "UPS & Batteries",
    nameUr: "یو پی ایس اور بیٹریاں",
    estimateName: "Computers & Printers",
    estimateCategory: "Office",
    quantity: 0,
    fragile: true,
    needsDismantling: true,
    boxWeight: 0.5,
  },
  {
    id: "fans",
    room: "appliances",
    name: "Ceiling / Pedestal Fans",
    nameUr: "پنکھے",
    estimateName: "Ceiling / Pedestal Fans",
    estimateCategory: "Electronics",
    quantity: 2,
    fragile: false,
    needsDismantling: true,
    boxWeight: 0.5,
  },
  // Study
  {
    id: "study-table",
    room: "study",
    name: "Study Table & Chair",
    nameUr: "اسٹڈی ٹیبل اور کرسی",
    estimateName: "Study Table & Chair",
    estimateCategory: "Bedroom",
    quantity: 1,
    fragile: false,
    needsDismantling: true,
    boxWeight: 0,
  },
  {
    id: "books",
    room: "study",
    name: "Books & Files",
    nameUr: "کتابیں اور فائلیں",
    estimateName: "Books & Files Boxes",
    estimateCategory: "Miscellaneous",
    quantity: 2,
    fragile: false,
    needsDismantling: false,
    boxWeight: 1,
  },
  {
    id: "computer",
    room: "study",
    name: "Laptop / Monitor / Printer",
    nameUr: "لیپ ٹاپ / مانیٹر / پرنٹر",
    estimateName: "Computers & Printers",
    estimateCategory: "Office",
    quantity: 1,
    fragile: true,
    needsDismantling: false,
    boxWeight: 1,
  },
  // Misc
  {
    id: "decor",
    room: "misc",
    name: "Decorative Items & Paintings",
    nameUr: "سجاوٹی اشیاء اور پینٹنگز",
    estimateName: "Decorative Items & Paintings",
    estimateCategory: "Miscellaneous",
    quantity: 1,
    fragile: true,
    needsDismantling: false,
    boxWeight: 1,
  },
  {
    id: "bike",
    room: "misc",
    name: "Bicycle / Sports Gear",
    nameUr: "سائیکل / کھیل کا سامان",
    estimateName: "Bicycle / Sports Gear",
    estimateCategory: "Miscellaneous",
    quantity: 0,
    fragile: false,
    needsDismantling: false,
    boxWeight: 0,
  },
  {
    id: "water-disp",
    room: "misc",
    name: "Water Dispenser & Bottles",
    nameUr: "واٹر ڈسپنسر",
    estimateName: "Kitchenware Boxes",
    estimateCategory: "Miscellaneous",
    quantity: 0,
    fragile: true,
    needsDismantling: false,
    boxWeight: 0.5,
  },
];

export function summarizeInventory(items: InventoryItem[]): InventorySummary {
  const activeItems = items.filter((i) => i.quantity > 0);
  const totalItemCount = activeItems.reduce((sum, i) => sum + i.quantity, 0);
  const uniqueLines = activeItems.length;
  const fragileList = activeItems.filter((i) => i.fragile);
  const dismantleList = activeItems.filter((i) => i.needsDismantling);
  const fragileCount = fragileList.reduce((sum, i) => sum + i.quantity, 0);
  const dismantlingCount = dismantleList.reduce((sum, i) => sum + i.quantity, 0);

  const weightedBoxes = activeItems.reduce(
    (sum, i) => sum + i.quantity * (i.boxWeight > 0 ? i.boxWeight : 0),
    0
  );
  // Add a small buffer (2 extra boxes for essentials/fragile wrapping) when items exist.
  const suggestedBoxes =
    totalItemCount === 0 ? 0 : Math.max(2, Math.ceil(weightedBoxes + Math.ceil(fragileCount * 0.25)));

  return {
    activeItems,
    totalItemCount,
    uniqueLines,
    fragileCount,
    dismantlingCount,
    suggestedBoxes,
    fragileList,
    dismantleList,
  };
}

/** Merge inventory items into the estimate form's name -> qty map. */
export function toEstimatePrefillMap(items: InventoryItem[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const item of items) {
    if (item.quantity <= 0) continue;
    const key = item.estimateName || item.name;
    map[key] = (map[key] ?? 0) + item.quantity;
  }
  return map;
}

export function encodeInventoryForHash(items: InventoryItem[]): string {
  const map = toEstimatePrefillMap(items);
  try {
    const json = JSON.stringify(map);
    return encodeURIComponent(btoa(unescape(encodeURIComponent(json))));
  } catch {
    return "";
  }
}

export function decodeInventoryFromHash(hash: string): Record<string, number> | null {
  try {
    const match = hash.match(/inventory=([^&]+)/);
    if (!match) return null;
    const raw = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(match[1])))));
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(raw)) {
      const qty = Math.round(Number(v));
      if (k.trim() && Number.isFinite(qty) && qty > 0 && qty <= 99) {
        out[k.trim().slice(0, 60)] = qty;
      }
    }
    return Object.keys(out).length > 0 ? out : null;
  } catch {
    return null;
  }
}

export const INVENTORY_STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    badge: "No login · saved on this device",
    title: "Room-by-Room Inventory",
    subtitle:
      "Count every item, mark fragile & dismantling pieces, print a 1-page mover handover sheet, or send counts straight to the estimator.",
    illustrative:
      "Default quantities and box estimates are illustrative — edit for your home.",
    totalItems: "Total items",
    suggestedBoxes: "Suggested boxes",
    fragileItems: "Fragile items",
    dismantleItems: "Needs dismantling",
    sendToEstimate: "Send counts to Estimate",
    printSheet: "Print 1-page handover sheet",
    reset: "Reset list",
    clearCounts: "Zero all counts",
    fragile: "Fragile",
    dismantle: "Dismantle",
    addCustomTitle: "Add custom item",
    addCustomPh: "e.g. Sewing machine, Fish tank",
    addBtn: "Add",
    fragileListTitle: "Fragile list for movers",
    noFragile: "No fragile items marked yet.",
    dismantleListTitle: "Items needing dismantling",
    noDismantle: "No dismantling items marked yet.",
    sheetTitle: "Move Handover & Condition Sheet",
    sheetSub: "Fill condition at pickup and confirm together at delivery. Keep a photo of the signed sheet.",
    colRoom: "Room",
    colItem: "Item",
    colQty: "Qty",
    colMarks: "Handling",
    colCondition: "Condition (before / after)",
    signSender: "Customer Signature & Date",
    signMover: "Mover Supervisor Signature & Date",
    signPhone: "Vehicle No. / Driver Phone",
    legalNote: "Checklist for handover record — not a legal contract.",
  },
  ur: {
    badge: "اکاؤنٹ ضروری نہیں · اسی ڈیوائس پر محفوظ",
    title: "کمرے کے حساب سے سامان کی فہرست",
    subtitle:
      "ہر چیز گنیں، نازک اور کھلنے والا سامان نشان زد کریں، ایک صفحے کی ہینڈ اوور شیٹ پرنٹ کریں، یا گنتی سیدھی تخمینے میں بھیجیں۔",
    illustrative:
      "ابتدائی تعداد اور کارٹن کا اندازہ صرف مثال ہیں — اپنے گھر کے مطابق بدلیں۔",
    totalItems: "کل اشیاء",
    suggestedBoxes: "تجویز کردہ کارٹن",
    fragileItems: "نازک سامان",
    dismantleItems: "کھلنے والا سامان",
    sendToEstimate: "تخمینے میں بھیجیں",
    printSheet: "ایک صفحہ ہینڈ اوور شیٹ پرنٹ",
    reset: "دوبارہ سیٹ کریں",
    clearCounts: "سب صفر کریں",
    fragile: "نازک",
    dismantle: "کھولنا ہوگا",
    addCustomTitle: "اپنی چیز شامل کریں",
    addCustomPh: "مثلاً سلائی مشین، ایکویریم",
    addBtn: "شامل کریں",
    fragileListTitle: "موورز کے لیے نازک سامان کی فہرست",
    noFragile: "ابھی کوئی نازک چیز منتخب نہیں۔",
    dismantleListTitle: "کھلنے والے فرنیچر / آلات",
    noDismantle: "ابھی کوئی چیز منتخب نہیں۔",
    sheetTitle: "منتقلی ہینڈ اوور اور حالت شیٹ",
    sheetSub: "سامان اٹھاتے وقت حالت لکھیں اور اتارتے وقت مل کر چیک کریں۔ دستخط شدہ شیٹ کی تصویر رکھیں۔",
    colRoom: "کمرہ",
    colItem: "سامان",
    colQty: "تعداد",
    colMarks: "احتیاط",
    colCondition: "حالت (پہلے / بعد میں)",
    signSender: "کسٹمر دستخط اور تاریخ",
    signMover: "موور سپروائزر دستخط اور تاریخ",
    signPhone: "گاڑی نمبر / ڈرائیور فون",
    legalNote: "یہ صرف ریکارڈ کے لیے ہے — قانونی معاہدہ نہیں۔",
  },
};
