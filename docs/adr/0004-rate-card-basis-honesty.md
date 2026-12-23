# ADR 0004: Honest Estimate Basis Labeling

- **Status:** Accepted
- **Date:** 2026-12-22

## Context
Most Pakistani moving calculators display fabricated precision with no provenance. ShiftSaathi must earn trust while transitioning from bundled assumptions to real crowdsourced quotes.

## Decision
Every estimate result carries a structured `basis` object surfaced prominently in the UI:
1. `Based on N real quotes (month)` — only when `quote_stats()` returns >= 5 trimmed approved quotes.
2. `Rate card dated X` — when driven by an active row from `public.rate_cards`.
3. `Illustrative` — when falling back to bundled JSON assumptions (`data/rate-cards.fallback.json`).

## Consequences
Growth pages with fewer than 5 approved quotes clearly display "not enough data yet" and set `robots: noindex` so search engines never index thin or illustrative claims as market fact.
