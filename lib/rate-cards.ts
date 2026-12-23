import fallbackCardsJson from "@/data/rate-cards.fallback.json";

export interface RateCardRow {
  id: string;
  city: string;
  vehicle: string;
  base_pkr: number;
  per_km_pkr: number;
  local_base_pkr: number;
  local_per_room_pkr: number;
  local_per_km_pkr: number;
  packing_per_room_pkr: number;
  packing_per_item_pkr: number;
  labour_base_pkr: number;
  labour_per_room_pkr: number;
  loading_base_pkr: number;
  loading_per_room_pkr: number;
  floor_charge_pkr: number;
  insurance_rate: number;
  source: string;
  effective_date: string;
  status: "active" | "draft" | "archived";
}

export interface QuoteStats {
  count: number;
  median: number | null;
  p25: number | null;
  p75: number | null;
  latest_month: string | null;
}

export type EstimateBasisKind = "real_quotes" | "rate_card" | "illustrative";

export interface EstimateBasis {
  kind: EstimateBasisKind;
  label: string;
  labelUr: string;
  quoteCount?: number;
  month?: string;
  rateCardDate?: string;
  source?: string;
}

export const MIN_QUOTES_FOR_STATS = 5;

export const FALLBACK_RATE_CARDS: RateCardRow[] =
  fallbackCardsJson as RateCardRow[];

/** Pick the best matching active rate card for a city from a list of rows. */
export function selectRateCard(
  cards: RateCardRow[],
  city: string
): RateCardRow | null {
  const active = cards.filter((c) => c.status === "active");
  if (active.length === 0) return null;

  const exact = active
    .filter((c) => c.city.toLowerCase() === city.trim().toLowerCase())
    .sort((a, b) => b.effective_date.localeCompare(a.effective_date))[0];
  if (exact) return exact;

  const wildcard = active
    .filter((c) => c.city === "*")
    .sort((a, b) => b.effective_date.localeCompare(a.effective_date))[0];
  return wildcard ?? null;
}

/** Return the bundled illustrative fallback card for a city. */
export function getFallbackRateCard(city: string): RateCardRow {
  return selectRateCard(FALLBACK_RATE_CARDS, city) ?? FALLBACK_RATE_CARDS[0];
}

/**
 * Determine the honest basis label shown on every estimate result:
 * 1. "Based on N real quotes (month)" when approved quote stats have >= 5 trimmed quotes.
 * 2. "Rate card dated X" when an active database rate card is used.
 * 3. "Illustrative" when falling back to bundled default assumptions.
 */
export function buildEstimateBasis(opts: {
  quoteStats?: QuoteStats | null;
  rateCard?: RateCardRow | null;
  rateCardFromDb?: boolean;
}): EstimateBasis {
  const stats = opts.quoteStats;
  if (
    stats &&
    stats.count >= MIN_QUOTES_FOR_STATS &&
    typeof stats.p25 === "number" &&
    typeof stats.p75 === "number" &&
    typeof stats.median === "number"
  ) {
    const monthLabel = stats.latest_month || "recent";
    return {
      kind: "real_quotes",
      label: `Based on ${stats.count} real quotes (${monthLabel})`,
      labelUr: `${stats.count} حقیقی کوٹس پر مبنی (${monthLabel})`,
      quoteCount: stats.count,
      month: monthLabel,
      source: "approved community quotes",
    };
  }

  if (opts.rateCard && opts.rateCardFromDb) {
    const dateStr = opts.rateCard.effective_date;
    return {
      kind: "rate_card",
      label: `Rate card dated ${dateStr}`,
      labelUr: `ریٹ کارڈ بتاریخ ${dateStr}`,
      rateCardDate: dateStr,
      source: opts.rateCard.source,
    };
  }

  return {
    kind: "illustrative",
    label: "Illustrative",
    labelUr: "تخمینی / مثالی",
    source: opts.rateCard?.source ?? "Illustrative bundled fallback",
    rateCardDate: opts.rateCard?.effective_date,
  };
}

/** Classify a road distance into a privacy-safe coarse band. */
export function toDistanceBand(distanceKm: number): string {
  const d = Math.max(0, Math.round(distanceKm));
  if (d <= 40) return "0-40km";
  if (d <= 150) return "41-150km";
  if (d <= 450) return "151-450km";
  if (d <= 900) return "451-900km";
  return "900km+";
}

/** Format a YYYY-MM-DD or YYYY-MM string to a readable month label. */
export function formatMonthLabel(value: string | null | undefined): string {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})/.exec(value);
  if (!match) return value;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[month] ?? ""} ${year}`.trim();
}
