# ShiftSaathi

**Know what your move in Pakistan should cost — before you haggle.**

ShiftSaathi is a bilingual (English + Urdu RTL) house-shifting cost estimator, WhatsApp quote forensic scanner, and anonymous real-quote benchmark built for Pakistani households. Every public tool works with **no account, name, or phone required**.

---

## The Problem

Moving prices across Pakistan rarely come with a published rate card. Quotes arrive verbally over phone or WhatsApp with vague clauses ("approx", "diesel extra", "50% advance"), leaving families, students, and renters without a price anchor.

ShiftSaathi solves this in two steps:
1. Give households an instant, honest PKR range and red-flag scanner **before** they negotiate.
2. Crowdsource anonymous, moderated quotes so corridors graduate from clearly labeled **Illustrative** baselines to **real trimmed ranges (`>= 5` approved quotes)**.

## Architecture

```mermaid
flowchart TD
  U[Browser — Public User\nNo account required] --> P[Next.js App Router\n/, /estimate, /cost/slug, /share-quote, /for-movers]
  A[Browser — Admin] --> AD[/admin\nSupabase Auth + admins allowlist]

  P --> API[Route Handlers\n/api/plan, /api/quotes, /api/mover-applications, /api/leads, /health]
  AD --> AAPI[Admin API Routes\n/api/admin/quotes, rate-cards, applications]

  API --> VAL[Zod Validation + Honeypot\nHashed-IP Rate Limit + Optional Turnstile]
  VAL --> LIB[Pure Domain Layer in lib/\nestimate, rate-cards, quote-forensic, route-slugs]
  VAL --> DAL[Thin Data Access Layer\nlib/data/index.ts]
  AAPI --> DAL

  DAL --> SB[(Supabase PostgreSQL + RLS)]
  DAL -. Fallback when offline .-> FB[data/rate-cards.fallback.json]
  API -. Optional narration .-> GEM[Gemini API via @google/genai]

  SB --> RPC[SECURITY DEFINER RPC\nquote_stats & route_quote_counts\nIQR outlier trim, >= 5 threshold]
```

## Core Features

- **Move Cost Estimator (`/estimate`)** — deterministic PKR range + breakdown, backed by active DB `rate_cards` with bundled JSON fallback. Every result labels its exact basis: `Based on N real quotes (month)`, `Rate card dated YYYY-MM-DD`, or `Illustrative`.
- **WhatsApp Quote Forensic Scanner (`/quote-coach` & home hero)** — scans English, Urdu, and Roman Urdu quotes for trap phrases, computes an illustrative Shadow Bill, and generates copy-ready counter-offers.
- **Share What You Paid (`/share-quote`)** — 30-second anonymous quote submission (no name/phone), returning instant comparison against the current range.
- **Programmatic Route Guides (`/cost/[from]-to-[to]`)** — shows real p25–p75 range, median, sample size, and FAQ when `>= 5` approved quotes exist; shows an honest `"Not enough data yet"` notice and sets `noindex` when `< 5`.
- **Admin Moderation Console (`/admin`)** — protected by Supabase Auth + `public.admins` RLS allowlist to approve/reject quotes (with outlier flags), publish active rate cards, and review mover pilot applications.
- **Mover Pilot (`/for-movers`)** — honest early-pilot onboarding with zero fake logos/numbers, plus consent-gated route alerts (`/api/leads`).
- **More Tools (local-only, no account):** True Cost (`/true-cost`), Room-by-Room Inventory (`/inventory`), Roommate Lab (`/roommates`, stores nothing), Home Hunt (`/home-hunt`), and Move Day Run Sheet (`/run-sheet`).

## Data Model

See [`docs/data-model.md`](docs/data-model.md) for full column specs, constraints, and indexes. Migrations in [`supabase/migrations/`](supabase/migrations/) are ordered and idempotent:

1. `0001_initial_moves.sql` — `moves` table + owner RLS + `set_updated_at()` trigger
2. `0002_rate_cards_quotes_admins.sql` — `admins`, `is_admin()`, `rate_cards`, `quotes`, `mover_applications` + strict RLS
3. `0003_quote_stats_rpc.sql` — `SECURITY DEFINER` `quote_stats()` (IQR outlier trim, `count >= 5`) & `route_quote_counts()`
4. `0004_leads.sql` — consent-gated `leads` table with `leads_no_pii_without_consent` `CHECK` constraint
5. _(Optional local/dev only)_ `supabase/seed.sql` — clearly labeled `ILLUSTRATIVE_SEED` rate cards

## Security & Privacy Model

- **Zero raw PII by default:** public tools need no account; `quotes` stores no name, phone, or email; `leads` rejects contact info at the database level unless `consent = true`.
- **Hashed IPs only:** server-side rate limiting uses SHA-256 with `IP_HASH_SALT` and immediately discards raw IPs.
- **Anti-spam:** Zod server validation, hidden honeypot field on all public write routes, and optional Cloudflare Turnstile verification via env vars.
- **Strict RLS:** anonymous users can insert `quotes` (`status = 'pending'`) and `mover_applications`, but only `public.admins` can `SELECT` raw rows.
- **PII-free logging:** `lib/logger.ts` automatically redacts contact fields, notes, IPs, and tokens.
- **Security headers:** `Content-Security-Policy`, `Referrer-Policy`, `X-Content-Type-Options`, and `Permissions-Policy` in `next.config.mjs`. (See [`docs/adr/0005-security-headers-and-ci.md`](docs/adr/0005-security-headers-and-ci.md) for production `frame-ancestors` tightening.)
- **Legal pages:** plain-language `/privacy` and `/terms` in English and Urdu.

## Metrics (Placeholders — No Invented Numbers)

- Active monthly users: `[N users]`
- Approved community quotes: `[Q quotes]`
- Indexed routes (`>= 5` quotes): `[R corridors]`
- Pilot mover partners: `[M movers]`

## How to Run Locally

```bash
npm install
cp .env.example .env.local
# Fill in variables (see .env.example — never commit .env.local)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Health check: [http://localhost:3000/health](http://localhost:3000/health).

### Environment Variables

See [`.env.example`](.env.example):

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical base URL for sitemap, robots, and OG cards |
| `NEXT_PUBLIC_SUPABASE_URL` | For DB/Admin | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) | For DB/Admin | Supabase public client key |
| `IP_HASH_SALT` | Recommended in prod | Secret salt for SHA-256 IP hashing (rate limiting) |
| `GEMINI_API_KEY` | Optional | Enables AI narration on top of deterministic estimates |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-helium` |
| `TURNSTILE_SECRET_KEY` / `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Enables Cloudflare Turnstile bot protection on public writes |
| `NEXT_PUBLIC_ANALYTICS_ENDPOINT` / `NEXT_PUBLIC_ANALYTICS_SITE_ID` | Optional | Enables cookie-free pageview beacons (off when unset) |

## Deploying to Vercel & Supabase

1. Push the repository to GitHub (CI runs lint, typecheck, unit tests, and build via `.github/workflows/ci.yml`).
2. Run SQL migrations `0001` through `0004` in order in Supabase → **SQL Editor**.
3. Optionally run `supabase/seed.sql` to populate clearly labeled illustrative rate cards.
4. Create an admin row (after signing in once via Supabase Auth) so you can access `/admin`:
   ```sql
   insert into public.admins (user_id) values ('<your-auth-user-uuid>');
   ```
5. In Supabase → **Authentication → URL Configuration**, add your production/Vercel domain to **Redirect URLs**.
6. Deploy on Vercel with the environment variables above.

## Scripts & Quality Gates

```bash
npm run lint           # ESLint
npm run typecheck      # Strict TypeScript check
npm run format:check   # Prettier check
npm test               # Vitest unit tests
npm run test:coverage  # Vitest with coverage report
npm run build          # Production Next.js build
npx playwright test    # Smoke tests (3 core journeys)
```

## Documentation

- [`docs/case-study.md`](docs/case-study.md) — problem, architectural decisions, trade-offs, next steps
- [`docs/data-model.md`](docs/data-model.md) — schema, RLS, RPCs, indexes
- [`docs/business-model.md`](docs/business-model.md) — draft revenue assumptions (editable placeholders)
- [`docs/adr/`](docs/adr/) — Architecture Decision Records (`0001`–`0005`)

## Screenshots

- _[Add landing & quote scanner screenshot — mobile 375px & desktop 1440px]_
- _[Add `/estimate` result card showing basis badge & range bar]_
- _[Add `/cost/[from]-to-[to]` route benchmark page]_
- _[Add `/admin` moderation console]_

## Roadmap

- [ ] Distributed rate limiting (Upstash Redis / Supabase counter)
- [ ] Real-quote calibration across `[N target corridors]`
- [ ] Automated Lighthouse CI budget checks on PRs
- [ ] Verified mover booking workflow after pilot learnings
