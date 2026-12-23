# ADR 0001: Layered Architecture Without Database Calls in UI

- **Status:** Accepted
- **Date:** 2026-12-22

## Context
ShiftSaathi originally mixed pure math, AI narration, and direct Supabase calls inside page components and actions. As the product adds crowdsourced quotes, rate cards, moderation, and partner applications, UI components must stay testable and decoupled from the database.

## Decision
- Pure domain logic lives in `lib/` with no framework imports (`estimate.ts`, `rate-cards.ts`, `quote-forensic.ts`, `quote.ts`, `parse.ts`, `route-slugs.ts`).
- All Supabase queries and RPCs live behind `lib/data/index.ts`.
- All environment variables flow through a single Zod-validated module (`lib/config.ts`).
- Write mutations run through Zod-validated Server Route Handlers under `app/api/`.

## Consequences
UI and domain modules can be tested quickly with Vitest without a live Supabase instance, and swapping or upgrading storage later stays isolated to `lib/data/`.
