# ADR 0002: Strict RLS With SECURITY DEFINER Aggregate RPCs

- **Status:** Accepted
- **Date:** 2026-12-22

## Context
Community-submitted quotes must stay private against scraping, spam, and accidental PII exposure, yet public estimator and `/cost/[from]-to-[to]` pages need aggregate price ranges.

## Decision
- Enable Row Level Security on every table.
- Allow anonymous `INSERT` only on `quotes` (forced `status = 'pending'`), `mover_applications` (forced `status = 'new'`), and consent-checked `leads`.
- Block all non-admin `SELECT` access on raw rows.
- Expose public quote benchmarks strictly through `SECURITY DEFINER` function `public.quote_stats()`, which trims IQR outliers and returns values **only when `count >= 5`**.

## Consequences
No raw user-submitted quote or applicant contact detail can leak via the public anon key, and small samples (<5) never produce misleading or re-identifiable ranges.
