# ShiftSaathi Data Model

All schema changes are ordered, idempotent SQL files under `supabase/migrations/`.
Every table has Row Level Security (RLS) enabled, `CHECK` constraints, targeted indexes,
and `created_at` / `updated_at` timestamps maintained by `public.set_updated_at()`.

## Tables

### `public.admins` (`0002`)
Allowlist of Supabase Auth user IDs permitted to moderate quotes, edit rate cards, view pilot mover applications, and inspect leads.
- `user_id` (`uuid`, PK → `auth.users(id)`)
- `note` (`text`, optional label)
- `created_at`, `updated_at` (`timestamptz`)
- RLS: users can only `SELECT` their own row; writes are done directly in the Supabase SQL Editor.

### `public.rate_cards` (`0002`)
Versioned city/vehicle pricing assumptions used by `estimateCost()` when fewer than 5 approved quotes exist for a corridor.
- `id` (`uuid`, PK)
- `city` (`text`, city name or `*` for default)
- `vehicle`, `base_pkr`, `per_km_pkr`, `local_base_pkr`, `local_per_room_pkr`, `local_per_km_pkr`
- `packing_per_room_pkr`, `packing_per_item_pkr`, `labour_base_pkr`, `labour_per_room_pkr`
- `loading_base_pkr`, `loading_per_room_pkr`, `floor_charge_pkr`, `insurance_rate`
- `source` (`text` — honest provenance label)
- `effective_date` (`date`)
- `status` (`active | draft | archived`)
- Indexes: `(city, status, effective_date desc)`
- RLS: public `SELECT` on `status = 'active'` only; admin-only writes.

### `public.quotes` (`0002`)
Anonymous community-submitted prices ("Share what you paid"). Stores **no name, phone, email, or raw IP**.
- `id` (`uuid`, PK)
- `city_from`, `city_to`, `home_size`, `distance_band`
- `price_pkr` (`integer`, CHECK `3000..2000000`)
- `month` (`text`, CHECK `YYYY-MM`)
- `has_lift` (`boolean`), `floors` (`0..30`), `notes` (`<= 240` chars, optional)
- `status` (`pending | approved | rejected`, forced to `pending` on anon INSERT)
- `ip_hash` (`text`, 64-char salted SHA-256 hex)
- Indexes: `(city_from, city_to, home_size, status)`, `(status, created_at desc)`, `(ip_hash, created_at desc)`
- RLS: anon `INSERT` only (`status = 'pending'`); `SELECT/UPDATE/DELETE` admin-only.

### `public.mover_applications` (`0002`)
Pilot onboarding applications submitted via `/for-movers`.
- `id` (`uuid`, PK), `company`, `city`, `services` (`text[]`), `phone`, `email`
- `status` (`new | reviewing | approved | rejected`)
- `ip_hash` (`text`, 64-char salted SHA-256 hex)
- RLS: anon `INSERT` only (`status = 'new'`); `SELECT/UPDATE` admin-only.

### `public.leads` (`0004`)
Consent-gated demand signal table.
- `id` (`uuid`, PK), `city_from`, `city_to`, `home_size`, `target_month`
- `consent` (`boolean`, default `false`)
- `contact_email`, `contact_phone` (`text`, nullable)
- CHECK constraint `leads_no_pii_without_consent`: `consent = true OR (contact_email IS NULL AND contact_phone IS NULL)`.
- RLS: anon `INSERT` only; `SELECT` admin-only.

### `public.moves` (`0001`, legacy optional saved estimates)
Retained for backward compatibility with existing Supabase projects. Owner-only RLS (`auth.uid() = user_id`). Not exposed in public navigation.

## Public RPC Functions (`0003`)

- `public.quote_stats(p_from, p_to, p_home_size default null)` — `SECURITY DEFINER`, `SET search_path = public`. Trims IQR outliers from `approved` quotes and returns `(quote_count, median_pkr, p25_pkr, p75_pkr, latest_month)` **only when count >= 5**; otherwise returns `0 / null`.
- `public.route_quote_counts()` — `SECURITY DEFINER`. Returns routes with `>= 5` approved quotes for `sitemap.xml` and indexability gating.
- `public.is_admin()` — `SECURITY DEFINER`. Checks whether `auth.uid()` exists in `public.admins`.
