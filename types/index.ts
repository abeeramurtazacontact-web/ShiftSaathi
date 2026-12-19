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

export interface CostEstimate {
  total: number;
  low: number;
  high: number;
  currency: "PKR";
  breakdown: BreakdownLine[];
  factors: CostFactor[];
  summary: string;
  source: "ai" | "model";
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
  } | null;
  plan: string | null;
  created_at: string;
}

export interface EstimateResult {
  estimate: CostEstimate;
  planMarkdown: string;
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
