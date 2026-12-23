import { NextRequest, NextResponse } from "next/server";
import { getServerConfig } from "@/lib/config";
import { insertLead } from "@/lib/data";
import { logger } from "@/lib/logger";
import {
  checkRateLimit,
  extractClientIp,
  hashIp,
  isHoneypotTriggered,
  verifyTurnstileToken,
} from "@/lib/security";
import { leadSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid request.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const input = parsed.data;

  // Silent honeypot trap.
  if (isHoneypotTriggered(input.website)) {
    logger.info("leads.honeypot_triggered");
    return NextResponse.json({ ok: true });
  }

  const cfg = getServerConfig();
  const ipHash = hashIp(extractClientIp(req.headers), cfg.ipHashSalt);
  const limit = checkRateLimit(`lead:${ipHash}`, {
    limit: 6,
    windowMs: 60 * 60 * 1000,
  });
  if (!limit.allowed) {
    const retryAfterSec = Math.max(1, Math.ceil((limit.resetAt - Date.now()) / 1000));
    return NextResponse.json(
      { error: "Too many requests from this connection. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
    );
  }

  const turnstile = await verifyTurnstileToken(input.turnstileToken, ipHash);
  if (!turnstile.ok) {
    return NextResponse.json(
      { error: "Human verification failed. Please retry." },
      { status: 400 }
    );
  }

  const result = await insertLead({
    city_from: input.cityFrom,
    city_to: input.cityTo,
    home_size: input.homeSize,
    target_month: input.targetMonth,
    consent: input.consent,
    contact_email: input.consent ? input.contactEmail || undefined : undefined,
    contact_phone: input.consent ? input.contactPhone || undefined : undefined,
    ip_hash: ipHash,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error ?? "Could not save your request." },
      { status: 503 }
    );
  }

  logger.info("leads.submitted", {
    cityFrom: input.cityFrom,
    cityTo: input.cityTo,
    consent: input.consent,
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
