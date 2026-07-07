---
name: v2 Expense Tracker
overview: "Implement the full v2 redesign of Chi Tiêu based on the 13-screen Claude Design and north_star.md sequencing. Architecture document must be approved before coding — see docs/changes/v2_improvements/architecture.md."
todos:
  - id: arch-review
    content: "Architecture gate: review docs/changes/v2_improvements/architecture.md — confirm AI cost caps, voice strategy, labels-vs-subcategories"
    status: pending
  - id: a0-ai-foundation
    content: "Phase A0: Extract lib/ai/ (shared prompts, Zod validation, usage tracking, rate limits) — prerequisite for all AI features"
    status: pending
  - id: p1-home-redesign
    content: "Phase 1: Redesign Home screen — SafeToSpend hero, AI entry pill, wallet carousel, today's transactions, upcoming bill teaser"
    status: pending
  - id: p1-confirm-inline-edit
    content: "Phase 1: Add inline edit (amount/category/time) to VoiceConfirmation sheet before save"
    status: pending
  - id: p2-db-schema
    content: "Phase 2: Write and apply supabase-v2-migration.sql — wallet types, transaction wallet_id/transfer fields, category parent_id"
    status: pending
  - id: p2-typed-wallets
    content: "Phase 2: Typed WalletCards (credit card variant, savings goal variant) + WalletsScreen + TransferSheet + /api/transfer route"
    status: pending
  - id: p3-manage-tab
    content: "Phase 3: Add 4th Quản lý nav tab + ManageContent (bills, debts, settings rows, CSV export)"
    status: pending
  - id: p4-history
    content: "Phase 4: Rewrite HistoryContent — PeriodSelector, BalanceHeader, ViewModeToggle, FilterChips, category view"
    status: pending
  - id: p5-stats
    content: "Phase 5: Rewrite StatsContent — IncomeExpenseChart, PredictionCard, AiInsightsCard, BudgetBars, SavingsGoals + /api/insights route"
    status: pending
  - id: p6-omni-capture
    content: "Phase 6: Receipt OCR (/api/parse-image) + Bank SMS parse (/api/parse-sms) + capture UI components"
    status: pending
  - id: p7-ai-chat
    content: "Phase 7: Agentic AI chat — /api/assistant with Gemini function-calling + AiChatScreen + confirm-before-write card"
    status: pending
  - id: p8-notifications
    content: "Phase 8: NotificationsScreen + TopBar bell badge + weekly AI wrap + anomaly nudge"
    status: pending
isProject: false
---

# Chi Tiêu v2 Implementation Plan

## Architecture Gate (required before implementation)

Full architecture research: [`docs/changes/v2_improvements/architecture.md`](docs/changes/v2_improvements/architecture.md)

Key decisions documented there:
- **Unified AI layer** (`lib/ai/`) — DRY prompts, usage tracking, daily caps
- **AI vs math boundary** — safe-to-spend, prediction, anomaly = no Gemini
- **Unified capture pipeline** — all surfaces → parse → confirmation → save
- **Cost model** — ~$0.15–2.50/user/month depending on usage; `ai_usage` table mandatory
- **Confirm-before-write** — assistant write tools never auto-commit
- **Offline queue** — north_star Phase A before production omni-capture

**Do not start UI phases until Phase A0 (`lib/ai/` refactor) is complete.**

---

## Design Source

All screens live in `/Users/anh.duong/Downloads/Test/chi-tieu/`. Reference files:

- `screens-capture.jsx` — Home, Listening, Processing, Confirmation, Receipt, Bank SMS
- `screens-ai.jsx` — AI Chat assistant
- `screens-backbone.jsx` — Wallets, Transfer sheet, History
- `screens-data.jsx` — Stats, Manage
- `screens-proactive.jsx` — Notifications

## Existing Code Baseline

- **3-tab nav**: Home → `/app/page.tsx`, History → `/app/history/`, Stats → `/app/stats/`
- **Components**: `Dashboard.tsx`, `WalletCards.tsx`, `StatsContent.tsx`, `HistoryContent.tsx`, voice flow (Listening/Processing/Confirmation)
- **Types**: `lib/types.ts` — `Wallet` (no type field), `Transaction` (no wallet_id, no transfer fields)
- **DB**: Supabase; existing tables: `wallets`, `transactions`, `categories`

---

## Phase 1 — Home Redesign + Capture Polish

*Goal: land the moat visually. The new home is the product promise.*

**Files to change:**

- `[app/page.tsx](app/page.tsx)` — add safe-to-spend + bill teaser queries
- `[components/Dashboard.tsx](components/Dashboard.tsx)` — full layout swap per `HomeScreen` design
- `[components/WalletCards.tsx](components/WalletCards.tsx)` — horizontal scroll carousel (150px cards)
- `[components/VoiceConfirmation.tsx](components/VoiceConfirmation.tsx)` — add inline edit (amount, category, time) before save

**New components:**

- `components/SafeToSpend.tsx` — hero card with balance + daily budget progress
- `components/AiAssistantEntry.tsx` — pill button linking to `/assistant`
- `components/UpcomingBillTeaser.tsx` — single next-bill row

**Key design tokens from `shared.jsx`:** dark `#0e0e0e` background, primary `#a3a6ff`, gradient `linear-gradient(135deg,#6063ee,#a3a6ff)`, `Be Vietnam Pro` font, `Material Symbols Outlined`.

---

## Phase 2 — Schema Migrations + Typed Wallets + Transfers

*Goal: structured backbone. Every transaction belongs to a wallet; transfers are first-class.*

**DB migrations (new SQL file):**

```sql
-- wallets: add type, initial_balance, credit_limit, payment_due_day, target_amount, target_date
-- transactions: add wallet_id (FK), transfer_pair_id, explicit type field
-- categories: add parent_id, depth
```

**Files to change:**

- `[lib/types.ts](lib/types.ts)` — add `WalletType`, `wallet_id` to Transaction, `transfer_pair_id`, `TransferTransaction`
- `[components/WalletCards.tsx](components/WalletCards.tsx)` — credit card variant (available credit, due date badge), savings goal variant (progress bar), bank variant

**New components:**

- `components/WalletsScreen.tsx` — full wallet overview page (accessible from "Xem tất cả")
- `components/TransferSheet.tsx` — bottom sheet: source → destination → amount → quick amounts → confirm
- `app/api/transfer/route.ts` — POST: creates two linked `transfer_in`/`transfer_out` records with shared `transfer_pair_id`

---

## Phase 3 — 4th Nav Tab + Manage Page

*Goal: expose bills, debts, categories, labels, and export behind a single "Quản lý" tab.*

**Files to change:**

- `[components/BottomNav.tsx](components/BottomNav.tsx)` — add 4th tab: `{ href: "/manage", label: "Quản lý", icon: "tune" }`
- Create `app/manage/page.tsx` + `app/manage/layout.tsx`

**New components:**

- `components/ManageContent.tsx` — sections: Hoá đơn sắp tới, Nợ & cho vay, Thiết lập (Danh mục / Nhãn / Xuất báo cáo), CSV export card
- `app/api/export/route.ts` — GET with date range, returns CSV with UTF-8 BOM

**DB migrations:**

```sql
-- bill_reminders table
-- debts table
-- labels table + transaction_labels junction
-- notifications table
```

---

## Phase 4 — History Enhancement

*Goal: period navigation, opening/closing balance, view modes, filter chips.*

**Files to change:**

- `[components/HistoryContent.tsx](components/HistoryContent.tsx)` — full rewrite per `HistoryScreen` design

**Key additions:**

- `PeriodSelector` component — pill tabs: Ngày / Tuần / Tháng / Quý / Năm
- `BalanceHeader` — "Đầu kỳ → Cuối kỳ" card + period nav arrows
- `ViewModeToggle` — "Theo thời gian" | "Theo danh mục"
- `FilterChips` — horizontal scroll: Tất cả / wallet filter / Nhãn filter
- "Theo danh mục" view: grouped by parent category with totals, tap to expand

**DB / query change:** compute opening balance = `SUM(transactions before period start)`.

---

## Phase 5 — Stats Redesign

*Goal: replace the current basic stats with the full design: dual bar chart, prediction, AI insights, per-cat budgets, savings goals.*

**Files to change:**

- `[components/StatsContent.tsx](components/StatsContent.tsx)` — rewrite per `StatsScreen` design
- `[app/stats/page.tsx](app/stats/page.tsx)` — add budget and savings goal queries

**Key additions:**

- `IncomeExpenseChart` — 6-month dual bars (income up/primary, expense down/error), current month highlighted
- `PredictionCard` — linear extrapolation: `(spent / days_elapsed) × days_in_month`
- `AiInsightsCard` — "Phân tích từ AI" with refresh button; hits `POST /api/insights`
- `BudgetBars` — per-category progress bars with warning (80%) / exceeded (100%+) states
- `SavingsGoals` — 2-up grid of `GoalCard` (balance/target/progress/days)
- `app/api/insights/route.ts` — POST with monthly aggregates → Gemini → Vietnamese text (7-day cache via `ai_insights` table)

---

## Phase 6 — Receipt OCR + Bank SMS Capture

*Goal: omni-capture moat. Log a spend without typing.*

**New API routes:**

- `app/api/parse-image/route.ts` — multipart POST → Gemini Vision → returns `ParsedTransactionResponse` (reuses existing confirmation UI)
- `app/api/parse-sms/route.ts` — POST with raw SMS text → Gemini → parsed transaction

**New components:**

- `components/ReceiptCapture.tsx` — camera/gallery picker + scan frame + parsed result sheet (per `ReceiptScreen` design)
- `components/BankSmsCapture.tsx` — paste area + auto-parse arrow + transaction preview (per `BankSmsScreen` design)
- Add receipt + SMS entry points to VoiceMicButton or a capture FAB

---

## Phase 7 — Agentic AI Chat

*Goal: the headline moat. Users ask and instruct in Vietnamese; assistant changes real data with confirm-before-write.*

**New API + page:**

- `app/api/assistant/route.ts` — POST: Gemini function-calling with tools over Supabase (read: spend-by-category, period comparison; act: set-budget, create-goal, edit-transaction)
- `app/assistant/page.tsx` + `components/AiChatScreen.tsx` — per `screens-ai.jsx` design

**Confirm-before-write card:** AI replies with action card; user taps "Xác nhận" → second POST to commit.

---

## Phase 8 — Proactive Copilot + Notifications

*Goal: app reaches out proactively; drives daily-habit retention.*

**New components:**

- `app/notifications/page.tsx` + `components/NotificationsScreen.tsx` — per `screens-proactive.jsx`: weekly AI wrap card, anomaly nudge, notification list
- `components/TopBar.tsx` — add bell icon with unread badge (links to `/notifications`)

**DB queries:**

- Anomaly detection: current transaction amount vs 30-day average for same category
- Weekly AI wrap: `POST /api/insights` scoped to last 7 days

---

## Schema Migration Order

```
1. wallets: type, initial_balance, credit/savings fields
2. transactions: wallet_id NOT NULL, transfer_pair_id, explicit type
3. categories: parent_id, depth (subcategory support)
4. bill_reminders, debts
5. labels, transaction_labels
6. notifications, ai_insights
```

Single SQL migration file: `supabase-v2-migration.sql`

---

## What is explicitly deferred (V3)

- Multi-currency, shared/family wallets, bank API linking, gamification, credit-card billing-cycle logic (payment due notifications), split & settle group expenses

