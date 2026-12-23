import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getServerConfig } from "@/lib/config";
import { logger } from "@/lib/logger";
import {
  formatMonthLabel,
  getFallbackRateCard,
  selectRateCard,
  type QuoteStats,
  type RateCardRow,
} from "@/lib/rate-cards";
import { createClient } from "@/lib/supabase/server";

export interface RouteQuoteCount {
  city_from: string;
  city_to: string;
  quote_count: number;
  latest_month: string | null;
}

export interface PendingQuoteRow {
  id: string;
  city_from: string;
  city_to: string;
  home_size: string;
  distance_band: string;
  price_pkr: number;
  month: string;
  has_lift: boolean;
  floors: number;
  notes: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface MoverApplicationRow {
  id: string;
  company: string;
  city: string;
  services: string[];
  phone: string;
  email: string;
  status: "new" | "reviewing" | "approved" | "rejected";
  created_at: string;
}

/**
 * Anonymous cookie-free Supabase client for public RPC reads / rate_cards lookups.
 * Returns null when Supabase is not configured (app falls back cleanly to bundled JSON).
 */
function getPublicSupabase() {
  const cfg = getServerConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
  return createSupabaseClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Fetch the active rate card for a city from Supabase, falling back to bundled JSON. */
export async function fetchActiveRateCard(
  city: string
): Promise<{ card: RateCardRow; fromDb: boolean }> {
  try {
    const supabase = getPublicSupabase();
    if (!supabase) {
      return { card: getFallbackRateCard(city), fromDb: false };
    }

    const { data, error } = await supabase
      .from("rate_cards")
      .select(
        "id, city, vehicle, base_pkr, per_km_pkr, local_base_pkr, local_per_room_pkr, local_per_km_pkr, packing_per_room_pkr, packing_per_item_pkr, labour_base_pkr, labour_per_room_pkr, loading_base_pkr, loading_per_room_pkr, floor_charge_pkr, insurance_rate, source, effective_date, status"
      )
      .eq("status", "active")
      .in("city", [city, "*"]);

    if (error || !Array.isArray(data) || data.length === 0) {
      return { card: getFallbackRateCard(city), fromDb: false };
    }

    const picked = selectRateCard(data as RateCardRow[], city);
    if (!picked) {
      return { card: getFallbackRateCard(city), fromDb: false };
    }
    return { card: picked, fromDb: true };
  } catch {
    logger.warn("rate_cards.fetch_fallback", { city });
    return { card: getFallbackRateCard(city), fromDb: false };
  }
}

/**
 * Fetch trimmed quote stats via SECURITY DEFINER RPC `quote_stats`.
 * Returns null unless count >= 5 (enforced in SQL and checked here too).
 */
export async function fetchQuoteStats(
  fromCity: string,
  toCity: string,
  homeSize?: string | null
): Promise<QuoteStats | null> {
  try {
    const supabase = getPublicSupabase();
    if (!supabase) return null;

    const { data, error } = await supabase.rpc("quote_stats", {
      p_from: fromCity,
      p_to: toCity,
      p_home_size: homeSize ?? null,
    });

    if (error || !data) return null;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row.quote_count !== "number") return null;

    return {
      count: row.quote_count,
      median: row.median_pkr != null ? Number(row.median_pkr) : null,
      p25: row.p25_pkr != null ? Number(row.p25_pkr) : null,
      p75: row.p75_pkr != null ? Number(row.p75_pkr) : null,
      latest_month: row.latest_month ? formatMonthLabel(String(row.latest_month)) : null,
    };
  } catch {
    logger.warn("quote_stats.rpc_failed", { fromCity, toCity });
    return null;
  }
}

/** Return approved route counts via SECURITY DEFINER RPC (safe for sitemap & growth pages). */
export async function fetchRouteQuoteCounts(): Promise<RouteQuoteCount[]> {
  try {
    const supabase = getPublicSupabase();
    if (!supabase) return [];

    const { data, error } = await supabase.rpc("route_quote_counts");
    if (error || !Array.isArray(data)) return [];
    return data.map((r) => ({
      city_from: String(r.city_from),
      city_to: String(r.city_to),
      quote_count: Number(r.quote_count ?? 0),
      latest_month: r.latest_month ? String(r.latest_month) : null,
    }));
  } catch {
    return [];
  }
}

/** Insert a new anonymous community quote with status forced to 'pending'. */
export async function insertCommunityQuote(payload: {
  city_from: string;
  city_to: string;
  home_size: string;
  distance_band: string;
  price_pkr: number;
  month: string;
  has_lift: boolean;
  floors: number;
  notes?: string;
  ip_hash: string;
}): Promise<{ ok: boolean; error?: string }> {
  const supabase = getPublicSupabase();
  if (!supabase) {
    return {
      ok: false,
      error: "Quote submissions are temporarily unavailable.",
    };
  }

  const { error } = await supabase.from("quotes").insert({
    city_from: payload.city_from,
    city_to: payload.city_to,
    home_size: payload.home_size,
    distance_band: payload.distance_band,
    price_pkr: payload.price_pkr,
    month: payload.month,
    has_lift: payload.has_lift,
    floors: payload.floors,
    notes: payload.notes ?? null,
    status: "pending",
    ip_hash: payload.ip_hash,
  });

  if (error) {
    logger.error("quotes.insert_failed", { code: error.code });
    return { ok: false, error: "Could not save your quote. Please try again." };
  }
  return { ok: true };
}

/** Insert a mover pilot application (status forced to 'new'). */
export async function insertMoverApplication(payload: {
  company: string;
  city: string;
  services: string[];
  phone: string;
  email: string;
  ip_hash: string;
}): Promise<{ ok: boolean; error?: string }> {
  const supabase = getPublicSupabase();
  if (!supabase) {
    return {
      ok: false,
      error: "Applications are temporarily unavailable.",
    };
  }

  const { error } = await supabase.from("mover_applications").insert({
    company: payload.company,
    city: payload.city,
    services: payload.services,
    phone: payload.phone,
    email: payload.email,
    status: "new",
    ip_hash: payload.ip_hash,
  });

  if (error) {
    logger.error("mover_applications.insert_failed", { code: error.code });
    return {
      ok: false,
      error: "Could not submit your application. Please try again.",
    };
  }
  return { ok: true };
}

/** Insert a consent-gated mover lead. Contact fields are nulled unless consent is true. */
export async function insertLead(payload: {
  city_from: string;
  city_to: string;
  home_size: string;
  target_month?: string;
  consent: boolean;
  contact_email?: string;
  contact_phone?: string;
  ip_hash: string;
}): Promise<{ ok: boolean; error?: string }> {
  const supabase = getPublicSupabase();
  if (!supabase) {
    return { ok: false, error: "Lead capture is temporarily unavailable." };
  }

  const { error } = await supabase.from("leads").insert({
    city_from: payload.city_from,
    city_to: payload.city_to,
    home_size: payload.home_size,
    target_month: payload.target_month ?? null,
    consent: payload.consent,
    contact_email: payload.consent ? payload.contact_email || null : null,
    contact_phone: payload.consent ? payload.contact_phone || null : null,
    ip_hash: payload.ip_hash,
  });

  if (error) {
    logger.error("leads.insert_failed", { code: error.code });
    return { ok: false, error: "Could not save your request. Please try again." };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Admin data access (session-authenticated; enforced by Supabase RLS)
// ---------------------------------------------------------------------------

export async function getAdminSession(): Promise<{
  isAdmin: boolean;
  userEmail: string | null;
  configured: boolean;
}> {
  const cfg = getServerConfig();
  if (!cfg.supabaseConfigured) {
    return { isAdmin: false, userEmail: null, configured: false };
  }

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { isAdmin: false, userEmail: null, configured: true };

    const { data: adminRow } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    return {
      isAdmin: Boolean(adminRow),
      userEmail: user.email ?? null,
      configured: true,
    };
  } catch {
    return { isAdmin: false, userEmail: null, configured: true };
  }
}

export async function fetchAdminDashboardData(): Promise<{
  quotes: PendingQuoteRow[];
  rateCards: RateCardRow[];
  applications: MoverApplicationRow[];
}> {
  const supabase = createClient();

  const [quotesRes, cardsRes, appsRes] = await Promise.all([
    supabase
      .from("quotes")
      .select(
        "id, city_from, city_to, home_size, distance_band, price_pkr, month, has_lift, floors, notes, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("rate_cards")
      .select(
        "id, city, vehicle, base_pkr, per_km_pkr, local_base_pkr, local_per_room_pkr, local_per_km_pkr, packing_per_room_pkr, packing_per_item_pkr, labour_base_pkr, labour_per_room_pkr, loading_base_pkr, loading_per_room_pkr, floor_charge_pkr, insurance_rate, source, effective_date, status"
      )
      .order("effective_date", { ascending: false })
      .limit(50),
    supabase
      .from("mover_applications")
      .select("id, company, city, services, phone, email, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  return {
    quotes: (quotesRes.data ?? []) as PendingQuoteRow[],
    rateCards: (cardsRes.data ?? []) as RateCardRow[],
    applications: (appsRes.data ?? []) as MoverApplicationRow[],
  };
}
