# ADR 0003: Hashed IPs and Consent-Gated Leads

- **Status:** Accepted
- **Date:** 2026-12-22

## Context
Public write endpoints need abuse protection, while ShiftSaathi's core promise is privacy-first planning without requiring accounts or collecting unnecessary personal data.

## Decision
- Never store or log raw IP addresses. Rate limiting and `ip_hash` columns use salted SHA-256 hashes (`IP_HASH_SALT` with an ephemeral random fallback when unset).
- "Share what you paid" collects zero name, email, or phone fields.
- The `leads` table enforces a database `CHECK` constraint forbidding email/phone unless `consent = true`.
- Structured logging (`lib/logger.ts`) automatically redacts free-text notes, PII, tokens, and IP keys.

## Consequences
Abuse mitigation remains functional without turning ShiftSaathi into a surveillance or spam database.
