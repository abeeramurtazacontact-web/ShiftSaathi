import { NextResponse } from "next/server";

import { estimateDistanceKm } from "@/lib/cities";
import {
  fetchActiveRateCard,
  fetchQuoteStats,
  insertCommunityQuote,
} from "@/lib/data";
import { estimateCost } from "@/lib/estimate";
import { logger } from "@/lib/logger";
import { toDistanceBand } from "@/lib/rate-cards";
import {
  checkRateLimit,
  extractClientIp,
  hashIp,
  isHoneypotTriggered,
  verifyTurnstileToken,
} from "@/lib/security";
import { submitQuoteSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ipHash = hashIp(extractClientIp(request.headers));

  const rl = checkRateLimit(`quotes:${ipHash}`, {
    limit: 6,
    windowMs: 10 * 60 * 1000, // 6 submissions per 10 min per hashed IP
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not read your quote submission." },
      { status: 400 }
    );
  }

  const parsed = submitQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Please check the fields and try again.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Quietly succeed for bots filling the hidden honeypot field.
  if (isHoneypotTriggered(data.website)) {
    logger.warn("quotes.honeypot_triggered");
    return NextResponse.json({
      ok: true,
      comparison: null,
      status: "received",
    });
  }

  const turnstile = await verifyTurnstileToken(data.turnstileToken, ipHash);
  if (!turnstile.ok) {
    return NextResponse.json(
      { ok: false, error: "Verification failed. Please try again." },
      { status: 400 }
    );
  }

  const distanceKm = estimateDistanceKm(data.cityFrom, data.cityTo);
  const distanceBand = data.distanceBand ?? toDistanceBand(distanceKm);

  const inserted = await insertCommunityQuote({
    city_from: data.cityFrom,
    city_to: data.cityTo,
    home_size: data.homeSize,
    distance_band: distanceBand,
    price_pkr: data.pricePkr,
    month: data.month,
    has_lift: data.hasLift,
    floors: data.floors,
    notes: data.notes,
    ip_hash: ipHash,
  });

  if (!inserted.ok) {
    return NextResponse.json(
      { ok: false, error: inserted.error || "Could not save your quote." },
      { status: 503 }
    );
  }

  // Compute immediate comparison against the current range (real quotes when >=5, else rate card / illustrative).
  const [{ card, fromDb }, quoteStats] = await Promise.all([
    fetchActiveRateCard(data.cityFrom),
    fetchQuoteStats(data.cityFrom, data.cityTo, data.homeSize),
  ]);

  const estimate = estimateCost(
    {
      fromCity: data.cityFrom,
      toCity: data.cityTo,
      moveType: data.homeSize,
      items: [],
      moveDate: `${data.month}-01`,
      distanceKm,
      floors: data.floors,
      hasElevator: data.hasLift,
      needPacking: true,
      needInsurance: false,
    },
    { rateCard: card, rateCardFromDb: fromDb, quoteStats }
  );

  const verdict =
    data.pricePkr < estimate.low
      ? "below"
      : data.pricePkr > estimate.high
        ? "above"
        : "within";
  const diffPct = Math.round(((data.pricePkr - estimate.total) / Math.max(1, estimate.total)) * 100);

  logger.info("quotes.submitted", {
    cityFrom: data.cityFrom,
    cityTo: data.cityTo,
    homeSize: data.homeSize,
    distanceBand,
    verdict,
  });

  return NextResponse.json({
    ok: true,
    status: "pending",
    comparison: {
      pricePkr: data.pricePkr,
      low: estimate.low,
      high: estimate.high,
      median: estimate.total,
      verdict,
      diffPct,
      basis: estimate.basis,
    },
  });
}
