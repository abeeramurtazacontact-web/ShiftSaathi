import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : undefined))
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http:// or https:// URL" }
  );

const optionalNonEmpty = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : undefined));

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalNonEmpty,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: optionalNonEmpty,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalNonEmpty,
  NEXT_PUBLIC_ANALYTICS_ENDPOINT: optionalUrl,
  NEXT_PUBLIC_ANALYTICS_SITE_ID: optionalNonEmpty,
});

const serverEnvSchema = publicEnvSchema.extend({
  GEMINI_API_KEY: optionalNonEmpty,
  GEMINI_MODEL: optionalNonEmpty,
  IP_HASH_SALT: optionalNonEmpty,
  TURNSTILE_SECRET_KEY: optionalNonEmpty,
});

export type PublicConfig = {
  siteUrl: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  supabaseConfigured: boolean;
  turnstileSiteKey?: string;
  analyticsEndpoint?: string;
  analyticsSiteId?: string;
};

export type ServerConfig = PublicConfig & {
  geminiApiKey?: string;
  geminiModel: string;
  ipHashSalt?: string;
  turnstileSecretKey?: string;
};

function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((i) => `${i.path.join(".") || "env"}: ${i.message}`)
    .join("; ");
}

function isValidHttpUrl(v: string | undefined): v is string {
  if (!v) return false;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Validate and return public (client-safe) configuration.
 * Never exposes server secrets.
 * Unset or placeholder optional URLs degrade to unconfigured so public builds
 * and offline mode continue cleanly with bundled fallback data.
 */
export function getPublicConfig(): PublicConfig {
  const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const rawAnalyticsUrl = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT?.trim();

  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: isValidHttpUrl(rawSiteUrl) ? rawSiteUrl : undefined,
    NEXT_PUBLIC_SUPABASE_URL: isValidHttpUrl(rawSupabaseUrl)
      ? rawSupabaseUrl
      : undefined,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY:
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_ANALYTICS_ENDPOINT: isValidHttpUrl(rawAnalyticsUrl)
      ? rawAnalyticsUrl
      : undefined,
    NEXT_PUBLIC_ANALYTICS_SITE_ID: process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID,
  });

  if (!parsed.success) {
    throw new Error(`Invalid public environment configuration: ${formatIssues(parsed.error)}`);
  }

  const data = parsed.data;
  const supabaseAnonKey =
    data.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  return {
    siteUrl: data.NEXT_PUBLIC_SITE_URL || "https://shiftsaathi.com",
    supabaseUrl: data.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey,
    supabaseConfigured: Boolean(data.NEXT_PUBLIC_SUPABASE_URL && supabaseAnonKey),
    turnstileSiteKey: data.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    analyticsEndpoint: data.NEXT_PUBLIC_ANALYTICS_ENDPOINT,
    analyticsSiteId: data.NEXT_PUBLIC_ANALYTICS_SITE_ID,
  };
}

/**
 * Validate and return server configuration.
 * Must only be called in server code (Route Handlers, Server Actions, Server Components).
 * Fails fast with a clear, secret-free error message when required env values are missing or malformed.
 */
export function getServerConfig(opts?: { requireSupabase?: boolean }): ServerConfig {
  if (typeof window !== "undefined") {
    throw new Error("getServerConfig() cannot be called in the browser.");
  }

  const pub = getPublicConfig();
  if (opts?.requireSupabase && !pub.supabaseConfigured) {
    throw new Error(
      "Supabase is not configured. Set a valid NEXT_PUBLIC_SUPABASE_URL (http/https) and NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)."
    );
  }

  const parsed = serverEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: pub.siteUrl,
    NEXT_PUBLIC_SUPABASE_URL: pub.supabaseUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY:
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_ANALYTICS_ENDPOINT: pub.analyticsEndpoint,
    NEXT_PUBLIC_ANALYTICS_SITE_ID: process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL,
    IP_HASH_SALT: process.env.IP_HASH_SALT,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
  });

  if (!parsed.success) {
    throw new Error(`Invalid server environment configuration: ${formatIssues(parsed.error)}`);
  }

  return {
    ...pub,
    geminiApiKey: parsed.data.GEMINI_API_KEY,
    geminiModel: parsed.data.GEMINI_MODEL || "gemini-helium",
    ipHashSalt: parsed.data.IP_HASH_SALT,
    turnstileSecretKey: parsed.data.TURNSTILE_SECRET_KEY,
  };
}
