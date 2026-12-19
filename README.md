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
2. **Optional AI narration** — if `OPENAI_API_KEY` is set, the model's numbers are
   sent to OpenAI, which writes a short summary. **The numbers themselves are
   clamped to ±40% of each baseline line, so the AI can never invent a price.**
3. **Rate card and formula** — the results page has a "How we calculate this" tab
   with the formula and the **illustrative** rate card used by the model.

### The AI fallback

The AI is never on the critical path.

- If `OPENAI_API_KEY` is **not set**, the app serves the deterministic estimate and
  a template plan, no error, no blank screen.
- If the AI call **fails, times out or returns garbage**, the same fallback runs.
- When AI is offline the results page shows a small, visible note saying the
  estimate came from the built-in model.

> The rate card shown in the app is **illustrative** — a transparent, editable set
> of assumptions that mirrors typical market structure. It is **not** live market
> data and is never presented as such.

## Tech stack

| Layer      | Choice                                                |
| ---------- | ----------------------------------------------------- |
| Frontend   | Next.js 14 (App Router) + TypeScript (strict)         |
| Styling    | Tailwind CSS + shadcn/ui + lucide-react               |
| Backend    | Next.js Server Actions + Route Handlers (`/api/plan`) |
| Database   | Supabase (PostgreSQL) with Row Level Security         |
| Auth       | Supabase Auth (Email + Google OAuth)                  |
| AI         | OpenAI (`gpt-4o-mini`) with a built-in fallback       |
| Tests      | Vitest                                                |
| Deploy     | Vercel                                                |

## Getting started

### 1. Prerequisites

- Node.js 18.17+ (Node 20+ recommended)
- A [Supabase](https://supabase.com) project
- _(Optional)_ An [OpenAI](https://platform.openai.com) API key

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
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes      | Your Supabase anon/publishable key                           |
| `OPENAI_API_KEY`                | No       | Enables AI narration. **Server-side only.** Without it, the built-in model runs |
| `OPENAI_MODEL`                  | No       | Defaults to `gpt-4o-mini`                                    |
| `NEXT_PUBLIC_SITE_URL`          | No       | Public URL, used for auth redirects                          |

> Only `NEXT_PUBLIC_*` values reach the browser. The OpenAI key is read from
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
  ai.ts                 # OpenAI narration with clamp + fallback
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

For a judge opening the live link:

1. **Landing** — read the problem line and the hero range; tap **Try an example**.
   A realistic move (Lahore → Islamabad, 2 bedrooms, with furniture) is filled in
   and the full result appears in one click.
2. **The result** — point at the huge **low-to-high PKR range**, the most-likely
   figure, the **confidence label** and the "what's missing" hint.
3. **Is this quote fair?** — type a number a mover might quote (e.g. `120000`) and
   tap **Check**. Show the verdict, the **range bar** and the **three negotiation
   questions**.
4. **How we calculate this** — open the tab, show the formula and the
   **illustrative** rate card.
5. **Describe it yourself** — go back, type `3 bedroom Lahore to Karachi next month
   2nd floor no lift` in the free-text box, generate, and watch the price move.
6. **Urdu** — toggle the language to Urdu; the layout flips right-to-left with a
   Nastaliq font.
7. **Share** — tap **WhatsApp** or **Download PDF** to show the shareable output.
8. **Dashboard** — sign in and save the estimate; it appears in the dashboard and
   in a shareable URL.

---

Built for Pakistani households.
