# Chi Tiêu — Voice Expense Tracker PWA

A voice-first personal expense & income tracker for Vietnamese speakers. Tap the mic, say something like **"ăn phở 45 ngàn"**, and the app parses it into a structured transaction (amount, category, merchant, payment method) with an editable confirmation card before saving — no forms, no typing.

Built as an installable Progressive Web App running entirely on free-tier infrastructure.

## Features

- **Voice capture** — browser-native Web Speech API for Vietnamese speech-to-text, no external STT cost
- **AI parsing agent** — Gemini 2.5 Flash converts free-form Vietnamese speech into structured transaction JSON (type, amount, category, merchant, payment method, date)
- **Confirm-before-save** — every parsed transaction shows an editable confirmation card; nothing is saved without user confirmation
- **Text input fallback** — type a transaction manually when voice isn't convenient
- **Wallets** — track balances across multiple wallets (e.g. "Ví chính", "Tiết kiệm")
- **Budgets** — monthly budget limits with progress tracking
- **Stats** — income/expense/savings breakdown and category charts
- **History** — searchable, filterable, grouped-by-day transaction list with edit/delete
- **Google sign-in** — auth via Supabase + Google OAuth
- **Installable PWA** — add to home screen, dark-themed, mobile-first UI

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | [Next.js](https://nextjs.org) 16 (App Router) + TypeScript |
| UI | React 19, Tailwind CSS 4 |
| Voice input | Web Speech API (browser-native) |
| AI parsing | [Gemini 2.5 Flash](https://ai.google.dev/) via `@google/generative-ai` |
| Database & Auth | [Supabase](https://supabase.com) (PostgreSQL, Row Level Security, Google OAuth) |
| Hosting | Vercel |

See [`architecture.md`](./architecture.md) for the full system design and data model.

## Project Structure

```
app/
  api/parse/            # Text → structured transaction (Gemini)
  api/voice-parse/       # Voice transcript → structured transaction (Gemini)
  auth/                  # Auth callback route
  login/                 # Login page
  history/               # Transaction history (search, filter, edit)
  stats/                 # Income/expense/budget stats & charts
  page.tsx               # Home (voice/text capture, wallets, recent transactions)
lib/
  supabase/              # Supabase client (browser + server) helpers
components/              # Shared UI components
hooks/                   # Custom React hooks (e.g. voice recognition)
scripts/generate-icons.js # PWA icon generation
supabase-schema.sql        # Base schema (categories, transactions, wallets, budgets) + RLS
supabase-migration.sql     # Incremental migrations
```

## Getting Started

### 1. Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project (free tier)
- A [Google Cloud OAuth client](https://console.cloud.google.com/apis/credentials) (for Google sign-in)
- A [Gemini API key](https://aistudio.google.com/apikey) (free tier)

### 2. Clone & install

```bash
git clone git@github.com:tanhdmt/expense-tracker.git
cd expense-tracker
npm install
```

### 3. Configure environment variables

Copy the template and fill in your own values — **never commit this file**:

```bash
cp .env.example .env.local
```

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project → Settings → API |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) |

Google OAuth Client ID/Secret are configured directly in **Supabase Dashboard → Authentication → Providers → Google**, not as env vars in this app.

### 4. Set up the database

Run `supabase-schema.sql` (and any `supabase-*.sql` migration files) in the Supabase SQL Editor. This creates the `categories`, `transactions`, `wallets`, and `budgets` tables with Row Level Security so each user only ever sees their own data.

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Lint
```

## Security Notes

- All secrets (`GEMINI_API_KEY`, Supabase keys) are read from `process.env` — never hardcoded in source.
- `.env*` is gitignored; only commit `.env.example` with placeholder values.
- The Gemini API key is only ever used server-side (`app/api/parse`, `app/api/voice-parse`) and is never exposed to the browser.
- Database access is scoped per-user via Supabase Row Level Security policies.

## Deploy

Deploy on [Vercel](https://vercel.com/new) — set the same environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GEMINI_API_KEY`) in the project's Environment Variables settings.
