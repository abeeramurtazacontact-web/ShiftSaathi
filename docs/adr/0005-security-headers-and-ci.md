# ADR 0005 — Security Headers, Iframe Compatibility, and Quality Gates

- **Status:** Accepted
- **Date:** 2026-12-22

## Context
ShiftSaathi runs both as a standalone production Next.js deployment and inside an embedded preview iframe during development. We want defense-in-depth HTTP headers (`Content-Security-Policy`, `Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`), automated CI verification, and smoke tests without breaking local preview rendering.

## Decision
1. Configure security headers globally in `next.config.mjs`.
2. Set `frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com` so development previews stay functional. **Production note:** when deploying exclusively on a standalone domain with no embed requirement, tighten `frame-ancestors` to `'none'`.
3. Add a GitHub Actions workflow (`.github/workflows/ci.yml`) running `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` on every push and pull request.
4. Keep Playwright smoke tests (`e2e/smoke.spec.ts`) covering the three core journeys: estimating a move, scanning a WhatsApp quote, and submitting an anonymous quote.
5. Add a secret-free `GET /health` route and an env-driven, cookie-free `AnalyticsHook` that is completely disabled when unset.

## Consequences
- Every deployment automatically enforces baseline browser security headers.
- Malformed environment variables fail fast via `lib/config.ts`.
- Any contributor or hiring reviewer sees passing lint, typecheck, unit tests, and build gates in CI.
