export interface CatalogItem {
  name: string;
  category: string;
}

export const ITEM_CATEGORIES: Record<string, string[]> = {
  Bedroom: [
    "King Bed & Mattress",
    "Wardrobe / Almari",
    "Dressing Table",
    "Bedside Tables",
    "Study Table & Chair",
  ],
  "Living Room": [
    "Sofa Set (3+2)",
    "Center / Coffee Table",
    "TV & TV Trolley",
    "Dining Table & Chairs",
    "Showcase / Crockery Cabinet",
  ],
  Kitchen: [
    "Refrigerator",
    "Kitchen Utensils Boxes",
    "Dishes & Crockery Boxes",
  ],
  Electronics: [
    "Washing Machine",
    "Air Conditioner",
    "Microwave Oven",
    "Ceiling / Pedestal Fans",
  ],
  Office: [
    "Office Desks",
    "Office Chairs",
    "Filing Cabinets",
    "Computers & Printers",
    "Meeting Table",
  ],
  Miscellaneous: [
    "Clothes & Bedding Cartons",
    "Books & Files Boxes",
    "Kitchenware Boxes",
    "Decorative Items & Paintings",
    "Bicycle / Sports Gear",
  ],
};

export const FLAT_CATALOG: CatalogItem[] = Object.entries(ITEM_CATEGORIES).flatMap(
  ([category, names]) => names.map((name) => ({ name, category }))
);

/** Default item set suggested for each move type. */
export const DEFAULT_ITEMS_BY_TYPE: Record<string, string[]> = {
  "1 Bedroom": [
    "King Bed & Mattress",
    "Wardrobe / Almari",
    "Sofa Set (3+2)",
    "TV & TV Trolley",
    "Refrigerator",
    "Kitchen Utensils Boxes",
    "Clothes & Bedding Cartons",
  ],
  "2 Bedroom": [
    "King Bed & Mattress",
    "Wardrobe / Almari",
    "Dressing Table",
    "Sofa Set (3+2)",
    "Center / Coffee Table",
    "TV & TV Trolley",
    "Dining Table & Chairs",
    "Refrigerator",
    "Washing Machine",
    "Air Conditioner",
    "Kitchen Utensils Boxes",
    "Clothes & Bedding Cartons",
    "Books & Files Boxes",
  ],
  "3 Bedroom": [
    "King Bed & Mattress",
    "Wardrobe / Almari",
    "Dressing Table",
    "Study Table & Chair",
    "Sofa Set (3+2)",
    "Center / Coffee Table",
    "TV & TV Trolley",
    "Dining Table & Chairs",
    "Showcase / Crockery Cabinet",
    "Refrigerator",
    "Washing Machine",
    "Air Conditioner",
    "Microwave Oven",
    "Kitchen Utensils Boxes",
    "Clothes & Bedding Cartons",
    "Books & Files Boxes",
    "Decorative Items & Paintings",
  ],
  "Full House": Object.values(ITEM_CATEGORIES)
    .flat()
    .filter((n) => n !== "Meeting Table"),
  Office: [
    "Office Desks",
    "Office Chairs",
    "Filing Cabinets",
    "Computers & Printers",
    "Meeting Table",
    "Air Conditioner",
    "Books & Files Boxes",
  ],
};
