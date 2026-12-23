# Case Study: Turning ShiftSaathi from an Estimator into a Data-Driven Product

## Problem
House shifting in Pakistan has no published rate card. Most quotes arrive verbally over phone or WhatsApp with vague inclusions ("approx", "diesel extra", "50% advance"), leaving families, students, and renters with no reliable price anchor.

An illustrative calculator alone helps people ask better questions, but it cannot reflect real market shifts by corridor, month, or home size. The engineering goal was to turn ShiftSaathi into a **data-driven, privacy-preserving, maintainable web product** without forcing visitors to create an account or inventing fake metrics.

## Key Architectural Decisions

1. **Pure Domain Layer & Thin Data Access (`lib/`, `lib/data/index.ts`)**
   - Cost calculation, quote forensics, route slug parsing, and basis labeling live in pure TypeScript modules with zero React/Supabase imports, making them trivial to unit-test with Vitest.
   - All database reads/writes flow through `lib/data/index.ts` (server-side) or `/api/*` Route Handlers; UI components never call Supabase directly.
   - Environment variables are validated once via Zod in `lib/config.ts`, failing fast with clear, secret-free messages.

2. **Privacy-Preserving Crowd Data via RLS + `SECURITY DEFINER`**
   - Anonymous visitors can `INSERT` into `quotes` (status forced to `pending` by `CHECK` + RLS) and `mover_applications`, but **cannot `SELECT` raw rows**.
   - Public statistics come exclusively from `SECURITY DEFINER` RPC `quote_stats(p_from, p_to, p_home_size)`, which trims IQR outliers and returns `median` / `p25`–`p75` **only when `count >= 5`**.
   - Spam protection hashes IPs using SHA-256 + `IP_HASH_SALT` (never storing raw IPs), pairs a silent honeypot field with optional Cloudflare Turnstile verification, and enforces per-IP rate limits.

3. **Explicit Honesty & Basis Labeling**
   - Every estimate shows one of three honest bases:
     - `Based on N real quotes (month)` when `>= 5` approved trimmed quotes exist.
     - `Rate card dated YYYY-MM-DD` when backed by an active database rate card.
     - `Illustrative` when using bundled fallback JSON.
   - Programmatic `/cost/[from]-to-[to]` pages render `noindex` until at least 5 approved quotes exist and exclude thin pages from `sitemap.xml`.

4. **Consent-Gated Monetization Foundation**
   - `/for-movers` accepts pilot applications with zero fake logos or inflated partner claims.
   - `leads` enforces a database-level `CHECK` constraint (`leads_no_pii_without_consent`) that rejects `contact_email` and `contact_phone` whenever `consent = false`.

## Trade-Offs

- **In-memory rate limiting vs. Redis/Upstash:** `lib/security.ts` uses an in-memory sliding window limiter to keep initial deployment simple and zero-cost. Trade-off: on multi-region serverless platforms, limits reset per cold start; moving to Upstash Redis or Supabase-backed counters is the next step at higher traffic.
- **Standalone Next.js vs. full CRM:** The `/admin` console intentionally stays minimal (approve/reject quotes with outlier flags, manage rate cards, review mover applications) instead of adding heavy RBAC scaffolding.
- **Strict `>= 5` quote threshold:** Routes look sparse early on ("Not enough data yet"), which slows SEO indexing initially but prevents misleading price claims based on 1–2 noisy submissions.
- **No forced accounts:** Keeping public workflows account-free lowers friction and data liability, while reserving Supabase Auth strictly for `/admin` moderation (and optional legacy saved moves).

## Early Metrics (Placeholders — Fill Only with Real Data)

- Monthly visitors: `[N users]`
- Anonymous quotes submitted / approved: `[Q submitted / A approved]`
- Routes with `>= 5` approved quotes: `[R corridors]`
- Pilot mover applications: `[M movers]`
- Consent-gated route alerts: `[L leads]`

## What I Would Do Next

1. Replace in-memory rate limiting with a distributed store (e.g. Redis / Upstash) for multi-instance serverless consistency.
2. Add seasonal & vehicle-class stratification once corridors reach `[30+ approved quotes]`.
3. Add automated outlier digest notifications for admins when pending quotes exceed threshold.
4. Wire Turnstile keys and a privacy-friendly analytics endpoint (e.g. Plausible/Umami self-hosted) in production.
5. Run Lighthouse CI on mobile for `/` and `/estimate` on every pull request alongside Playwright Chromium smoke tests.
