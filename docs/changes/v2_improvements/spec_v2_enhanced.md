# Specification: V2 Enhanced — Personal Finance Features (Competitive-Informed)

> **This is a separate, enhanced spec based on deep competitive analysis of 10+ apps.**
> Compare with `spec.md` (original) to see what changed and why.

---

## 0. Competitive Analysis Summary

### Apps Researched (2025-2026 features)

| App | Key Takeaway for Chi Tiêu |
|-----|---------------------------|
| **MoneyLover** (VN) | Wallet-as-core-unit model, 5 transaction types, hierarchical categories, per-wallet budgets, AI assistant, travel mode |
| **YNAB** | Zero-based envelope budgeting, "Age of Money" metric, category = envelope philosophy, loan planner |
| **Wallet (BudgetBakers)** | MCP AI integration, investment tracking, predictive analytics, 15K+ bank connections |
| **Spendee** | Labels (cross-category tags), AI receipt scanner, crypto wallet tracking, beautiful design |
| **Monefy** | Extreme simplicity — one-tap entry, pie chart as home screen, zero bank access |
| **PocketGuard** | "In My Pocket" leftover metric, ML auto-categorization, subscription detection, bill negotiation |
| **Goodbudget** | Pure envelope method, household sharing, goal/annual envelope types |
| **Fortune City** | Gamification drives 3x retention — city-building for consistency |
| **CoinKeeper** | Drag-and-drop coin interface, AI assistant v4.1 with voice + NL queries |
| **Money Manager (Realbyte)** | Double-entry bookkeeping, installment tracking, PC sync, credit card settlement management |

### Industry Trends (2025-2026)
1. **AI Copilots** — conversational finance replacing form-based input (CoinKeeper, MoneyLover, Copilot Money)
2. **Predictive Analytics** — "at this rate you'll hit X by month end" forecasting
3. **Automation > Manual** — apps with auto features see 40% higher retention
4. **Subscription Detection** — auto-scanning for recurring charges now standard in premium apps
5. **Flexible Time Periods** — day/week/month/quarter/year/custom is table stakes for reports
6. **Wallet Types** — credit card, savings goal, linked bank as distinct wallet behaviors, not just labels

---

## 1. Problem Statement

*(Same as original spec, with additions)*

The current MVP covers basic transaction CRUD (voice/text input, edit, delete), static wallet display, and simple monthly stats. Competitive analysis reveals additional gaps:

- **No wallet types** — all wallets are identical containers. MoneyLover/Wallet differentiate credit cards (with billing cycles, limits) from cash/savings.
- **Flat categories** — no subcategories. MoneyLover uses parent→child hierarchy (e.g., "Ăn uống" → "Cà phê", "Bữa trưa", "Đồ ăn vặt").
- **Rigid time periods** — stats and history are month-locked. Every major competitor offers day/week/month/quarter/year/custom navigation.
- **No transfer type** — transferring between wallets is a fundamental operation (MoneyLover, YNAB, Spendee all support it natively).
- **No AI conversational assistant** — our voice/text parsing is transactional. MoneyLover and CoinKeeper now offer NL queries ("Tháng này tôi chi bao nhiêu cho ăn uống?").

---

## 2. Goals

*(Expanded from original spec)*

**Original goals preserved:**
- Enable users to automate repetitive financial tracking
- Provide granular budget control per spending category
- Allow category customization
- Support debt and installment tracking
- Motivate saving via goal tracking
- Deliver actionable financial insights via AI
- Allow data export
- Link wallets to transactions

**New goals from competitive analysis:**
- **Elevate wallet model** with typed wallets (cash, credit card, savings goal) — each with behavior-specific UI and logic
- **Support subcategories** for finer-grained tracking matching real spending habits
- **Flexible time navigation** in both history and reports (day/week/month/quarter/year/custom with swipe)
- **Support wallet transfers** as a first-class transaction type from day one (not deferred)
- **Show opening/closing balance** per period for accounting clarity
- **Enable per-wallet budget scoping** (budget Food only on "Ví tiền mặt" wallet)
- **Provide spending predictions** ("Nếu tiếp tục chi tiêu như vậy, cuối tháng bạn sẽ chi 8.5 triệu")

---

## 3. Non-Goals

*(Updated — some items moved to goals or re-scoped)*

- Multi-currency support (deferred to V3)
- Shared/family wallets (deferred to V3) — MoneyLover and Goodbudget have this but it adds significant complexity
- Web push notifications (V2 uses in-app only)
- Receipt/photo attachments (deferred — Spendee's AI receipt scanner is compelling but adds scope)
- ~~Transaction tags~~ → **Promoted to V2** as "Labels" (Spendee's model — cross-category tags)
- Onboarding wizard (deferred)
- ~~Multi-wallet transfers (deferred to Phase 2d)~~ → **Promoted to Phase 2a** (fundamental operation)
- Strict budget blocking (warnings only)
- Deleting or editing default categories
- Bank linking / Plaid integration (deferred to V3 — significant infra)
- Gamification (Fortune City's approach is compelling but out of scope)
- Investment/stock tracking (deferred)
- Subscription auto-detection (deferred — requires bank linking)

---

## 4. User Stories

### Wallet System (Enhanced from original)

**Wallet Types:**
- As a user, I want to create wallets of different types (tiền mặt, thẻ ngân hàng, thẻ tín dụng, tiết kiệm) so each wallet behaves appropriately.
- As a user, I want my credit card wallet to show my credit limit, available credit, and payment due date so I can manage my card responsibly.
- As a user, I want my savings goal wallet to show progress toward a target amount with a deadline countdown.
- As a user, I want each transaction automatically assigned to my default wallet, with the option to choose a different wallet.
- As a user, I want to transfer money between wallets (e.g., from "Ví tiền mặt" to "Tiết kiệm") and see it reflected in both balances.

**Wallet Balance:**
- As a user, I want wallet balances computed from actual transactions (not static) so the numbers are always accurate.
- As a user, I want to see opening balance and closing balance for any time period I view.

### Categories (Enhanced)

**Subcategories:**
- As a user, I want subcategories (e.g., "Ăn uống" → "Cà phê", "Bữa trưa", "Đồ ăn vặt") so I can track spending at a finer level.
- As a user, I want to view reports at parent category level or drill down to subcategory level.
- As a user, I want to create custom subcategories under existing parent categories.

**Custom Categories:**
- As a user, I want to create custom parent categories with icon and color.
- As a user, I want custom categories to appear after defaults in all pickers.

**Labels (NEW — inspired by Spendee):**
- As a user, I want to tag transactions with labels (e.g., "du lịch Đà Lạt", "sinh nhật", "dự án") so I can group spending across categories by event or purpose.
- As a user, I want to filter history and reports by label to see total cost of an event/trip.

### Budget per Category (Enhanced)

- As a user, I want to set monthly spending limits per category.
- As a user, I want to scope budgets to a specific wallet or all wallets (e.g., limit Food spending only from cash wallet).
- As a user, I want to create a budget across multiple categories at once (e.g., "Giải trí + Ăn ngoài" combined budget).
- As a user, I want to see a prediction: "Nếu tiếp tục, bạn sẽ chi X vào cuối tháng" based on current pace.
- As a user, I want progress bars with warning (80%) and exceeded (100%) states.
- As a user, I want a notification when I approach or exceed a budget.

### History / Transaction List (Enhanced)

- As a user, I want to **swipe left/right** to navigate between months in history (like MoneyLover).
- As a user, I want to switch time periods: ngày / tuần / tháng / quý / năm / tuỳ chỉnh.
- As a user, I want to see **opening balance** and **closing balance** for the selected period.
- As a user, I want to toggle between "Xem theo giao dịch" (by date) and "Xem theo danh mục" (by category).
- As a user, I want to filter by wallet to see transactions for a specific wallet.
- As a user, I want to filter by label to see transactions for a specific trip/event.
- As a user, I want to duplicate a transaction quickly for repeated spending.

### Bill Reminders (Same as original)
*(No significant changes from competitive analysis — our spec already covers this well)*

### Debt & Installment Tracking (Same as original)
*(MoneyLover's debt/loan as transaction types is interesting but our separate entity approach is cleaner for a personal app)*

### Savings Goals (Enhanced)

- As a user, I want to create savings goals with a target amount and optional deadline.
- As a user, I want savings goals to be represented as **savings goal wallets** (MoneyLover model) so deposits are just transfers to the goal wallet.
- As a user, I want to see progress bars and deadline countdown.
- As a user, I want voice/text AI to understand "Tiết kiệm 2 triệu để mua iPhone" and link the saving to the correct goal.

### Reports / Trend Charts (Significantly Enhanced)

- As a user, I want to select time period for reports: ngày / tuần / tháng / quý / năm / tuỳ chỉnh.
- As a user, I want to see **net income** (thu nhập - chi tiêu) for any period.
- As a user, I want a bar chart showing **income vs expense per week/month** (positive bars for income, negative for expense — like MoneyLover).
- As a user, I want to drill down: tap a bar → see daily breakdown for that week → see transactions for that day.
- As a user, I want category spending stacked view to understand where money goes over time.
- As a user, I want **spending predictions**: "Dựa trên tốc độ chi tiêu hiện tại, cuối tháng bạn sẽ chi ~8.5 triệu."
- As a user, I want AI-generated insights in Vietnamese with actionable advice.
- As a user, I want this-month vs last-month comparison at a glance.

### Wallet Transfers (Promoted from Phase 2d)

- As a user, I want to transfer between wallets: select source, destination, and amount.
- As a user, I want transfers excluded from income/expense reports by default (it's not spending or earning).
- As a user, I want transfers displayed distinctly in history (different icon/color, shows both wallets).

### Data Export (Same as original)

### AI Conversational Assistant (NEW — inspired by MoneyLover/CoinKeeper 2025-2026 trend)

- As a user, I want to ask questions in Vietnamese: "Tháng này tôi chi bao nhiêu cho ăn uống?" and get an answer.
- As a user, I want the AI to answer financial queries based on my actual data (not generic advice).
- As a user, I want the AI chat to be accessible from a chat icon on the home page.

> **Note:** This is a V2.5 stretch goal. Core V2 focuses on the structured features above. The AI assistant can be added incrementally since we already have Gemini integration.

---

## 5. UI/UX Requirements

### Design Reference
*(Same as original — dark theme, Be Vietnam Pro, Material Symbols, glass panels, indigo gradient)*

### Updated UI Components

**Wallet Cards (Enhanced)**
- Show wallet **type icon** (cash: wallet, bank: account_balance, credit: credit_card, savings: savings)
- Credit card wallet: show available credit / credit limit, payment due date badge
- Savings goal wallet: show progress bar toward target
- Tap wallet → wallet detail page with transaction list for that wallet

**Category Picker (Enhanced)**
- Two-level picker: select parent category → then optionally select subcategory
- "Thêm danh mục" for custom parent categories
- "Thêm danh mục con" for custom subcategories
- Icon picker (60 curated Material Symbols) + color picker (12 presets)

**Label System (NEW)**
- Label chips on transaction cards (small, colored tags)
- "Thêm nhãn" in transaction creation form
- Label filter in History page (horizontal chip row alongside category filters)
- Label report view: total spending per label

**History Page (Enhanced)**
- **Period selector** at top: swipe left/right between months (default) or tap to change period type
- **Period type toggle**: Tháng (default) | Tuần | Quý | Năm | Tuỳ chỉnh
- **Balance header**: "Đầu kỳ: X | Cuối kỳ: Y | Thu: +A | Chi: -B"
- **View mode toggle**: "Theo thời gian" (default) | "Theo danh mục"
- Category view: list of categories with totals, tap → transactions for that category
- Wallet filter: dropdown to filter by specific wallet
- FAB button for quick-add (from Stitch V2 design)

**Stats Page (Enhanced from Stitch V2 design)**
- **Period selector**: same as History (month tabs at top, swipeable)
- **Summary card**: Total balance, Thu nhập, Chi tiêu, Tiết kiệm
- **AI Insights card**: "Phân tích từ AI" with generated Vietnamese text
- **Income vs Expense chart**: bar chart with positive (income) and negative (expense) bars per week
- **Drill-down**: tap bar → see daily breakdown → tap day → see transactions
- **Spending prediction**: "Dự đoán cuối tháng: ~X VND" with trend indicator
- **Budget section**: per-category budget bars (normal/warning/exceeded)
- **Savings goals section**: goal cards with progress bars

**Manage Page (NEW — from Stitch V2 design)**
- **Bill reminders** section: list with status (overdue/upcoming/paid), "Thêm mới" + "Xem tất cả"
- **Nợ & Trả góp** section: Cho vay / Đi vay tabs, debt cards with progress
- **Danh mục chi tiêu** section: category grid with custom category management
- **Xuất báo cáo** section: date range picker + CSV export button

**Transfer UI (NEW)**
- Bottom sheet or dedicated form: source wallet → destination wallet → amount → note
- Arrow animation between wallet icons
- Distinct color in history (gray/neutral, not red/green)

**Notifications Page** *(Same as original spec)*

### User Interactions
*(Same as original — bottom sheets, loading states, error states, empty states, success animations)*

### Accessibility
*(Same as original — keyboard nav, ARIA labels, focus management, color-blind safe)*

---

## 6. Business Logic Requirements

### Wallet System (Enhanced)

**Wallet Types:**
```
wallets table (MODIFIED)
├── type: TEXT NOT NULL ('cash' | 'bank' | 'credit_card' | 'savings_goal')
├── is_default: BOOLEAN DEFAULT false
├── credit_limit: BIGINT (nullable, for credit_card type only)
├── payment_due_day: INT (nullable, 1-31, for credit_card type only)
├── target_amount: BIGINT (nullable, for savings_goal type only)
├── target_date: DATE (nullable, for savings_goal type only)
└── balance column DEPRECATED → computed from transactions
```

**Type behaviors:**
- `cash`: Simple wallet. Balance = SUM(income) - SUM(expense) + initial_balance.
- `bank`: Same as cash. Represents debit card / bank account.
- `credit_card`: Balance typically negative (= SUM of expenses - SUM of payments). Shows: remaining credit = credit_limit + balance. Due date notification 5 days before `payment_due_day`.
- `savings_goal`: Balance = SUM of incoming transfers. Progress = balance / target_amount * 100. Auto-complete when >= 100%.

**Wallet balance function:**
```sql
CREATE OR REPLACE FUNCTION get_wallet_balance(p_wallet_id UUID)
RETURNS BIGINT AS $$
  SELECT COALESCE(
    SUM(CASE
      WHEN type = 'income' THEN amount
      WHEN type = 'transfer_in' THEN amount
      WHEN type = 'expense' THEN -amount
      WHEN type = 'transfer_out' THEN -amount
      ELSE 0
    END),
    0
  ) + COALESCE(w.initial_balance, 0)
  FROM transactions t
  JOIN wallets w ON w.id = t.wallet_id
  WHERE t.wallet_id = p_wallet_id
  GROUP BY w.initial_balance;
$$ LANGUAGE sql STABLE SECURITY DEFINER;
```

### Transaction Types (Enhanced)

**Five types** (aligned with MoneyLover model):
```
transaction.type: 'expense' | 'income' | 'transfer' | 'debt' | 'loan'
```

**Transfer behavior:**
- Creates two linked records: one `transfer_out` from source, one `transfer_in` to destination
- Both share a `transfer_pair_id` UUID to link them
- Excluded from income/expense reports by default
- Displayed in history with distinct styling (gray, arrow icon, both wallet names)

**Debt/Loan behavior:**
- `debt`: I borrow money → increases a liability. Repayment reduces it.
- `loan`: I lend money → creates a receivable. Collection reduces it.
- Links to `debts` table via `debt_id` on transactions.

### Categories (Enhanced with Subcategories)

**Schema:**
```
categories table (MODIFIED)
├── parent_id: UUID FK → categories (nullable, NULL = parent category)
├── depth: INT DEFAULT 0 (0 = parent, 1 = subcategory)
└── All existing fields preserved
```

**Default subcategories example:**
```
Ăn uống (parent)
├── Cà phê
├── Bữa sáng
├── Bữa trưa
├── Bữa tối
├── Đồ ăn vặt
└── Đi chợ / Nấu ăn

Di chuyển (parent)
├── Xăng xe
├── Grab / Taxi
├── Xe buýt
└── Gửi xe
```

**Custom subcategories:**
- Users can add subcategories under any parent (default or custom)
- Max 10 subcategories per parent category
- Subcategories inherit parent's icon but can have custom color

**Reports:** Aggregate at parent level by default, drill-down to subcategory.

### Labels (NEW)

**Schema:**
```
labels (NEW table)
├── id: UUID PK
├── user_id: UUID FK → auth.users
├── name: TEXT NOT NULL
├── color: TEXT NOT NULL (hex)
├── created_at: TIMESTAMPTZ
└── UNIQUE(user_id, name)

transaction_labels (NEW junction table)
├── transaction_id: UUID FK → transactions
├── label_id: UUID FK → labels
└── PRIMARY KEY (transaction_id, label_id)
```

**Behavior:**
- A transaction can have 0-N labels
- Labels are cross-category (e.g., "Du lịch Đà Lạt" label spans Food, Transport, Hotel categories)
- Label filter in History: show all transactions with a specific label
- Label report: total spending per label with category breakdown
- Max 20 labels per user

### Budget (Enhanced)

**Schema changes:**
```
category_budgets (MODIFIED)
├── wallet_id: UUID FK → wallets (nullable, NULL = all wallets)
├── Additional: support multi-category via JSON array or junction table
```

**New features:**
- **Wallet-scoped budgets**: set budget for "Ăn uống" on "Ví tiền mặt" only
- **Multi-category budgets**: group categories (e.g., "Giải trí + Ăn ngoài" = 5 triệu)
- **Spending prediction**: `predicted_month_end = (spent_so_far / days_elapsed) * days_in_month`
- **Prediction notification**: "Dự đoán bạn sẽ chi 8.5 triệu vào cuối tháng, vượt ngân sách 3.5 triệu" when prediction > budget

### History Navigation (NEW)

**Period types:**
```typescript
type PeriodType = 'day' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
```

**Navigation:**
- Default period: month
- Swipe left/right to navigate between periods
- Period header shows: start date — end date
- Balance header: opening balance | closing balance | total income | total expense | net

**Opening balance:** Balance at start of period = SUM of all transactions before period start date.
**Closing balance:** Opening balance + net income during period.

**View modes:**
- "Theo thời gian": grouped by date (current behavior)
- "Theo danh mục": grouped by parent category with totals, tap to expand

### Reports (Enhanced)

**Time period flexibility:**
- Ngày / Tuần / Tháng / Quý / Năm / Tuỳ chỉnh
- Swipe navigation between periods (same as History)

**Income vs Expense chart:**
- Bar chart with dual bars per period unit
- Positive bars (green/primary) for income
- Negative bars (red/error) for expense
- Tap bar → drill-down to sub-period (month → weeks → days → transactions)

**Spending prediction:**
```
predicted_total = (current_spending / days_elapsed) * total_days_in_period
prediction_delta = predicted_total - budget (if set)
```
Display: "Dự đoán: ~8.500.000đ" with ↑↓ indicator vs last period

**Category drill-down:**
- Tap category in budget section → see subcategory breakdown
- Tap subcategory → see transactions

### Wallet Transfers (Promoted to Phase 2a)

**Behavior:**
- Source wallet: amount deducted
- Destination wallet: same amount added
- Two linked transaction records with shared `transfer_pair_id`
- Transfer UI: source wallet selector → destination wallet selector → amount → note
- Transfers to savings_goal wallets count toward goal progress

### Savings Goals (Enhanced — Goal Wallet Model)

**Two approaches compared:**

| Approach | Separate `goals` table (original spec) | Savings Goal Wallet (MoneyLover model) |
|----------|---------------------------------------|--------------------------------------|
| Data model | New table + `goal_id` on transactions | `wallets` table with `type = 'savings_goal'` |
| Adding savings | Special "savings" transaction type | Transfer from any wallet to goal wallet |
| Balance | Computed from tagged transactions | Computed from wallet balance (standard) |
| Complexity | New entity, new relations | Reuses existing wallet infrastructure |
| UI | Separate goals section | Goal wallets appear in wallet list |
| Voice integration | "Tiết kiệm 2 triệu mua iPhone" → tag transaction | "Chuyển 2 triệu sang quỹ iPhone" → transfer |

**Recommendation:** **Savings Goal Wallet** (MoneyLover model)
- Simpler data model — reuses wallet infrastructure
- Natural UX — "save money" = "transfer to savings wallet"
- Consistent with wallet-centric architecture
- Progress = wallet balance / target_amount

**This eliminates the need for a separate `goals` table and `goal_id` on transactions.**

### AI Features (Enhanced)

**AI Insights (same as original):**
- `POST /api/insights` with aggregated monthly data
- Vietnamese financial advisor persona
- 7-day cache per user per month

**Spending Prediction (NEW):**
- Simple linear extrapolation: `(current_spend / days_elapsed) * days_in_month`
- No AI needed — pure math
- Displayed in Stats and Budget sections

**AI Conversational Assistant (V2.5 stretch goal):**
- `POST /api/ai-chat` endpoint
- Input: user question in Vietnamese + context (current month data summary)
- Output: answer based on actual financial data
- Examples:
  - "Tháng này tôi chi bao nhiêu cho ăn uống?" → query + respond
  - "So sánh chi tiêu tháng này với tháng trước" → comparison
  - "Tôi có thể mua iPhone 16 Pro Max không?" → check savings goals + current pace
- Uses Gemini 2.5 Flash with function-calling to query Supabase
- **Scope:** Deferred to V2.5 — not in initial V2 phases

---

## 7. Data Requirements

### Modified Schema (vs Original Spec)

**Transactions table (MODIFIED from original):**
```
transactions (MODIFIED columns)
├── type: TEXT NOT NULL ('expense' | 'income' | 'transfer_in' | 'transfer_out' | 'debt_payment' | 'loan_collection')
│   ← was implicitly expense/income, now explicit with transfer + debt types
├── wallet_id: UUID FK → wallets (NOT NULL — always required, no nullable)
│   ← was nullable in original spec, now required
├── category_id: UUID FK → categories (nullable for transfers)
├── subcategory_id: UUID FK → categories (nullable, must be child of category_id)
├── debt_id: UUID FK → debts (nullable)
├── bill_reminder_id: UUID FK → bill_reminders (nullable)
├── transfer_pair_id: UUID (nullable, links two transfer records)
├── exclude_from_report: BOOLEAN DEFAULT false
└── INDEX(user_id, wallet_id, transaction_date DESC)

Note: goal_id REMOVED — savings goals are wallet transfers, no separate goal entity
```

**Wallets table (MODIFIED):**
```
wallets (MODIFIED columns)
├── type: TEXT NOT NULL DEFAULT 'cash' ('cash' | 'bank' | 'credit_card' | 'savings_goal')
├── is_default: BOOLEAN DEFAULT false
├── initial_balance: BIGINT DEFAULT 0
├── credit_limit: BIGINT (nullable, credit_card only)
├── payment_due_day: INT (nullable, 1-31, credit_card only)
├── target_amount: BIGINT (nullable, savings_goal only)
├── target_date: DATE (nullable, savings_goal only)
├── icon: TEXT DEFAULT 'wallet' (Material Symbol name)
├── color: TEXT DEFAULT '#a3a6ff'
└── balance column DEPRECATED → computed via RPC
```

**Categories table (MODIFIED):**
```
categories (ADD columns)
├── parent_id: UUID FK → categories (nullable, NULL = parent)
├── depth: INT DEFAULT 0 (0 = parent, 1 = child)
└── Existing columns preserved
```

**NEW: Labels + Transaction Labels:**
```
labels
├── id: UUID PK
├── user_id: UUID FK → auth.users
├── name: TEXT NOT NULL
├── color: TEXT NOT NULL
├── created_at: TIMESTAMPTZ
└── UNIQUE(user_id, name)

transaction_labels
├── transaction_id: UUID FK → transactions ON DELETE CASCADE
├── label_id: UUID FK → labels ON DELETE CASCADE
└── PRIMARY KEY (transaction_id, label_id)
```

**REMOVED from original spec:**
- `goals` table → replaced by savings_goal wallet type
- `transactions.goal_id` → savings achieved via transfers to goal wallets

**KEPT from original spec (unchanged):**
- `custom_categories` table
- `category_budgets` table (with added `wallet_id` column)
- `bill_reminders` table
- `debts` table
- `notifications` table
- `ai_insights` table (from research.md)

---

## 8. Functional Requirements (Revised Phasing)

### Phase 2a — Foundation + Transfers
- [ ] Add `type` column to wallets table (cash/bank/credit_card/savings_goal)
- [ ] Add `initial_balance`, `credit_limit`, `payment_due_day`, `target_amount`, `target_date` to wallets
- [ ] Make `wallet_id` NOT NULL on transactions (was nullable in original spec)
- [ ] Add `transfer_pair_id`, `exclude_from_report` to transactions
- [ ] Add explicit `type` column to transactions (expense/income/transfer_in/transfer_out/etc.)
- [ ] Create database function `get_wallet_balance(wallet_id)` with transfer support
- [ ] Migrate existing transactions to default wallet, set wallet type
- [ ] Update WalletCards to show type-specific UI (credit limit, goal progress)
- [ ] **Build transfer UI** (source → destination → amount) — promoted from Phase 2d
- [ ] Build wallet creation form with type selector
- [ ] Update all transaction INSERT operations to require wallet_id
- [ ] Add `parent_id`, `depth` to categories table
- [ ] Seed default subcategories (Ăn uống → Cà phê, Bữa trưa, etc.)
- [ ] Create `custom_categories` table with RLS
- [ ] Build "Thêm danh mục" UI (icon picker, color picker, name input, parent selector)
- [ ] Update category pickers to show parent → subcategory two-level selection
- [ ] Create `category_budgets` table with `wallet_id` scope
- [ ] Build budget setting UI per category in Stats tab
- [ ] Build budget progress bars with warning/exceeded states + spending prediction
- [ ] Create `notifications` table with RLS
- [ ] Build notification bell in TopBar with unread badge
- [ ] Build notification list UI
- [ ] **Add 4th nav tab "Quản lý"** and create `/manage` route

### Phase 2b — Core Financial Features
- [ ] Create `bill_reminders` table with RLS
- [ ] Build bill reminder creation form
- [ ] Build "Hoá đơn sắp tới" section on Home
- [ ] Implement daily cron job for bill/debt notifications
- [ ] Build bill payment confirmation flow → creates transaction
- [ ] Auto-advance `next_due_date` after payment
- [ ] Create `debts` table with RLS
- [ ] Build debt/installment list in Manage page
- [ ] Build debt creation form
- [ ] Build repayment logging (creates transaction with debt_id)
- [ ] Implement auto-settle when remaining ≤ 0
- [ ] Build **savings goal wallet** creation (type = savings_goal, target amount, deadline)
- [ ] Build savings goal cards with progress in Stats
- [ ] Transfer to savings_goal wallet updates goal progress automatically
- [ ] Update Gemini parse prompt to recognize goal references → suggest transfer to goal wallet
- [ ] Create `labels` and `transaction_labels` tables
- [ ] Build label management UI (create, edit, delete labels)
- [ ] Add label selector to transaction creation/edit forms
- [ ] Add label filter to History page

### Phase 2c — Enhanced Analytics & Export
- [ ] Build **period type selector** (ngày/tuần/tháng/quý/năm/tuỳ chỉnh) for History
- [ ] Implement **swipe navigation** between periods in History
- [ ] Build **opening/closing balance** header for History
- [ ] Build "Xem theo danh mục" view mode in History
- [ ] Add **wallet filter** to History
- [ ] Add **label filter** to History
- [ ] Build **income vs expense bar chart** with positive/negative bars
- [ ] Build **drill-down**: tap bar → sub-period → transactions
- [ ] Build **spending prediction** calculation and display
- [ ] Build month-over-month comparison card
- [ ] Create `POST /api/insights` endpoint with Gemini
- [ ] Build AI insights card in Stats ("Phân tích từ AI")
- [ ] Implement 7-day insight caching in `ai_insights` table
- [ ] Create `GET /api/export` endpoint (CSV with UTF-8 BOM)
- [ ] Build export UI with date range picker and download

### Phase 2d — Polish & Stretch
- [ ] Transaction duplication ("Nhân bản giao dịch")
- [ ] Credit card wallet: payment due date notifications (5 days before)
- [ ] Credit card wallet: available credit display
- [ ] Category drill-down in reports (parent → subcategory breakdown)
- [ ] Label-based reports (total spending per label)
- [ ] History search improvements (search by merchant, amount, note)
- [ ] Empty state illustrations for all new pages

### Phase 2.5 — AI Assistant (Stretch)
- [ ] `POST /api/ai-chat` endpoint with Gemini function-calling
- [ ] Chat UI (bottom sheet or dedicated page)
- [ ] Query handling: spending by category, comparisons, predictions
- [ ] Context injection: current month data summary

---

## 9. Key Differences: Original Spec vs Enhanced Spec

| Feature | Original Spec | Enhanced Spec | Reason |
|---------|--------------|---------------|--------|
| **Wallet types** | All wallets identical | 4 types: cash, bank, credit_card, savings_goal | MoneyLover model — different wallet types have different behaviors |
| **wallet_id on transactions** | Nullable | NOT NULL (required) | Wallet-centric architecture; every transaction must belong to a wallet |
| **Transfers** | Deferred to Phase 2d | Promoted to Phase 2a | Fundamental operation; every competitor has it day-one |
| **Savings goals** | Separate `goals` table + `goal_id` | Savings Goal Wallet type (reuses wallet infra) | Simpler data model, more natural UX (save = transfer to goal wallet) |
| **Categories** | Flat (one level) | Hierarchical (parent + subcategory) | MoneyLover, YNAB all use subcategories; finer-grained tracking |
| **Labels** | Not included (deferred) | New feature — cross-category tags | Spendee's killer feature; enables event/trip cost tracking |
| **History navigation** | Static monthly list | Swipe between periods, multiple period types | Every major competitor has this; users expect it |
| **Opening/closing balance** | Not shown | Shown per period in History | MoneyLover, Money Manager standard feature |
| **View by category** | Not available | Toggle in History page | MoneyLover feature; useful for "how much did I spend on X?" |
| **Budget scoping** | Per-category-per-month only | Per-category + per-wallet + multi-category + prediction | MoneyLover scopes by wallet; YNAB has category targets; prediction is 2026 trend |
| **Report time periods** | Monthly only | Day/week/month/quarter/year/custom | Table stakes — every major competitor supports this |
| **Income vs expense chart** | Spending line chart only | Dual bar chart (positive income, negative expense) per period | MoneyLover model; clearer visualization |
| **Drill-down reports** | Not available | Tap bar → sub-period → transactions | MoneyLover's report detail flow |
| **Spending prediction** | Not included | Linear extrapolation displayed in budget + stats | PocketGuard, Wallet by BudgetBakers trend; simple math, high value |
| **Transaction duplication** | Not included | Phase 2d | MoneyLover, Money Manager feature; reduces manual entry |
| **AI assistant** | Not included | Phase 2.5 stretch goal | MoneyLover v8.39, CoinKeeper v4.1 trend; conversational finance |
| **Transaction type field** | Implicit (inferred) | Explicit: expense/income/transfer/debt/loan | Cleaner data model; supports transfer + debt types properly |

---

## 10. Impact Assessment

### Additional Schema Complexity
- Wallet types add 5 columns to wallets table (manageable)
- Subcategories add 2 columns to categories table + seed data
- Labels add 2 tables (simple junction pattern)
- Transfer support adds 2 columns to transactions
- Goals table REMOVED (net simplification by using wallet type)

### Development Effort Delta
- Phase 2a: +2-3 days (transfers, wallet types, subcategories) vs original
- Phase 2b: -1 day (no separate goals table/logic) vs original
- Phase 2c: +3-4 days (period navigation, drill-down, prediction) vs original
- Phase 2d: +1-2 days (labels, transaction duplication)
- **Net: +5-8 days additional development** for significantly richer feature set

### Risk Assessment
- **Subcategories**: Migration of existing flat categories to hierarchical requires careful data migration
- **Wallet types**: Credit card logic (billing cycles, available credit) is complex edge territory
- **Period navigation**: Swipe gesture handling needs careful UX for touch targets
- **Spending prediction**: Simple linear model may produce misleading results early in month (e.g., day 1 → extrapolates one transaction × 30)

---

## 11. Phasing Summary (Revised)

| Phase | Features | Schema Changes | Delta from Original |
|-------|----------|---------------|-------------------|
| **2a — Foundation** | Wallet types, transfers, subcategories, custom categories, budgets (wallet-scoped + prediction), notifications, 4th nav tab | `wallets` type fields, `categories` parent_id, `transactions` transfer fields, `custom_categories`, `category_budgets`, `notifications` | **+Transfers, +Wallet types, +Subcategories** |
| **2b — Core** | Bill reminders, debt/installment tracking, savings goal wallets, labels | `bill_reminders`, `debts`, `labels`, `transaction_labels` | **+Labels, -Goals table (simplified to wallet type)** |
| **2c — Analytics** | Flexible time periods, swipe navigation, opening/closing balance, view by category, income vs expense chart, drill-down, spending prediction, AI insights, export | `ai_insights` | **+Period flexibility, +Drill-down, +Prediction, +View modes** |
| **2d — Polish** | Transaction duplication, credit card notifications, category drill-down reports, label reports, search improvements | None | **+Duplication, +Label reports** |
| **2.5 — AI** | Conversational AI assistant | None | **NEW phase** |

---

## 12. Recommended Next Steps

**Architecture Stage:** REQUIRED
- Wallet type system needs detailed component + data architecture
- Subcategory picker UX needs wireframing
- Transfer flow needs state management design
- Period navigation needs gesture handling architecture
- Drill-down report flow needs component hierarchy
- Labels system needs integration point mapping

**Suggested Workflow:**
Spec (original) → Research ✅ → **Spec Enhanced** ✅ → Architecture → Plan (Phase 2a) → Implement → Complete
