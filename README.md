# ShiftSaathi

**Know what your move should cost — before you haggle.**

ShiftSaathi is a moving-cost estimator and planner for Pakistan. You describe your
move (in English, Urdu or Roman Urdu), get a **low-to-high PKR range** with a line
by line breakdown, a confidence label, a personalised moving plan, and a
**"Is this quote fair?"** checker you can hold up against whatever a mover quotes you.

Landing → describe or fill the form → estimate → check a quote → save / share / print.

---

## The problem

Moving prices in Pakistan are a guess. There is no published rate card, so every
quote is a verbal number that swings with who you are and how urgently you need to
move. Because families, students and renters have no anchor, the default is to
haggle — and people who are moving out of town, are in a hurry, or simply do not
know the going rate get overcharged.

ShiftSaathi gives you the anchor first: an honest range, the reasoning behind it,
and the exact questions to ask a mover so the conversation starts from facts.

It is built for **families, students and renters across Pakistan** — the people who
move most often and negotiate least.

## What it does

- **Describe your move in plain language** — English, Urdu or Roman Urdu. The
  rule-based parser pulls out cities, distance, size, items, floors, lift and packing.
- **Structured 4-step form** — route (30+ Pakistani cities), move type, item
  inventory, date, distance, floors, packing and insurance.
- **A range, never a single number** — a low and a high in PKR, the most-likely
  figure, and a breakdown: transport, packing material, labour, loading/unloading
  and optional insurance.
- **Confidence label** — high / medium / low, plus exactly what is missing that
  would tighten the range.
- **"Is this quote fair?" checker** — type the number a mover gave you and get a
  verdict (fair / low / high), a range bar that shows where the quote sits, and
  three negotiation questions.
- **Personalised plan** — a checklist from 30 days out to after the move, with
  packing tips for Pakistani households.
- **Save, share, print** — save estimates to a dashboard, share a summary on
  WhatsApp, copy it, or download a PDF.
- **Urdu mode** — full right-to-left layout with a Nastaliq font.
- **Works with no AI key** — the estimate engine is deterministic and always
  available; AI only adds narration on top.

## How the estimate works

1. **Deterministic cost model** ([`lib/estimate.ts`](lib/estimate.ts)) — the single
   source of truth. It computes a baseline from distance, move size, item count,
   floors & lift, packing, insurance and season:

   ```
   Total = Transport + Packing material + Labour + Loading/unloading + Insurance (optional)
   ```

   The low and high come from a fixed spread around that total. Because the model
   is pure arithmetic, it always runs — with or without a network, with or without
   an API key.
2. **Optional AI narration** — if `GEMINI_API_KEY` is set, the model's numbers are
   sent to Google Gemini (`@google/genai`), which writes a short summary. **The numbers
   themselves are clamped to ±40% of each baseline line, so the AI can never invent a price.**
3. **Rate card and formula** — the results page has a "How we calculate this" tab
   with the formula and the **illustrative** rate card used by the model.

### The AI fallback

The AI is never on the critical path.

- If `GEMINI_API_KEY` is **not set**, the app serves the deterministic estimate and
  a template plan, no error, no blank screen.
- If the AI call **fails, times out or returns garbage**, the same fallback runs.
- When AI is offline the results page shows a small, visible note saying the
  estimate came from the built-in model.

> The rate card shown in the app is **illustrative** — a transparent, editable set
> of assumptions that mirrors typical market structure. It is **not** live market
> data and is never presented as such.

## Whole-move tools (no login required)

- **True Cost of a Home (`/true-cost`)** — compare up to 3 homes using rent, refundable deposit, advance months, maintenance, gas/electricity, backup power, commute distance & mode, and one-time move cost. Shows real monthly cost, upfront cash, 12-month total, plain-words winner, and what would flip the ranking.
- **Mover Quote Coach & Forensic Scanner (`/quote-coach`)** — paste any messy English, Urdu, or Roman Urdu WhatsApp mover quote to highlight trap phrases, calculate the illustrative **Shadow Bill**, copy 3-language counter-offers, compare up to 3 quotes side by side, and generate a one-tap WhatsApp quote request.
- **Move Journey Strip** — live cross-tool progress bar saved locally on your device connecting Home Hunt, True Cost, Estimate, Quote Scan, Inventory, and Run Sheet.
- **Room-by-Room Inventory (`/inventory`)** — track common Pakistani household items by room with fragile and dismantling toggles, suggested box count, fragile list, a clean 1-page printable handover sheet with condition column and signature lines, and one-click prefill to `/estimate` via the URL hash.
- **Roommate Lab (`/roommates`)** — pass-the-phone 10-question living-style quiz for 2 to 4 roommates (color/nickname only, zero stored data), compatibility matrix, top 3 friction points with compromises, auto-built printable/WhatsApp House Agreement, and a safety checklist.
- **Home Hunt Brief (`/home-hunt`)** — generate ready Google search links in English and Roman Urdu, copy-ready broker WhatsApp messages, a 7-point visit checklist, and a locally saved shortlist.
- **Move Day Run Sheet (`/run-sheet`)** — hour-by-hour moving day timeline with countdown, checkboxes, WhatsApp sharing, and 1-page printing.

### Privacy model

All five tools above work **without any account or database**:
- `true-cost`, `quote-coach`, `inventory`, `home-hunt`, and `run-sheet` save only in your browser's `localStorage` (wrapped in `try/catch`) or in the URL hash when sharing.
- `roommates` stores **nothing** at all — neither in `localStorage` nor in the URL.
- No listings are scraped, no user text is rendered as HTML, and nothing is legal or financial advice.

## Tech stack

| Layer      | Choice                                                |
| ---------- | ----------------------------------------------------- |
| Frontend   | Next.js 14 (App Router) + TypeScript (strict)         |
| Styling    | Tailwind CSS + shadcn/ui + lucide-react               |
| Backend    | Next.js Server Actions + Route Handlers (`/api/plan`) |
| Database   | Supabase (PostgreSQL) with Row Level Security         |
| Auth       | Supabase Auth (Email + Google OAuth)                  |
| AI         | Google Gemini (`@google/genai`, `gemini-helium`) with fallback |
| Tests      | Vitest                                                |
| Deploy     | Vercel                                                |

## Getting started

### 1. Prerequisites

- Node.js 18.17+ (Node 20+ recommended)
- A [Supabase](https://supabase.com) project
- _(Optional)_ A [Google Gemini](https://ai.google.dev) API key

### 2. Install

```bash
npm install
```

### 3. Environment variables

```bash
cp .env.example .env.local
```

| Variable                        | Required | Description                                                  |
| ------------------------------- | -------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | Yes      | Your Supabase project URL                                    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) | Yes | Your Supabase anon/publishable key |
| `GEMINI_API_KEY`                | No       | Enables Gemini narration. **Server-side only.** Without it, the built-in model runs |
| `GEMINI_MODEL`                  | No       | Defaults to `gemini-helium`                                  |
| `NEXT_PUBLIC_SITE_URL`          | No       | Public URL, used for auth redirects                          |

> Only `NEXT_PUBLIC_*` values reach the browser. The Gemini API key is read from
> `process.env` inside server code only and is never exposed to the client.

### 4. Set up the database

In Supabase → **SQL Editor → New query**, paste [`supabase/schema.sql`](supabase/schema.sql)
and run it. This creates the `moves` table and its RLS policies.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev         # Start the dev server
npm run build       # Production build (must pass)
npm run start       # Run the production build
npm run lint        # Lint
npm test            # Vitest: estimate engine, parser, quote verdict
npm run test:watch  # Vitest in watch mode
```

## Project structure

```
/app
  layout.tsx            # Root layout: fonts, theme, header, footer, toaster
  page.tsx              # Landing page
  estimate/page.tsx     # Multi-step form + results
  login/ , signup/      # Auth pages
  auth/callback/        # OAuth / email confirmation callback
  dashboard/page.tsx    # Saved estimates
  moves/[id]/page.tsx   # View a saved estimate & plan
  api/plan/route.ts     # Server route: estimate + plan (AI with fallback)
  actions/moves.ts      # Server Actions (save, delete)
/components
  ui/                   # shadcn/ui primitives
  move-form.tsx         # 4-step wizard + free-text describe
  estimate-result.tsx   # Result card, breakdown, rate card, share/PDF/save
  quote-checker.tsx     # "Is this quote fair?" range bar + questions
  plan-markdown.tsx     # Markdown renderer for the plan
  language-provider / toggle, site-header / footer, theme-toggle, user-nav, auth-form
/lib
  supabase/             # Browser, server & middleware clients
  estimate.ts           # Deterministic cost model + formula + rate card
  parse.ts              # Rule-based free-text parser (EN / Urdu / Roman Urdu)
  quote.ts              # Quote verdict + range-bar maths
  ai.ts                 # Gemini narration with clamp + fallback
  quote-forensic.ts     # EN/UR/Roman Urdu WhatsApp trap scanner & Shadow Bill
  i18n.ts               # EN / UR dictionaries + translate()
  cities.ts, items.ts   # City list + distance, furniture catalogue
  report.ts             # Share text + PDF export
/types                  # Shared TypeScript types
/supabase
  schema.sql            # Database schema + RLS policies
```

## Database schema (`moves`)

| Column           | Type        | Notes                             |
| ---------------- | ----------- | --------------------------------- |
| `id`             | uuid        | Primary key                       |
| `user_id`        | uuid        | → `auth.users(id)`, cascade       |
| `from_city`      | text        |                                   |
| `to_city`        | text        |                                   |
| `move_type`      | text        | 1/2/3 Bedroom, Full House, Office |
| `items`          | jsonb       | Inventory array                   |
| `move_date`      | date        |                                   |
| `estimated_cost` | numeric     |                                   |
| `cost_breakdown` | jsonb       | Lines, range, factors, source     |
| `plan`           | text        | Markdown plan                     |
| `created_at`     | timestamptz | Defaults to `now()`               |

RLS ensures users can only read and write their own rows.

## Deploying to Vercel

1. Push the repo to GitHub.
2. Import it in [Vercel](https://vercel.com/new).
3. Add the environment variables above under **Project → Settings → Environment
   Variables**.
4. Deploy. Add your Vercel domain to Supabase **Redirect URLs**.

`vercel.json` keeps the Next.js preset and API routes working.

## 2-minute demo script

1. **Landing** — open `/` and scroll to **More tools for your move**, or click **Try an example** for an instant Lahore → Islamabad estimate.
2. **True Cost of a Home (`/true-cost`)** — raise Home A's commute from 4 km to 25 km and watch the winner flip in real time.
3. **Mover Quote Coach (`/quote-coach`)** — inspect Mover A (verbal, 50% advance) to see the hidden-cost flags, then switch the call script between English, Urdu, and Roman Urdu.
4. **Room-by-Room Inventory (`/inventory`)** — adjust item counts, toggle Fragile/Dismantle, click **Send counts to Estimate** (prefills via URL hash), and click **Print 1-page handover sheet**.
5. **Roommate Lab (`/roommates`)** — run 2 people through the 10-question quiz with opposite sleep schedules, view the compatibility matrix, friction compromise, House Agreement, and safety panel.
6. **Home Hunt Brief (`/home-hunt`)** — enter city/area/budget, open a Google search link in English or Roman Urdu, copy the broker WhatsApp message, and add a flat to your local shortlist.
7. **Move Day Run Sheet (`/run-sheet`)** — check the auto-loaded move route, tick a step, share on WhatsApp, or print on 1 page.
8. **Urdu RTL** — click the language toggle in the header on any page to verify full right-to-left Urdu layout.

---

Built for Pakistani households.
