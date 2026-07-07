# Specification: V2 Improvements — Personal Finance Features

## 1. Problem Statement

The current MVP of "Chi Tiêu" covers basic transaction CRUD (voice/text input, edit, delete), static wallet display, and simple monthly stats. However, compared to established personal finance apps (MoneyLover, YNAB, Wallet), it lacks critical features that users expect for **ongoing financial management**: recurring bill tracking, per-category budgets, debt management, savings goals, trend analysis, and data export.

Without these features, users can log expenses but cannot **plan, track, or optimize** their finances — reducing long-term retention and daily engagement.

## 2. Goals

- Enable users to **automate repetitive financial tracking** (bill reminders, debt installments)
- Provide **granular budget control** per spending category
- Allow users to **customize categories** to match their real spending habits
- Support **debt and installment tracking** with partial repayment workflows
- Motivate saving behavior through **goal tracking with progress visualization**
- Deliver **actionable financial insights** via trend charts and AI-powered analysis
- Allow **data export** for personal record-keeping
- **Link wallets to transactions** as a foundational schema change enabling transfers, accurate balances, and multi-wallet workflows

## 3. Non-Goals

- Multi-currency support (deferred to V3)
- Shared/family wallets (deferred to V3)
- Web push notifications (V2 uses in-app notifications only; push deferred)
- Receipt/photo attachments (deferred)
- Transaction tags (deferred)
- Onboarding wizard (deferred)
- Multi-wallet transfers (deferred to Phase 2d)
- Strict budget blocking (overspend shows warning only, never blocks transactions)
- Deleting or editing default categories (users can only add new ones)

## 4. User Stories

### Wallet-Transaction Linking (Foundation)
- As a user, I want each transaction automatically assigned to my default wallet so that my wallet balance stays accurate without manual updates.
- As a user, I want to see my wallet balance computed from actual transactions so I can trust the number is correct.

### Custom Categories
- As a user, I want to create custom spending categories (e.g., "Cà phê", "Xăng xe", "Thú cưng") so that my tracking matches my real life.
- As a user, I want to pick an icon and color for my custom category so it looks consistent in the app.

### Budget per Category
- As a user, I want to set monthly spending limits for each category so I can control where my money goes.
- As a user, I want to see a progress bar per category that turns red when I'm over budget.
- As a user, I want a notification when I approach or exceed a category budget.

### Bill Reminders
- As a user, I want to set up reminders for recurring bills (tiền điện, tiền nước, internet) so I never forget to pay.
- As a user, I want the app to notify me on the due date and let me confirm the actual amount before creating the transaction.
- As a user, I want to see upcoming bills in a dedicated section so I can plan ahead.

### Debt & Installment Tracking
- As a user, I want to track money I've lent to others or borrowed, with contact name and due date.
- As a user, I want to log partial repayments and see the remaining balance update automatically.
- As a user, I want to track credit card installments (e.g., "trả góp iPhone 12 tháng x 2.5M") with progress toward full repayment.
- As a user, I want debts/installments to auto-mark as settled when fully repaid.

### Savings Goals
- As a user, I want to create savings goals (e.g., "Mua iPhone", "Du lịch Đà Lạt") with a target amount and optional deadline.
- As a user, I want to say "Tiết kiệm 2 triệu để mua iPhone" and have the app link that saving to the correct goal.
- As a user, I want to see progress bars for each goal showing how close I am.

### Trend Charts & AI Insights
- As a user, I want to see month-over-month spending trends so I can spot patterns.
- As a user, I want category spending over time (stacked bar) to understand shifts.
- As a user, I want this month vs. last month comparison at a glance.
- As a user, I want AI-generated insights in Vietnamese telling me what changed and what I can improve.

### Data Export
- As a user, I want to export my transactions as CSV filtered by date range for personal record-keeping.

## 5. UI/UX Requirements

### Design Reference
- Figma link: N/A — follow existing design system generated via Google Stitch
- Design system: Dark theme (#0e0e0e surface), Be Vietnam Pro font, Material Symbols Outlined icons, glass panels (blur-md + semi-transparent), primary gradient (indigo #a3a6ff → #6063ee), error color #ff6e84 for expenses, #a3a6ff for income
- Responsive requirements: Mobile only (375–430px), max-w-lg container
- All UI text in **Vietnamese with proper diacritics (dấu)**

### New UI Components Needed

**Custom Categories (in Settings or inline)**
- "Thêm danh mục" button in category picker grid
- Modal/sheet: icon picker (Material Symbols grid), color picker, Vietnamese name input
- New categories appear in all category pickers (transaction create, edit, filter, budget)

**Budget per Category (Stats tab enhancement)**
- Per-category budget setting: tap category → set monthly limit (VND input)
- Budget overview section in Stats: list of categories with progress bars
- Progress bar states: normal (indigo), warning at 80% (amber), exceeded (red #ff6e84)
- In-app notification badge when budget exceeded

**Bill Reminders (new section on Home or dedicated sub-page)**
- "Hoá đơn sắp tới" (Upcoming Bills) section
- Each bill card: icon, name, due date, last amount (if variable), frequency
- "Tạo nhắc nhở" button → sheet with: name, category, frequency (monthly/weekly), due day, is_fixed toggle
- On due date: in-app notification → tap to confirm amount → creates transaction
- States: upcoming (default), overdue (red), paid this cycle (green checkmark)

**Debt Tracking (new page or tab)**
- Debt list: two sections "Cho vay" (lent) and "Đi vay" (borrowed)
- Each debt card: contact name, total amount, remaining balance, due date, progress bar
- Tap debt → detail view with repayment history timeline
- "Ghi nhận thanh toán" (Log repayment) button → amount input → updates balance
- Installment variant: shows "6/12 kỳ" progress, next payment date
- Auto-settle animation when remaining = 0

**Savings Goals (new section in Stats or Home)**
- Goal cards: name, target amount, current amount, progress bar, deadline countdown
- "Tạo mục tiêu" button → sheet: name, target amount, optional deadline
- Progress bar with percentage label
- Goal completion celebration (animation/feedback)

**Trend Charts (Stats tab enhancement)**
- Month selector (swipe or dropdown) — already partially exists
- Line chart: monthly total spending over past 6-12 months
- Stacked bar chart: category breakdown per month
- Comparison card: this month vs. last month (income, expense, net)
- AI insights card: "Phân tích từ AI" — generated Vietnamese paragraph with key observations

**Export (Settings or Stats)**
- "Xuất dữ liệu" button
- Date range picker (from → to)
- Export format: CSV
- Download trigger (browser download or share sheet on mobile)

**In-App Notifications**
- Notification bell icon in TopBar (already exists as placeholder)
- Notification dropdown/sheet: list of recent alerts
- Types: budget exceeded, bill due, debt due date approaching, goal milestone
- Unread badge count on bell icon
- Mark as read / dismiss

### User Interactions
- All new forms use bottom sheet pattern (consistent with edit transaction)
- Loading states: skeleton shimmer for lists, spinner for actions
- Error states: toast notification with retry option
- Empty states: illustrated message with CTA (e.g., "Chưa có mục tiêu nào. Tạo mục tiêu đầu tiên!")
- Success feedback: checkmark animation on save, confetti on goal completion

### Accessibility Requirements
- Keyboard navigation for all form inputs
- ARIA labels on all interactive elements (Vietnamese)
- Focus management on sheet open/close
- Color-blind safe: don't rely solely on red/green — use icons and labels alongside color

## 6. Business Logic Requirements

### Wallet-Transaction Linking
- Add `wallet_id` (nullable UUID, FK to wallets) on transactions table
- Each user has a "default wallet" (first wallet created, or user-selected)
- New transactions auto-assign to default wallet unless user specifies otherwise
- Wallet balance = SUM of linked income transactions - SUM of linked expense transactions (computed, not stored)
- Create a Supabase database function `get_wallet_balance(wallet_id)` for computed balance
- Existing transactions backfilled to user's first wallet during migration
- RLS: verify `transactions.user_id = wallets.user_id` for linked records

### Custom Categories
- Users can add categories; default 9 categories are permanent and shared (cannot edit/delete)
- Custom categories are per-user (stored with `user_id`, unlike shared defaults)
- Custom categories appear after defaults in all pickers
- Icon selection from a curated subset of Material Symbols (~50 icons)
- Color stored as hex value
- Category type: "expense", "income", or "both"
- Max 20 custom categories per user (prevent abuse)

### Budget per Category
- Budget is per-user, per-category, per-month
- Schema: `category_budgets` table (user_id, category_id, amount, month)
- Budget amount in VND (BIGINT)
- Spent amount = SUM of expense transactions for that category in that month
- Progress percentage = spent / budget * 100
- Alert thresholds: 80% (warning), 100% (exceeded)
- No budget = no limit (category shows no progress bar)
- Existing single monthly budget feature remains as "Tổng ngân sách" (overall)

### Bill Reminders
- Schema: `bill_reminders` table (user_id, name, category_id, frequency, due_day, next_due_date, is_active)
- Frequency options: weekly, monthly, yearly
- `due_day`: day of month (1-31) for monthly, day of week (1-7) for weekly
- `next_due_date`: computed based on frequency, auto-advances after payment
- On due date: create in-app notification
- User confirms → enters actual amount → creates transaction linked to wallet + category
- Overdue: if `next_due_date < today` and not yet paid this cycle
- Reminder auto-advances `next_due_date` to next cycle after transaction created

### Debt & Installment Tracking
- Schema: `debts` table (user_id, contact_name, type [lent/borrowed], total_amount, remaining_amount, due_date, is_installment, installment_count, installments_paid, monthly_payment, is_settled, created_at)
- `remaining_amount` auto-computed: total_amount - SUM of repayment transactions
- Repayment = a transaction with `debt_id` reference (nullable FK on transactions)
- For installments: `is_installment = true`, `installment_count = N`, `monthly_payment = total / N`
- Auto-settle: when `remaining_amount <= 0`, set `is_settled = true`
- Overdue: `due_date < today AND NOT is_settled`
- In-app notification 3 days before due date and on due date

### Savings Goals
- Schema: `goals` table (user_id, name, target_amount, target_date, is_completed, created_at)
- `current_amount` = SUM of transactions where `goal_id = this goal`
- Add `goal_id` (nullable UUID, FK to goals) on transactions table
- Voice/text parsing: Gemini extracts goal reference from phrases like "tiết kiệm để mua iPhone"
- Fuzzy match goal name against existing goals (case-insensitive, Vietnamese diacritics tolerant)
- If no match found: prompt user to create new goal or skip linking
- Progress = current_amount / target_amount * 100
- Auto-complete: when progress >= 100%, set `is_completed = true`
- Show deadline countdown: "Còn 45 ngày" or "Quá hạn 5 ngày"

### AI Insights
- Endpoint: `POST /api/insights`
- Input: aggregated monthly data (income, expense, category totals, budget usage, goal progress, comparison with previous month)
- System prompt: Vietnamese financial advisor persona
- Output: 3-5 sentences of actionable insights in Vietnamese
- Cache insight per user per week (avoid redundant API calls)
- Cost: ~$0.0003-0.0005 per call (Gemini 2.5 Flash), negligible at scale
- Trigger: generated when user opens Stats tab, cached 7 days

### Export
- `GET /api/export?from=YYYY-MM-DD&to=YYYY-MM-DD`
- Returns CSV with columns: date, type, amount, category, merchant, note, payment_method, wallet
- UTF-8 BOM for Excel Vietnamese compatibility
- Max date range: 1 year
- Authentication required

### In-App Notifications
- Schema: `notifications` table (user_id, type, title, message, is_read, reference_id, reference_type, created_at)
- Types: `budget_warning`, `budget_exceeded`, `bill_due`, `bill_overdue`, `debt_due`, `goal_milestone`, `goal_completed`
- Generated by: Supabase database triggers or application-level checks on relevant events
- Displayed in notification bell dropdown, sorted by created_at DESC
- Unread count badge on bell icon
- Mark individual or all as read
- Auto-cleanup: delete notifications older than 90 days

### Permissions & Authorization
- All features are per-user (RLS enforced)
- No role-based restrictions (single-user personal app)
- All API routes require authenticated session

## 7. Data Requirements

### New Database Tables

```
custom_categories (user-owned categories)
├── id: UUID PK
├── user_id: UUID FK → auth.users
├── name: TEXT NOT NULL
├── name_en: TEXT
├── icon: TEXT NOT NULL (Material Symbol name)
├── color: TEXT NOT NULL (hex)
├── type: TEXT NOT NULL ('expense' | 'income' | 'both')
├── sort_order: INT DEFAULT 0
├── created_at: TIMESTAMPTZ
└── UNIQUE(user_id, name)

category_budgets (per-category monthly budgets)
├── id: UUID PK
├── user_id: UUID FK → auth.users
├── category_id: UUID FK → categories
├── custom_category_id: UUID FK → custom_categories (nullable, one of the two)
├── amount: BIGINT NOT NULL
├── month: DATE NOT NULL (first day of month)
├── created_at: TIMESTAMPTZ
└── UNIQUE(user_id, category_id/custom_category_id, month)

bill_reminders
├── id: UUID PK
├── user_id: UUID FK → auth.users
├── name: TEXT NOT NULL
├── category_id: UUID (nullable)
├── custom_category_id: UUID (nullable)
├── frequency: TEXT NOT NULL ('weekly' | 'monthly' | 'yearly')
├── due_day: INT NOT NULL
├── next_due_date: DATE NOT NULL
├── last_amount: BIGINT (last paid amount, for reference)
├── wallet_id: UUID FK → wallets (nullable)
├── is_active: BOOLEAN DEFAULT true
├── created_at: TIMESTAMPTZ
└── updated_at: TIMESTAMPTZ

debts
├── id: UUID PK
├── user_id: UUID FK → auth.users
├── contact_name: TEXT NOT NULL
├── type: TEXT NOT NULL ('lent' | 'borrowed')
├── total_amount: BIGINT NOT NULL
├── due_date: DATE (nullable)
├── is_installment: BOOLEAN DEFAULT false
├── installment_count: INT (nullable)
├── monthly_payment: BIGINT (nullable)
├── is_settled: BOOLEAN DEFAULT false
├── note: TEXT (nullable)
├── created_at: TIMESTAMPTZ
└── updated_at: TIMESTAMPTZ

goals
├── id: UUID PK
├── user_id: UUID FK → auth.users
├── name: TEXT NOT NULL
├── target_amount: BIGINT NOT NULL
├── target_date: DATE (nullable)
├── is_completed: BOOLEAN DEFAULT false
├── created_at: TIMESTAMPTZ
└── updated_at: TIMESTAMPTZ

notifications
├── id: UUID PK
├── user_id: UUID FK → auth.users
├── type: TEXT NOT NULL
├── title: TEXT NOT NULL
├── message: TEXT NOT NULL
├── is_read: BOOLEAN DEFAULT false
├── reference_id: UUID (nullable, polymorphic)
├── reference_type: TEXT (nullable: 'budget', 'bill', 'debt', 'goal')
├── created_at: TIMESTAMPTZ
└── INDEX(user_id, is_read, created_at DESC)
```

### Schema Modifications to Existing Tables

```
transactions (ADD columns)
├── wallet_id: UUID FK → wallets (nullable, backfill to default wallet)
├── goal_id: UUID FK → goals (nullable)
├── debt_id: UUID FK → debts (nullable)
├── bill_reminder_id: UUID FK → bill_reminders (nullable)
└── INDEX(user_id, wallet_id, transaction_date DESC)

wallets (ADD columns)
├── is_default: BOOLEAN DEFAULT false
└── (balance column becomes DEPRECATED — computed from transactions)
```

### API Endpoints (new)
- `POST /api/insights` — AI-generated financial insights
- `GET /api/export` — CSV export by date range
- CRUD operations for new entities handled via Supabase client directly (no separate API routes needed)

### State Management
- All data fetched via Supabase client, no additional caching layer
- AI insights cached 7 days (store `last_generated` timestamp, re-generate if stale)
- Notification count polled on page load (or Supabase realtime subscription)

## 8. Functional Requirements

### Phase 2a — Foundation
- [ ] Add `wallet_id` column to transactions table (nullable FK)
- [ ] Add `is_default` column to wallets table
- [ ] Create database function `get_wallet_balance(wallet_id)` returning computed balance
- [ ] Migrate existing transactions to default wallet per user
- [ ] Update all transaction INSERT operations to include wallet_id
- [ ] Update WalletCards to display computed balance instead of static balance
- [ ] Update EditTransactionForm with wallet selector (if user has multiple wallets)
- [ ] Create `custom_categories` table with RLS
- [ ] Build "Thêm danh mục" UI in category picker (icon picker, color picker, name input)
- [ ] Update all category queries to merge default + custom categories
- [ ] Update Gemini parse prompt to recognize custom categories
- [ ] Create `category_budgets` table with RLS
- [ ] Build budget setting UI per category in Stats tab
- [ ] Build budget progress bars per category with warning/exceeded states
- [ ] Create in-app notification for budget threshold (80%) and exceeded (100%)

### Phase 2b — Core Financial Features
- [ ] Create `bill_reminders` table with RLS
- [ ] Build bill reminder creation form (name, category, frequency, due day)
- [ ] Build "Hoá đơn sắp tới" section on Home page
- [ ] Implement bill due date notification generation (daily check)
- [ ] Build bill payment confirmation flow (enter amount → create transaction)
- [ ] Auto-advance `next_due_date` after payment
- [ ] Create `debts` table with RLS
- [ ] Build debt/installment list page with "Cho vay" / "Đi vay" sections
- [ ] Build debt creation form (contact, amount, type, due date, installment options)
- [ ] Build repayment logging (amount input → creates transaction with debt_id)
- [ ] Implement auto-settle when remaining_amount <= 0
- [ ] Add `debt_id` column to transactions table
- [ ] Create `goals` table with RLS
- [ ] Build goals section in Stats tab with progress bars
- [ ] Build goal creation form (name, target amount, optional deadline)
- [ ] Add `goal_id` column to transactions table
- [ ] Update Gemini parse prompt to extract goal references from voice/text
- [ ] Implement fuzzy goal name matching for linking
- [ ] Implement auto-complete when goal reached

### Phase 2c — Analytics & Export
- [ ] Build month-over-month spending line chart (past 6-12 months)
- [ ] Build category spending stacked bar chart over time
- [ ] Build this month vs. last month comparison card
- [ ] Create `POST /api/insights` endpoint with Gemini integration
- [ ] Build AI insights card in Stats tab ("Phân tích từ AI")
- [ ] Implement 7-day insight caching
- [ ] Create `GET /api/export` endpoint (CSV with UTF-8 BOM)
- [ ] Build export UI with date range picker and download button

### Phase 2d — Wallet Transfers
- [ ] Implement transfer transaction type (from wallet → to wallet)
- [ ] Build transfer UI (select source wallet, destination wallet, amount)
- [ ] Display transfers in history with distinct icon/style

### Cross-Cutting
- [ ] Create `notifications` table with RLS
- [ ] Build notification bell dropdown in TopBar with unread count
- [ ] Build notification list UI (mark read, dismiss)
- [ ] Implement notification generation triggers for: budget alerts, bill due, debt due, goal milestones
- [ ] Auto-cleanup notifications older than 90 days

## 9. Non-Functional Requirements

- **Performance:** Stats page with charts must load < 2s; computed wallet balances via DB function must respond < 200ms; AI insights generation < 5s
- **Reliability:** All financial calculations use BIGINT (no floating point); transaction + wallet updates in same DB call where possible
- **Security:** RLS on all new tables; API routes require authenticated session; export endpoint rate-limited (max 10 exports/hour)
- **Accessibility:** WCAG 2.1 AA; all charts have text alternatives; color-blind safe indicators
- **Browser Support:** Modern mobile browsers (Chrome, Safari iOS 15+)
- **Mobile:** Touch-optimized — all tap targets ≥ 44px; swipe gestures where appropriate

## 10. Dependencies & Integrations

- **Supabase:** New tables, RLS policies, database functions, potential pg_cron for daily bill/debt checks
- **Gemini 2.5 Flash:** Updated parse prompts (custom categories, goal extraction), new insights endpoint
- **Chart library:** Need to evaluate — options: Chart.js, Recharts, or lightweight alternatives (currently no chart library in project; Stats page uses custom SVG)
- **CSV generation:** Server-side, no external library needed (use native string building with proper encoding)
- **Date handling:** May need date-fns or similar for recurring date calculations (frequency, next_due_date advancement)

## 11. Impact & Considerations

### Schema Migration
- Adding `wallet_id` to transactions requires backfill migration for all existing records
- `wallet.balance` column becomes deprecated (computed from transactions) — existing code reading `wallet.balance` must switch to computed function
- Breaking change: WalletCards, StatsContent, Dashboard all need updates

### Affected Components (existing)
- `components/WalletCards.tsx` — computed balance instead of static
- `components/Dashboard.tsx` — wallet selector state, notification badge
- `components/StatsContent.tsx` — budget per category, trend charts, AI insights, goals section
- `components/EditTransactionForm.tsx` — wallet selector, goal/debt linking
- `components/TextInput.tsx` — wallet assignment on transaction create
- `components/VoiceMicButton.tsx` — wallet assignment on voice transaction
- `components/TopBar.tsx` — notification bell with unread count
- `components/HistoryContent.tsx` — wallet filter option
- `app/api/parse/route.ts` — custom categories in prompt, goal extraction
- `app/api/voice-parse/route.ts` — same parse prompt updates
- `lib/types.ts` — new interfaces for all new entities

### New Pages
- `/debts` — Debt and installment management
- `/goals` — Savings goals (or integrated into Stats)
- `/settings` — Category management, export (or integrated into existing pages)
- `/notifications` — Full notification list (or as a sheet from TopBar)

### Risks
- Wallet balance migration: must verify computed balance matches expected values after migration
- Gemini goal name matching: fuzzy matching may produce false positives with short Vietnamese goal names
- Chart library bundle size: need to pick lightweight option to maintain PWA performance
- Daily bill/debt check: needs a reliable trigger mechanism (Supabase pg_cron, Vercel cron, or check-on-page-load)

## 12. Success Metrics

- **Retention:** Daily active users increase after V2 features launch (bill reminders drive daily returns)
- **Engagement:** Average transactions per user per week increases (automated bill payments, debt tracking)
- **Feature adoption:** >50% of active users set at least one category budget within 30 days
- **Goal completion:** Users with savings goals save 20%+ more than users without
- **AI insights:** >60% of users who see insights return to Stats tab within 7 days

## 13. Open Questions / Risks

1. **Chart library selection** — Recharts (popular, React-native) vs. Chart.js (lighter) vs. custom SVG (no dependency, more work). Needs research.
2. **Daily cron mechanism** — Supabase pg_cron vs. Vercel Cron Jobs vs. check-on-page-load for bill/debt notifications. Trade-off: reliability vs. complexity.
3. **Goal fuzzy matching** — How tolerant should matching be? "iPhone" matches "Mua iPhone 16 Pro Max"? Need to define matching threshold.
4. **Notification delivery timing** — In-app only means user must open app to see alerts. Is this acceptable for bill due dates, or do we need to fast-track push notifications?
5. **Custom category icon picker** — Full Material Symbols set is 2500+ icons. Need to curate a subset (~50-80) relevant to finance. Which icons to include?
6. **Wallet balance migration** — If existing wallet.balance values don't match transaction sums, which is the source of truth during migration?
7. **Stale AI insights** — 7-day cache means insights could be outdated mid-week. Should we allow manual refresh?

---

## Phasing Summary

| Phase | Features | Schema Changes | Dependencies |
|-------|----------|---------------|--------------|
| **2a — Foundation** | Wallet-Transaction linking, Custom categories, Budget per category, Notifications system | `transactions.wallet_id`, `custom_categories`, `category_budgets`, `notifications`, `wallets.is_default` | None |
| **2b — Core** | Bill reminders, Debt/Installment tracking, Savings goals | `bill_reminders`, `debts`, `transactions.goal_id`, `transactions.debt_id`, `transactions.bill_reminder_id`, `goals` | Phase 2a (wallet linking, notifications) |
| **2c — Analytics** | Trend charts + AI insights, CSV export | None (reads existing data) | Phase 2a (accurate wallet balances, category budgets for context) |
| **2d — Transfers** | Multi-wallet transfers | None (uses existing wallet + transaction schema) | Phase 2a (wallet-transaction linking) |

---

## Recommended Next Steps

**Research Stage:** RECOMMENDED
- Reasoning: Multiple technical unknowns need investigation before architecture
- Focus areas:
  - Chart library evaluation (bundle size, SSR compatibility, dark theme support)
  - Supabase computed columns / database functions for wallet balance
  - pg_cron vs. Vercel Cron vs. on-load for daily checks
  - Fuzzy string matching approach for Vietnamese goal names
  - Curating Material Symbols icon subset for category picker

**Architecture Stage:** RECOMMENDED
- Reasoning: Significant schema changes, new tables, cross-feature dependencies, notification system design
- Focus areas:
  - Database migration strategy (wallet_id backfill, balance deprecation)
  - Notification system architecture (triggers vs. application-level)
  - Category system redesign (merging default + custom in queries)
  - State management for new entities across pages
  - Component hierarchy for new pages/sections

**Suggested Workflow:**
Spec → Research → Architecture → Plan (per phase, starting with Phase 2a)
