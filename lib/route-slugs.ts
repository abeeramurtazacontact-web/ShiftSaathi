import { CITY_NAMES } from "@/lib/cities";

export function slugifyCity(city: string): string {
  return city
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CITY_BY_SLUG = new Map<string, string>(
  CITY_NAMES.map((name) => [slugifyCity(name), name])
);

export function buildRouteSlug(fromCity: string, toCity: string): string {
  return `${slugifyCity(fromCity)}-to-${slugifyCity(toCity)}`;
}

/**
 * Parse a `/cost/[from]-to-[to]` slug back into supported Pakistani city names.
 * Returns null if the slug doesn't match two supported cities.
 */
export function parseRouteSlug(
  slug: string
): { fromCity: string; toCity: string } | null {
  if (!slug || typeof slug !== "string") return null;
  const parts = slug.toLowerCase().trim().split("-to-");
  if (parts.length !== 2) return null;
  const fromCity = CITY_BY_SLUG.get(parts[0]);
  const toCity = CITY_BY_SLUG.get(parts[1]);
  if (!fromCity || !toCity) return null;
  return { fromCity, toCity };
}

/** Core Pakistani corridors surfaced on growth pages & internal navigation. */
export const FEATURED_CORRIDORS: { fromCity: string; toCity: string }[] = [
  { fromCity: "Lahore", toCity: "Islamabad" },
  { fromCity: "Karachi", toCity: "Lahore" },
  { fromCity: "Karachi", toCity: "Islamabad" },
  { fromCity: "Islamabad", toCity: "Lahore" },
  { fromCity: "Lahore", toCity: "Karachi" },
  { fromCity: "Rawalpindi", toCity: "Lahore" },
  { fromCity: "Lahore", toCity: "Faisalabad" },
  { fromCity: "Karachi", toCity: "Hyderabad" },
  { fromCity: "Islamabad", toCity: "Peshawar" },
  { fromCity: "Multan", toCity: "Lahore" },
  { fromCity: "Karachi", toCity: "Karachi" },
  { fromCity: "Lahore", toCity: "Lahore" },
  { fromCity: "Islamabad", toCity: "Islamabad" },
];
