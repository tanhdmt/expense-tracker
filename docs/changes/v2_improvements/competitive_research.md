# Competitive Research: Personal Finance Apps (2025-2026)

> Raw research data from 10+ apps. Used to inform `spec_v2_enhanced.md`.

---

## MoneyLover (Finsify, Vietnam) — 10M+ users

### Wallet System
- **Wallet types**: Basic (cash/bank), Credit Card (limit, due date, statement), Savings/Goal (target amount, deadline), Linked (bank sync), Shared
- Free: 1 wallet. Premium: unlimited
- Wallets are the core organizational unit
- Per-wallet category enable/disable (v8.40+)
- Global categories across wallets (v8.0)

### Transaction Flow
- **5 types**: Expense, Income, Transfer, Debt, Loan
- Fields: amount, category (hierarchical), wallet, date, note, contact, location, event, photo, exclude-from-report toggle, reminder
- Input methods: manual, AI assistant (v8.39 NL input), home widget, receipt scanning, recurring auto-create, bank sync
- Travel Mode: auto-tags all transactions to active travel event

### History
- View by Transaction (chronological) or by Category
- Time periods: Day / Week / Month / Quarter / Year / All / Custom
- Up to 20 tabs for swipe navigation
- Shows opening balance, closing balance, total inflow/outflow per period
- Filter by wallet, category, time range

### Budgets
- Per category, per wallet (or all wallets)
- Multi-category budgets (v8.64, March 2026)
- Periods: weekly, monthly, quarterly, yearly, custom
- Free: 1 budget per wallet. Premium: unlimited
- Spending predictions with advice
- Shared wallet budgets (v8.60)

### Reports
- Pie charts (category %), bar graphs (trends), net income charts
- Opening/closing balance per period
- Time periods: daily to yearly + custom
- Transfer excluded by default
- Premium: cross-wallet reports

### Debt/Loan
- Debt (payable) and Loan (receivable) as transaction types
- Partial repayment supported
- Remaining balance auto-updates
- Due date reminders
- View from Account tab → Debts section

### Bill Reminders
- Recurring transactions: auto-appear on schedule (daily/weekly/monthly/yearly)
- Bills: repeat by day/week/month/year, configurable cycles, end conditions
- Push notifications before due date

### Savings Goals
- Goal Wallet type: name, target amount, initial amount, expected completion date
- Track deposits over time
- Visual progress

### Categories
- Three types: Expense, Income, Debt/Loan
- Hierarchical: parent → subcategories (e.g., Food & Beverage → Coffee, Lunch, Snacks, Groceries)
- Custom categories and subcategories
- Custom icons, colors, labels

### AI Features (2025-2026)
- AI Assistant (v8.39): Natural language input ("type like chatting")
- Home screen AI shortcut
- Receipt scanning with auto-extraction
- Smart budget predictions
- Community MCP server for programmatic access

### Export
- Google Sheets (v8.4+, Premium)
- CSV (comma/semicolon/tab delimiter, Premium)
- Excel via companion app (Premium)

### Pricing
- Premium Lifetime: $19.99 (sometimes $9.99-$11.99)
- Linked Wallet: $2.49-$2.99/month separate subscription
- Icon packs: $1.99-$4.99

---

## YNAB (You Need A Budget) — $14.99/mo

### Core Philosophy
Zero-based envelope budgeting. Every dollar assigned to a category before spending. "Give every dollar a job."

### Key Features
- **Account types**: Budget (checking, savings, cash, credit card), Loan (mortgage, auto, student), Tracking (investments, property)
- **Categories = envelopes**: money flows into categories, not accounts
- **Targets**: monthly amount, savings target by date, weekly spending
- **Auto-Assign**: AI suggests allocations based on targets + history
- **Age of Money**: unique metric — how old dollars are when spent (goal: 30+ days)
- **Loan Planner**: simulate extra payments, see interest savings
- **Credit card**: spending auto-moves budgeted funds to payment category
- **Scheduled transactions**: future/repeating with approval or auto-enter
- **YNAB Together**: up to 6 people share subscription, each with own budget
- **Reports**: Spending breakdown (pie), Spending trends (bar + trendline), Income vs Expense, Net Worth (line)
- **Reflect**: dashboard combining all insights
- **Export**: CSV of transactions + full budget

### Unique Takeaways for Chi Tiêu
- Category-as-envelope philosophy (we're not adopting this but it's influential)
- Age of Money metric (unique, not adopting)
- Loan Planner with interest simulation (could be V3)
- Credit card auto-payment tracking (adopted in wallet types)

---

## Wallet by BudgetBakers — ~$3.79/mo or $22.99 lifetime

### Key Features
- **Account types**: Cash, bank, savings, credit card, retirement, business, investment (stocks/ETFs)
- **Transaction fields**: amount, account, category, note, labels, payee, date, payment type, warranty, status, location, receipt photo, split transactions
- **Budgets**: per-category, per-account, or overall. Weekly/monthly/custom. Notifications.
- **MCP AI integration**: connect AI assistants to query financial data in natural language in real-time
- **Auto-categorization**: AI learns from habits
- **Automatic Rules**: custom rules for imported transactions
- **Predictive analytics**: spending predictions and recommendations
- **Debts**: track personal loans (lent/borrowed) with repayment
- **Goals**: savings targets linked to accounts
- **Planned Payments**: repeating transactions with reminders
- **ShareCost**: companion app for group expense splitting
- **Export**: CSV, XLS (Premium)

### Unique Takeaways
- MCP integration for AI queries (our AI chat stretch goal aligns)
- Investment tracking (deferred)
- Predictive analytics (adopted as spending prediction)

---

## Spendee — Plus: $1.99/mo, Premium: $5.99/mo

### Key Features
- **Wallet types**: Cash, bank-connected, e-wallet (PayPal), crypto (Coinbase, blockchain)
- **Labels system**: cross-category tags (e.g., "vacation", "birthday") — more flexible than subcategories
  - One transaction can have multiple labels
  - Filter/report by label across all categories
  - Free: 1 label. Plus/Premium: unlimited
- **AI Receipt Scanner**: OCR-based with auto-fill (category, amount, date, note)
- **Auto-categorization**: ML engine learns from corrections
- **Shared wallets**: for couples/flatmates (Plus+)
- **Crypto tracking**: direct blockchain address monitoring
- **Reports**: Donut/pie, line charts, infographics, charts exportable (Premium)
- **Categories**: 25 defaults, custom supported. Uses icons as identifiers.

### Unique Takeaways
- **Labels system adopted** — cross-category tagging is more flexible than rigid subcategories for events/trips
- Receipt scanner (deferred)
- Crypto tracking (deferred)

---

## Monefy — ~$2.50 one-time

### Key Features
- **Extreme simplicity**: one-tap entry with calculator wheel
- **Pie chart as home screen**: instant visual of spending distribution
- **Privacy-first**: no bank access, no passwords, local data
- **Period navigation**: day/week/month/year/custom with swipe
- **Widget**: home screen quick-add
- **Categories**: pre-defined with custom (Pro), color-coded wheel

### Unique Takeaways
- **Simplicity principle**: don't over-complicate. Our voice-first UX is our simplicity play.
- **Period navigation with swipe**: adopted for History + Stats
- **Pie chart prominence**: our donut chart in Stats could be more prominent

---

## PocketGuard — $6.25/mo (no free tier)

### Key Features
- **"In My Pocket" / Leftover metric**: after bills/goals/necessities, how much left to spend
- **ML auto-categorization** that improves over time
- **Predictive payment alerts**
- **Subscription detection**: auto-scan for recurring charges, cancellation guidance
- **Bill negotiation**: via Billshark partnership
- **Debt payoff planner**: avalanche and snowball methods
- **Smart budget suggestions**: AI-driven spending limits based on history

### Unique Takeaways
- "Leftover" metric is compelling UX (could be V3 feature)
- Subscription detection requires bank linking (deferred)
- Debt payoff strategies (avalanche/snowball) could enhance our debt tracking

---

## Goodbudget — Free (limited) or $10/mo

### Key Features
- **Pure envelope budgeting**: digital implementation of physical envelopes
- **Three envelope types**: Regular (monthly/weekly), Annual (yearly expenses), Goal (one-time targets)
- **Household sharing**: multiple family members, real-time sync
- **Web app + mobile**: rare for budget apps
- **Intentionally manual**: no AI, no bank linking on free tier
- **Annual envelopes**: auto-calculate fill amounts based on due dates

### Unique Takeaways
- Household sharing (deferred to V3)
- Annual budget type (e.g., Tết expenses) — interesting concept

---

## Fortune City — Gamified

### Key Features
- **City-building simulation**: every transaction = city development
- **Streak tracking**: consecutive daily logging = rewards
- **100+ building styles, vehicles, citizens**
- **3M+ users; 3x retention improvement** via gamification

### Unique Takeaways
- Gamification drives retention (out of scope but noteworthy)
- Streak concept could be a lightweight add (daily logging streak counter)

---

## CoinKeeper

### Key Features
- **Drag-and-drop coin interface**: tactile money management
- **AI Assistant (v4.1, 2025)**: NL queries + voice input + spending analysis
  - "How much did I spend on food in June?"
  - "What do I spend the most money on?"
- **Family shared budgeting**: multi-device sync

### Unique Takeaways
- AI assistant with NL queries — validates our V2.5 stretch goal
- Voice input for transactions — we already have this

---

## Money Manager (Realbyte) — 20M+ downloads

### Key Features
- **Double-entry bookkeeping**: accounting-grade precision
- **Installment tracking**: input period, view remaining amount, total balance
- **Credit card settlement**: billing account, settlement date, payment date management
- **PC sync**: Wi-Fi sync for editing on larger screens
- **Multiple photos per transaction** (2025 update)
- **Account groups**: collapse/expand (2025 update)

### Unique Takeaways
- Installment tracking UX (our spec already covers this)
- Credit card settlement management (adopted in wallet types)

---

## Industry Trends Summary (2025-2026)

1. **AI Copilots**: Conversational finance replacing forms (MoneyLover, CoinKeeper, Copilot Money, Cleo)
2. **Predictive Analytics**: "At this rate you'll spend X by month end" (PocketGuard, Wallet, YNAB)
3. **Automation > Manual**: 40% higher retention with auto-features
4. **Subscription Detection**: now standard in premium apps
5. **Flexible Time Periods**: day/week/month/quarter/year/custom is table stakes
6. **Wallet Types**: credit card, savings goal, linked bank as distinct behaviors
7. **Agentic AI**: AI that acts (moves money, adjusts budgets), not just advises
8. **Financial Wellness**: behavioral nudges + mental health awareness
9. **Market Growth**: $25.8B (2026) → $167.56B (2035), CAGR 20.57%

---

## Feature Adoption Matrix for Chi Tiêu V2

| Feature (from competitors) | Adopted? | Phase | Source App(s) |
|---------------------------|----------|-------|---------------|
| Wallet types (cash/bank/credit/savings) | ✅ Yes | 2a | MoneyLover, YNAB, Wallet |
| Transfers as first-class type | ✅ Yes | 2a | MoneyLover, YNAB, all |
| Subcategories (parent → child) | ✅ Yes | 2a | MoneyLover, YNAB |
| Labels (cross-category tags) | ✅ Yes | 2b | Spendee |
| Savings goal as wallet type | ✅ Yes | 2b | MoneyLover |
| Period navigation (swipe) | ✅ Yes | 2c | MoneyLover, Monefy |
| Flexible time periods | ✅ Yes | 2c | All competitors |
| Opening/closing balance | ✅ Yes | 2c | MoneyLover, Money Manager |
| View by category in history | ✅ Yes | 2c | MoneyLover |
| Income vs expense dual bars | ✅ Yes | 2c | MoneyLover |
| Report drill-down | ✅ Yes | 2c | MoneyLover |
| Spending prediction | ✅ Yes | 2c | PocketGuard, Wallet |
| Transaction duplication | ✅ Yes | 2d | MoneyLover, Money Manager |
| AI conversational assistant | ✅ Stretch | 2.5 | MoneyLover v8.39, CoinKeeper v4.1 |
| Multi-category budgets | ✅ Yes | 2a | MoneyLover v8.64 |
| Wallet-scoped budgets | ✅ Yes | 2a | MoneyLover |
| Per-wallet categories | ⏳ V3 | — | MoneyLover v8.40 |
| Bank linking / Plaid | ⏳ V3 | — | PocketGuard, Wallet, Spendee |
| Subscription detection | ⏳ V3 | — | PocketGuard |
| Receipt scanning / OCR | ⏳ V3 | — | Spendee, MoneyLover |
| Multi-currency | ⏳ V3 | — | All competitors |
| Shared/family wallets | ⏳ V3 | — | MoneyLover, Goodbudget, YNAB |
| Investment tracking | ⏳ V3+ | — | Wallet |
| Crypto tracking | ⏳ V3+ | — | Spendee |
| Gamification | ❌ No | — | Fortune City |
| Envelope budgeting | ❌ No | — | YNAB, Goodbudget |
| Double-entry bookkeeping | ❌ No | — | Money Manager |
| Debt payoff strategies | ⏳ V3 | — | PocketGuard |
| Age of Money | ❌ No | — | YNAB (too niche) |
