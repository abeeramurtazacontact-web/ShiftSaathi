# ShiftSaathi 🚚

**AI-powered Moving Cost Estimator & Planner for the Pakistani market.**

Plan a house, apartment or office move anywhere in Pakistan. ShiftSaathi estimates
your total shifting cost in **PKR**, breaks it down line by line, and generates a
personalised moving checklist and packing tips — all in under a minute.

> Landing → multi-step form → AI estimate → save, share & download.

---

## ✨ Features

- **Landing page** with a clear hero and a single CTA: _Estimate My Move Cost_.
- **Multi-step move form** — route (30+ Pakistani cities), move type, item
  inventory (catalogue + custom items), preferred date and distance.
- **AI cost estimator** — total in Rs with a low/average/high range plus a
  breakdown: transport, packing material, labour, loading/unloading and optional
  insurance, and the factors that affect the price.
- **AI moving planner** — a checklist from 30 days before → moving day → after the
  move, practical packing tips for Pakistani households, and a suggested timeline.
- **User dashboard** — save multiple estimates, view past plans, re-estimate or
  delete them.
- **Share & export** — share the estimate on WhatsApp, download a PDF, or copy it.
- **Mobile-first, responsive UI** with loading states, skeleton loaders and
  **dark mode**.

## 🧱 Tech stack

| Layer      | Choice                                             |
| ---------- | -------------------------------------------------- |
| Frontend   | Next.js 14 (App Router) + TypeScript               |
| Styling    | Tailwind CSS + shadcn/ui + lucide-react            |
| Backend    | Next.js Server Actions                             |
| Database   | Supabase (PostgreSQL) with Row Level Security      |
| Auth       | Supabase Auth (Email + Google OAuth)               |
| AI         | OpenAI API (`gpt-4o-mini`) with a built-in fallback |
| Deployment | Vercel-ready                                       |

## 🚀 Getting started

### 1. Prerequisites

- Node.js 18.17+ (Node 20+ recommended)
- A [Supabase](https://supabase.com) project
- _(Optional)_ An [OpenAI](https://platform.openai.com) API key

### 2. Install

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

| Variable                        | Required | Description                                             |
| ------------------------------- | -------- | ------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | ✅       | Your Supabase project URL                               |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅       | Your Supabase anon/publishable key                      |
| `OPENAI_API_KEY`                | ❌       | Enables AI narration. Without it, the built-in model runs |
| `OPENAI_MODEL`                  | ❌       | Defaults to `gpt-4o-mini`                               |
| `NEXT_PUBLIC_SITE_URL`          | ❌       | Public URL, used for auth redirects                     |

> **Never hardcode credentials.** Everything is read from `process.env`.

### 4. Set up the database

In your Supabase dashboard, open **SQL Editor → New query**, paste the contents of
[`supabase/schema.sql`](supabase/schema.sql) and run it. This creates the `moves`
table and its Row Level Security policies.

### 5. Enable Google sign-in (optional)

In Supabase: **Authentication → Providers → Google**, add your Client ID/Secret,
and set the redirect URL to:

```
https://<your-project-ref>.supabase.co/auth/v1/callback
```

Also add your app URL (`http://localhost:3000/**`) under
**Authentication → URL Configuration → Redirect URLs**.

### 6. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 🗂️ Project structure

```
/app
  layout.tsx            # Root layout: theme, header, footer, toaster
  page.tsx              # Landing page
  estimate/page.tsx     # Multi-step form + results
  login/ , signup/      # Auth pages
  auth/callback/        # OAuth / email confirmation callback
  dashboard/page.tsx    # Saved estimates
  moves/[id]/page.tsx   # View a saved estimate & plan
  actions/moves.ts      # Server Actions (estimate, save, delete)
/components
  ui/                   # shadcn/ui primitives
  move-form.tsx         # 4-step wizard
  estimate-result.tsx   # Result card + share/PDF/save
  plan-markdown.tsx     # Markdown renderer for the plan
  site-header / footer / theme-toggle / user-nav / auth-form
/lib
  supabase/             # Browser, server & middleware clients
  ai.ts                 # OpenAI refinement + fallback
  estimate.ts           # Deterministic cost model + plan template
  cities.ts             # City list + distance estimation
  items.ts              # Furniture/appliance catalogue
  report.ts             # Share text + PDF export
  openai.ts , utils.ts
/types                  # Shared TypeScript types
/supabase
  schema.sql            # Database schema + RLS policies
```

## 🧠 How the estimator works

1. A **deterministic cost model** ([`lib/estimate.ts`](lib/estimate.ts)) computes a
   market-informed baseline from distance, move size, item count, packing,
   insurance, floors and season. This always works — even with no API key.
2. If `OPENAI_API_KEY` is set, the model's numbers are sent to OpenAI, which
   **refines the breakdown** (clamped to ±40% of each baseline line to keep it
   sane) and writes a **personalised plan**.
3. If the AI call fails or is not configured, the app silently falls back to the
   built-in model and plan template — so the experience never breaks.

## ☁️ Deploying to Vercel

1. Push the repo to GitHub.
2. Import it in [Vercel](https://vercel.com/new).
3. Add the environment variables above in **Project → Settings → Environment
   Variables**.
4. Deploy. Remember to add your Vercel domain to Supabase **Redirect URLs**.

## 📜 Scripts

```bash
npm run dev     # Start the dev server
npm run build   # Production build
npm run start   # Run the production build
npm run lint    # Lint
```

## 🗃️ Database schema (`moves`)

| Column           | Type        | Notes                          |
| ---------------- | ----------- | ------------------------------ |
| `id`             | uuid        | Primary key                    |
| `user_id`        | uuid        | → `auth.users(id)`, cascade    |
| `from_city`      | text        |                                |
| `to_city`        | text        |                                |
| `move_type`      | text        | 1/2/3 Bedroom, Full House, Office |
| `items`          | jsonb       | Inventory array                |
| `move_date`      | date        |                                |
| `estimated_cost` | numeric     |                                |
| `cost_breakdown` | jsonb       | Lines, range, factors, source  |
| `plan`           | text        | Markdown plan                  |
| `created_at`     | timestamptz | Defaults to `now()`            |

RLS ensures users can only read and write their own rows.

---

Built for Pakistani households, hackathon-ready. 🚚🇵🇰
