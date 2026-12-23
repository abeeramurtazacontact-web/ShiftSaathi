export type MoveType =
  | "1 Bedroom"
  | "2 Bedroom"
  | "3 Bedroom"
  | "Full House"
  | "Office";

export const MOVE_TYPES: MoveType[] = [
  "1 Bedroom",
  "2 Bedroom",
  "3 Bedroom",
  "Full House",
  "Office",
];

export interface MoveItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
}

export interface MoveInput {
  fromCity: string;
  toCity: string;
  moveType: MoveType;
  items: MoveItem[];
  moveDate: string; // ISO date (yyyy-mm-dd)
  distanceKm: number;
  floors?: number;
  hasElevator?: boolean;
  needPacking?: boolean;
  needInsurance?: boolean;
  /** original free-text description, when the user described the move */
  notes?: string;
}

export interface BreakdownLine {
  key: string;
  label: string;
  amount: number;
  description?: string;
}

export interface CostFactor {
  label: string;
  impact: "increase" | "decrease" | "neutral";
  note: string;
}

export type ConfidenceLevel = "high" | "medium" | "low";

export interface Confidence {
  level: ConfidenceLevel;
  /** 0–100 — how complete the inputs were */
  score: number;
  /** human-readable list of what would sharpen the estimate */
  missing: string[];
}

/** A single row of the (illustrative) rate card that explains the maths. */
export interface RateLine {
  key: string;
  label: string;
  rate: string;
  basis: string;
}

export interface CostEstimateBasis {
  kind: "real_quotes" | "rate_card" | "illustrative";
  label: string;
  labelUr: string;
  quoteCount?: number;
  month?: string;
  rateCardDate?: string;
  source?: string;
}

export interface CostEstimate {
  total: number;
  low: number;
  high: number;
  currency: "PKR";
  breakdown: BreakdownLine[];
  factors: CostFactor[];
  summary: string;
  source: "ai" | "model";
  /** present on freshly computed estimates; optional for older saved records */
  confidence?: Confidence;
  rateCard?: RateLine[];
  formula?: string;
  /** honest data provenance shown on every result */
  basis?: CostEstimateBasis;
}

export interface PlanSection {
  phase: string;
  items: string[];
}

export interface MoveRecord {
  id: string;
  user_id: string;
  from_city: string;
  to_city: string;
  move_type: string;
  items: MoveItem[];
  move_date: string | null;
  estimated_cost: number | null;
  cost_breakdown: {
    total?: number;
    low?: number;
    high?: number;
    lines?: BreakdownLine[];
    factors?: CostFactor[];
    summary?: string;
    source?: "ai" | "model";
    confidence?: Confidence;
    distanceKm?: number;
  } | null;
  plan: string | null;
  created_at: string;
}

export interface EstimateResult {
  estimate: CostEstimate;
  planMarkdown: string;
  /** true when the AI was unavailable and the rule-based fallback was used */
  aiOffline: boolean;
}

/** Result of parsing a free-text move description (EN / UR / Roman Urdu). */
export interface ParsedMove {
  language: "en" | "ur" | "roman";
  fromCity?: string;
  toCity?: string;
  moveType?: MoveType;
  floors?: number;
  hasElevator?: boolean;
  needPacking?: boolean;
  needInsurance?: boolean;
  itemNames: string[];
  /** what we were able to read, for display */
  matched: { label: string; value: string }[];
  /** fields we still need the user to provide */
  missing: string[];
}

export interface QuoteVerdict {
  verdict: "low" | "fair" | "high";
  quote: number;
  /** percentage positions (0–100) for the range bar */
  markerPct: number;
  fairStartPct: number;
  fairEndPct: number;
  /** signed % difference vs the most-likely estimate */
  differencePct: number;
  questions: string[];
}

export interface SaveMovePayload {
  fromCity: string;
  toCity: string;
  moveType: MoveType;
  items: MoveItem[];
  moveDate: string;
  distanceKm: number;
  estimate: CostEstimate;
  planMarkdown: string;
  /** when provided, updates an existing record instead of inserting */
  id?: string;
}

export interface ActionState {
  ok: boolean;
  error?: string;
  data?: SaveMovePayload;
  savedId?: string;
}
