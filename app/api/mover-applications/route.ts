import { NextRequest, NextResponse } from "next/server";
import { getServerConfig } from "@/lib/config";
import { insertMoverApplication } from "@/lib/data";
import { logger } from "@/lib/logger";
import {
  checkRateLimit,
  extractClientIp,
  hashIp,
  isHoneypotTriggered,
  verifyTurnstileToken,
} from "@/lib/security";
import { moverApplicationSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = moverApplicationSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid application details.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const input = parsed.data;

  // Silent honeypot trap — return 200 without persisting spam.
  if (isHoneypotTriggered(input.website)) {
    logger.info("mover_applications.honeypot_triggered");
    return NextResponse.json({ ok: true });
  }

  const cfg = getServerConfig();
  const ipHash = hashIp(extractClientIp(req.headers), cfg.ipHashSalt);
  const limit = checkRateLimit(`mover-app:${ipHash}`, {
    limit: 4,
    windowMs: 60 * 60 * 1000,
  });
  if (!limit.allowed) {
    const retryAfterSec = Math.max(1, Math.ceil((limit.resetAt - Date.now()) / 1000));
    return NextResponse.json(
      { error: "Too many applications from this connection. Please try again later." },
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

  const result = await insertMoverApplication({
    company: input.company,
    city: input.city,
    services: input.services,
    phone: input.phone,
    email: input.email,
    ip_hash: ipHash,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error ?? "Could not submit your application." },
      { status: 503 }
    );
  }

  logger.info("mover_applications.submitted", { city: input.city });
  return NextResponse.json({ ok: true }, { status: 201 });
}
