import crypto from "node:crypto";

/**
 * Ephemeral process-local salt used only when IP_HASH_SALT env var is unset.
 * Ensures raw IPs are never stored even in unconfigured preview deployments.
 */
const EPHEMERAL_SALT = crypto.randomBytes(32).toString("hex");

/** Extract the best-effort client IP from standard proxy headers without persisting it. */
export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

/**
 * One-way SHA-256 hash of a client IP with salt.
 * Never store or log the raw IP address.
 */
export function hashIp(rawIp: string, salt?: string): string {
  const activeSalt = salt || process.env.IP_HASH_SALT?.trim() || EPHEMERAL_SALT;
  return crypto
    .createHash("sha256")
    .update(`${activeSalt}:${rawIp.trim().toLowerCase()}`)
    .digest("hex");
}

/** Return true when a honeypot field was silently filled by a bot. */
export function isHoneypotTriggered(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

/**
 * In-memory sliding-window rate limiter keyed by hashed IP + route.
 * For multi-instance production scaling, pair with Upstash Redis or DB counting.
 */
export function checkRateLimit(
  key: string,
  opts: { limit: number; windowMs: number; now?: number }
): RateLimitResult {
  const now = opts.now ?? Date.now();
  const cutoff = now - opts.windowMs;
  const existing = buckets.get(key);
  const timestamps = (existing?.timestamps ?? []).filter((t) => t > cutoff);

  if (timestamps.length >= opts.limit) {
    const oldest = timestamps[0] ?? now;
    buckets.set(key, { timestamps });
    return {
      allowed: false,
      remaining: 0,
      resetAt: oldest + opts.windowMs,
    };
  }

  timestamps.push(now);
  buckets.set(key, { timestamps });

  // Opportunistic cleanup so memory stays bounded.
  if (buckets.size > 5000) {
    for (const [k, b] of Array.from(buckets.entries())) {
      const alive = b.timestamps.filter((t) => t > cutoff);
      if (alive.length === 0) buckets.delete(k);
      else buckets.set(k, { timestamps: alive });
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, opts.limit - timestamps.length),
    resetAt: now + opts.windowMs,
  };
}

/** Reset rate-limit buckets (used by unit tests). */
export function resetRateLimits() {
  buckets.clear();
}

/**
 * Optional Cloudflare Turnstile verification.
 * Passes cleanly when TURNSTILE_SECRET_KEY is not configured.
 */
export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIpHash?: string
): Promise<{ ok: boolean; skipped?: boolean }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return { ok: true, skipped: true };
  if (!token || token.trim().length === 0) return { ok: false };

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
    });
    if (remoteIpHash) {
      // Do not transmit raw IP unnecessarily; Turnstile works with secret + token.
      void remoteIpHash;
    }
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      }
    );
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as { success?: boolean };
    return { ok: Boolean(data.success) };
  } catch {
    return { ok: false };
  }
}

/** Validate a URL string uses only http: or https: schemes. */
export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** Reject open-redirect paths: allow only single-slash relative internal paths. */
export function sanitizeInternalPath(value: string | undefined, fallback = "/"): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}
