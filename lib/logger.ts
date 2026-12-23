export type LogLevel = "debug" | "info" | "warn" | "error";

type Primitive = string | number | boolean | null | undefined;
export type LogMeta = Record<string, Primitive>;

/** Keys that must never appear in logs (user text, contact info, credentials, raw IPs). */
const REDACTED_KEYS = new Set([
  "notes",
  "description",
  "text",
  "message",
  "quote",
  "quotetext",
  "phone",
  "email",
  "name",
  "company",
  "contact",
  "ip",
  "rawip",
  "authorization",
  "cookie",
  "token",
  "password",
  "apikey",
  "secret",
]);

function sanitiseMeta(meta?: LogMeta): LogMeta | undefined {
  if (!meta) return undefined;
  const clean: LogMeta = {};
  for (const [key, value] of Object.entries(meta)) {
    const lower = key.toLowerCase();
    if (REDACTED_KEYS.has(lower) || lower.includes("email") || lower.includes("phone") || lower.includes("secret") || lower.includes("token")) {
      clean[key] = "[REDACTED]";
      continue;
    }
    if (typeof value === "string") {
      clean[key] = value.slice(0, 120);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export function formatLogEntry(
  level: LogLevel,
  event: string,
  meta?: LogMeta
): string {
  const payload = {
    ts: new Date().toISOString(),
    level,
    event: event.slice(0, 80),
    ...(meta ? { meta: sanitiseMeta(meta) } : {}),
  };
  return JSON.stringify(payload);
}

/**
 * Typed structured logger that strips user free-text, PII, raw IPs, and secrets.
 * Safe for production serverless logs.
 */
export const logger = {
  debug(event: string, meta?: LogMeta) {
    if (process.env.NODE_ENV === "production") return;
    console.debug(formatLogEntry("debug", event, meta));
  },
  info(event: string, meta?: LogMeta) {
    console.info(formatLogEntry("info", event, meta));
  },
  warn(event: string, meta?: LogMeta) {
    console.warn(formatLogEntry("warn", event, meta));
  },
  error(event: string, meta?: LogMeta) {
    console.error(formatLogEntry("error", event, meta));
  },
};
