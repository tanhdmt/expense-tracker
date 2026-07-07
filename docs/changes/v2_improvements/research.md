# Research: V2 Improvements — Personal Finance Features

## 1. Research Objective

Investigate technical unknowns identified in the V2 spec and Stitch design review before committing to architecture and implementation. Key areas:

- Chart library selection for Stats page (trend charts, budget bars, goal progress)
- Navigation architecture change (3-tab → 4-tab + FAB)
- Notification system design (generation triggers, real-time delivery)
- Supabase computed wallet balance (database function vs application-level)
- Date/recurrence calculation for bill reminders
- AI insights integration (Gemini prompt, caching, cost)
- Custom category icon picker (icon subset, picker component)
- Design system delta analysis (V1 → V2 Stitch changes)

## 2. Research Questions

1. Which chart library best fits our constraints (PWA bundle size, dark theme, mobile touch, SSR)?
2. How should we architect the 4th nav tab ("Quản lý") and the floating action button on History?
3. What notification generation mechanism balances reliability vs complexity (DB triggers vs cron vs on-load)?
4. Can Supabase RPC functions compute wallet balances performantly at scale?
5. What date library (if any) is needed for bill recurrence logic?
6. What's the optimal Gemini prompt design for Vietnamese financial insights?
7. Which ~50 Material Symbols icons are most relevant for a Vietnamese finance category picker?

## 3. Investigation Areas

### 3.1 Chart Library Selection

**Context:** V2 Stats page requires:
- Monthly spending trend bar chart (7 bars, past months)
- Budget progress bars per category (3 states: normal/warning/exceeded)
- Savings goal progress bars
- Month-over-month comparison visualization

**Current approach:** V1 Stats uses custom SVG for the weekly bar chart and a CSS donut for budget. This works but doesn't scale to the V2 requirements (interactive charts, touch gestures, animations).

#### Comparison

| Library | Pros | Cons | Bundle Size | Dark Theme | SSR | Score |
|---------|------|------|-------------|------------|-----|-------|
| **Recharts** | React-native, declarative API, responsive containers, great docs | Larger bundle, depends on D3 | ~45KB gzip (+ D3 subset) | Via props/CSS | Yes (with SSR workaround) | 4 |
| **Chart.js + react-chartjs-2** | Lightweight core, canvas-based (performant), huge ecosystem | Imperative API wrapped in React, canvas accessibility concerns | ~25KB gzip | Built-in dark mode | Needs `<canvas>` (client-only) | 3 |
| **Nivo** | Beautiful defaults, dark theme built-in, responsive, animation | Heavy (D3 full), complex API | ~60KB+ gzip | Excellent | Partial | 3 |
| **Custom SVG/CSS** | Zero dependency, full control, minimal bundle | More development time, no interactivity built-in, must handle responsive/touch manually | 0KB | Full control | Yes | 3 |
| **Lightweight: unovis, frappe-charts** | Very small bundle, simple API | Less ecosystem, fewer features, may lack React wrappers | ~8-15KB gzip | Varies | Varies | 2 |

**Analysis:**
- The V2 designs show relatively simple charts (bar charts, progress bars) — not complex interactive visualizations
- Budget progress bars and goal progress bars are better implemented as **custom CSS** (Tailwind utility classes) — no chart library needed for these
- The main chart need is the **monthly spending trend bar chart** in Stats
- Given our PWA constraints (mobile-first, bundle size matters), we should minimize dependencies

**Recommendation:** **Hybrid approach**
- **Progress bars** (budget, goals): Custom Tailwind CSS components — zero dependency, matches current design system perfectly
- **Bar chart** (monthly trend): **Recharts** — best React integration, declarative, responsive. The ~45KB cost is acceptable for the Stats page if we code-split it (dynamic import)
- Alternative: If bundle size is critical, custom SVG bars (current V1 approach extended) with touch interaction

**Action needed:** Prototype both approaches, measure actual bundle impact with `next-bundle-analyzer`

---

### 3.2 Navigation Architecture: 4-Tab + FAB

**Context:** V2 designs show two navigation states:
- **Home flow screens** (Idle, Listening, Processing, Confirmation): Still show 3-tab nav (Trang chủ, Lịch sử, Thống kê)
- **Full app screens** (History, Stats, Manage, Notifications, Bills): Show 4-tab nav with "Quản lý" as 4th tab
- **History page**: Has a floating action button (FAB) for quick transaction add (circular, primary color, bottom-right)

**Current architecture:**
```
components/BottomNav.tsx — 3 static tabs
├── Trang chủ (/)
├── Lịch sử (/history)
└── Thống kê (/stats)
```

**V2 architecture needed:**
```
components/BottomNav.tsx — 4 tabs (conditional?)
├── Trang chủ (/)
├── Lịch sử (/history)
├── Thống kê (/stats)
└── Quản lý (/manage)      ← NEW

New routes:
├── /manage                  ← Unified management hub
├── /manage/bills            ← All Bill Reminders (or inline)
└── /notifications           ← Notification feed (accessed from TopBar bell)
```

**Design observation:** The Stitch designs are inconsistent — Home flow screens show 3 tabs while other screens show 4. This is likely a Stitch artifact. **Recommendation: Always show 4 tabs.**

**FAB pattern:**
- Positioned `fixed bottom-24 right-6` (above bottom nav)
- 64px circular button with primary gradient
- Icon: `add` (Material Symbol)
- Only visible on History page
- Tap → opens transaction creation flow (could reuse voice/text input from Home)

**Conclusion:** Straightforward routing change. No research needed — this is an architecture/implementation decision. The BottomNav component just needs a 4th item and the FAB is a simple positioned button.

---

### 3.3 Notification System Architecture

**Context:** V2 adds an in-app notification system for:
- Budget warnings (80% threshold) and exceeded (100%)
- Bill due dates and overdue alerts
- Debt due date approaching (3 days before)
- Savings goal milestones (25%, 50%, 75%, 100%)

**Spec says:** "Generated by Supabase database triggers or application-level checks on relevant events"

#### Comparison of Approaches

| Approach | Pros | Cons | Reliability | Complexity | Score |
|----------|------|------|-------------|------------|-------|
| **Supabase DB Triggers** | Runs on data change, no separate service, reliable | Limited to INSERT/UPDATE events, hard to debug, can't easily call external APIs | High (runs on every relevant DB change) | Medium (PL/pgSQL) | 4 |
| **Vercel Cron Jobs** | Runs on schedule, can check all conditions, easy to debug | Delayed (not real-time), needs endpoint, cold start cost | Medium (depends on schedule frequency) | Low (just an API route) | 4 |
| **Application-level checks (on page load)** | Simplest, no infra, runs in user context | Only fires when user opens app, could miss time-sensitive alerts | Low (user must open app) | Low | 3 |
| **Supabase Realtime + Edge Functions** | Real-time push, reactive | Complex setup, Supabase Edge Functions have limitations | High | High | 2 |

**Analysis:**
- **Budget notifications**: Best as **application-level** — check when user creates a transaction or views Stats. Budget thresholds only matter when spending happens.
- **Bill due date / Debt due date**: Best as **Vercel Cron** (daily at midnight) — time-based checks that don't depend on user action.
- **Goal milestones**: Best as **application-level** — check when a savings transaction is created.

**Recommendation:** **Hybrid approach**
1. **Application-level** for event-driven notifications (budget exceeded on transaction create, goal milestone on savings)
2. **Vercel Cron Job** (daily, `0 0 * * *`) for time-based notifications (bill due tomorrow, debt due in 3 days, bill overdue)
3. Store all notifications in `notifications` table
4. Poll notification count on page load (simple `SELECT count(*) WHERE is_read = false`)
5. No Supabase Realtime needed (overkill for a personal app)

**Cron endpoint design:**
```
POST /api/cron/daily-checks
├── Check bill_reminders where next_due_date <= today + 1
├── Check debts where due_date <= today + 3 AND NOT is_settled
├── Insert notifications for matches
└── Verify with CRON_SECRET header
```

**vercel.json config:**
```json
{
  "crons": [{ "path": "/api/cron/daily-checks", "schedule": "0 0 * * *" }]
}
```

---

### 3.4 Supabase Computed Wallet Balance

**Context:** V2 spec requires wallet balance = SUM(income) - SUM(expenses) for linked transactions, replacing the static `balance` column.

**Options:**

| Approach | Pros | Cons | Performance |
|----------|------|------|-------------|
| **RPC function `get_wallet_balance(wallet_id)`** | Clean, reusable, single query | Extra round-trip per wallet | O(n) scan per call, ~5-50ms for <10K transactions |
| **Supabase View** | Transparent, works with `.select()` | Can't be called with params, would need a view per wallet | Same as RPC |
| **Application-level SUM** | No DB function needed, full control | Requires fetching all transactions | Wasteful for large datasets |
| **Materialized/cached column** | Fastest reads | Complex to keep in sync, requires triggers | O(1) read, O(1) write trigger |

**Recommendation:** **RPC function** — clean, performant enough for personal app scale (<100K transactions per user), and can be called from Supabase client:

```sql
CREATE OR REPLACE FUNCTION get_wallet_balance(p_wallet_id UUID)
RETURNS BIGINT AS $$
  SELECT COALESCE(
    SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END),
    0
  )
  FROM transactions
  WHERE wallet_id = p_wallet_id;
$$ LANGUAGE sql STABLE SECURITY DEFINER;
```

**Client usage:**
```typescript
const { data } = await supabase.rpc('get_wallet_balance', { p_wallet_id: walletId });
```

**Performance:** With an index on `transactions(wallet_id, type, amount)`, this will be <10ms for typical personal finance volumes. No optimization needed until >100K transactions per wallet.

**Action needed:** Test with sample data in Supabase dashboard to verify performance.

---

### 3.5 Date/Recurrence Calculation for Bills

**Context:** Bill reminders need `next_due_date` advancement after payment:
- Monthly: advance to same day next month
- Weekly: advance 7 days
- Yearly: advance to same date next year

**Edge cases:**
- Monthly bill on day 31 → February? (should be last day of month)
- Timezone handling (Vietnam is UTC+7, consistent)

#### Comparison

| Approach | Pros | Cons | Bundle Impact |
|----------|------|------|---------------|
| **Native `Date` API** | Zero dependency | Verbose, month-end edge cases need manual handling | 0KB |
| **date-fns** | Tree-shakeable, immutable, comprehensive | Another dependency | ~2-5KB gzip (addMonths, addWeeks, addYears, lastDayOfMonth) |
| **dayjs** | Lightweight, moment-compatible API | Plugin system for advanced features | ~2KB gzip core |
| **Supabase/PostgreSQL** | Server-side, no client bundle | Less flexible, harder to test | 0KB client |

**Analysis:**
- We only need 3-4 date operations: `addMonths`, `addWeeks`, `addYears`, `min(day, lastDayOfMonth)`
- The project currently uses no date library (native `Date` + `Intl.DateTimeFormat` in `lib/utils.ts`)
- `date-fns` is tree-shakeable — importing just what we need keeps it minimal

**Recommendation:** **date-fns** (selective imports)
- Import only: `addMonths`, `addWeeks`, `addYears`, `lastDayOfMonth`, `setDate`, `min`
- ~3KB gzip total for these functions
- Handles month-end edge cases correctly (e.g., `addMonths(new Date('2026-01-31'), 1)` → Feb 28)
- Well-tested, TypeScript-native

**Alternative:** If we want zero dependencies, a small utility function (~20 lines) can handle the three cases with native Date. This is viable but less robust for edge cases.

---

### 3.6 AI Insights Integration

**Context:** V2 Stats shows "Phân tích từ AI" card with Vietnamese financial analysis.

**Current AI usage:** Gemini 2.5 Flash for transaction parsing (voice + text). API key: `GEMINI_API_KEY`.

**Research areas:**

#### Prompt Design
The insights prompt should receive aggregated data (not raw transactions) to minimize token usage:

```
Input data structure:
- This month: total income, total expense, net savings
- Last month: same metrics (for comparison)
- Top 5 expense categories with amounts and budget usage %
- Active savings goals with progress %
- Notable changes (new categories, spending spikes)

System prompt: Vietnamese financial advisor, concise (3-5 sentences),
actionable advice, encouraging tone, use Vietnamese currency format
```

**Estimated cost:**
- Input: ~300-500 tokens (aggregated data)
- Output: ~200-300 tokens (3-5 sentences)
- Gemini 2.5 Flash pricing: ~$0.15/1M input, ~$0.60/1M output
- Per call: ~$0.0003
- With 7-day cache: ~4 calls/month/user = ~$0.0012/month/user
- **Negligible cost** ✓

#### Caching Strategy
- Store insight text + `generated_at` timestamp (per user, per month)
- On Stats page load: check if insight exists and `generated_at` < 7 days ago
- If stale or missing: generate new insight, store in DB
- Allow manual refresh button ("Làm mới") — but rate-limit to 1 refresh per day

**Storage options:**
1. **New column on a user_settings/insights table** — simple, queryable
2. **Store in notifications table as type `ai_insight`** — reuses existing table but semantically wrong
3. **Dedicated `ai_insights` table** (user_id, month, content, generated_at) — cleanest

**Recommendation:** Dedicated `ai_insights` table. Simple schema:
```sql
CREATE TABLE ai_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  month DATE NOT NULL, -- first day of month
  content TEXT NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, month)
);
```

---

### 3.7 Custom Category Icon Picker

**Context:** V2 Manage page shows a category grid where users can add custom categories with icons and colors.

**Spec says:** "Icon selection from a curated subset of Material Symbols (~50 icons)"

#### Curated Icon Subset for Vietnamese Finance

**Food & Drink (10):**
restaurant, local_cafe, local_bar, lunch_dining, bakery_dining, fastfood, ramen_dining, local_pizza, icecream, liquor

**Shopping (8):**
shopping_bag, shopping_cart, storefront, checkroom, diamond, watch, redeem, sell

**Transport (6):**
directions_car, two_wheeler, local_taxi, train, flight, directions_bus

**Home & Utilities (8):**
home, bolt, water_drop, wifi, local_laundry_service, weekend, yard, kitchen

**Health & Fitness (5):**
favorite, local_hospital, fitness_center, spa, medication

**Education & Work (5):**
school, work, menu_book, laptop, business_center

**Entertainment (5):**
sports_esports, movie, music_note, palette, celebration

**Finance (5):**
account_balance, credit_card, savings, payments, currency_exchange

**Other (8):**
pets, child_care, volunteer_activism, local_gas_station, phone_iphone, travel_explore, handyman, more_horiz

**Total: 60 icons** — covers major Vietnamese spending categories while keeping the picker manageable.

#### Icon Picker Component
- Grid layout: 6 columns × 10 rows (scrollable)
- Each icon: 44px tap target (accessibility)
- Search/filter by category group (tabs or scroll sections)
- Selected state: primary background with scale animation

#### Color Picker
- Preset palette of 12-16 colors (matching design system)
- Horizontal scrollable row
- Colors: `#a3a6ff` (indigo), `#c180ff` (purple), `#ec63ff` (magenta), `#ff6e84` (red), `#ffb74d` (amber), `#4caf50` (green), `#29b6f6` (blue), `#ff7043` (orange), `#8d6e63` (brown), `#78909c` (gray), `#f06292` (pink), `#26c6da` (teal)

**No external library needed** — the icon picker is a simple grid of Material Symbols with click handlers. The project already uses Material Symbols Outlined.

---

### 3.8 Design System Delta: V1 → V2

**Changes identified from Stitch review:**

| Element | V1 | V2 | Impact |
|---------|-----|-----|--------|
| **Bottom Nav** | 3 tabs | 4 tabs (+Quản lý) | Modify `BottomNav.tsx` |
| **Wallet Cards** | Small inline section | Larger cards with gradient border, more prominent | Modify `WalletCards.tsx` |
| **Home sections** | "HÔM NAY" transactions only | "Hoá đơn sắp tới" + "Hoạt động gần đây" | New sections in `Dashboard.tsx` |
| **History FAB** | None | Floating "+" button (bottom-right) | New component in History page |
| **Stats layout** | Donut + bar + categories | Month tabs + AI card + trend chart + budgets + goals | Major rewrite of `StatsContent.tsx` |
| **Transaction rows** | No wallet label | Shows wallet name (e.g., "Ví Tiền Mặt") | Modify transaction list items |
| **TopBar** | Bell icon (placeholder) | Bell icon with unread badge (functional) | Modify `TopBar.tsx` |
| **Edit Transaction** | Unchanged | Unchanged | No changes needed |
| **Login** | Unchanged | Unchanged | No changes needed |
| **New: Manage page** | N/A | Bills + Debts + Categories + Export hub | New page + components |
| **New: Bill Reminders** | N/A | Status-grouped list (overdue/upcoming/paid) | New page/component |
| **New: Notifications** | N/A | Time-grouped feed with types and actions | New page/sheet |

**Design tokens unchanged:** Colors, typography (Be Vietnam Pro), spacing, glass morphism, Material Symbols — all consistent with V1.

---

## 4. Performance Considerations

### Bundle Size Budget

| Addition | Estimated Size (gzip) | Mitigation |
|----------|----------------------|------------|
| Recharts (Stats page only) | ~45KB | Dynamic import, code-split Stats route |
| date-fns (selective) | ~3KB | Tree-shaking, only import needed functions |
| Icon picker grid (static data) | ~2KB | Inline in component, no external data |
| New pages/components | ~15-25KB | Standard Next.js code splitting |
| **Total estimated addition** | **~65-75KB** | Lazy loading keeps initial bundle unchanged |

**Current bundle:** Not measured yet.
**Action needed:** Run `next-bundle-analyzer` to establish baseline before V2 work.

---

## 5. Conclusions

### 5.1 Key Findings

1. **Chart library:** Recharts is the best fit for the trend bar chart; progress bars should be custom CSS. Code-split to Stats page only.
2. **Navigation:** 4-tab nav + FAB is a straightforward component change. New `/manage` route with sub-sections.
3. **Notifications:** Hybrid approach — application-level for event-driven (budget, goals) + Vercel Cron for time-based (bills, debts).
4. **Wallet balance:** Supabase RPC function is performant and clean. No need for materialized views at personal app scale.
5. **Date handling:** `date-fns` (selective imports, ~3KB) for bill recurrence. Handles month-end edge cases correctly.
6. **AI insights:** Reuse existing Gemini setup, aggregate data before sending, cache 7 days in dedicated table. Cost: negligible.
7. **Icon picker:** 60 curated Material Symbols + 12-color preset palette. No external library needed.
8. **Design delta:** V1 → V2 changes are additive — no breaking design system changes. New pages + enhanced existing pages.

### 5.2 Recommended Approach

- **Chart library:** Recharts (dynamic import) + custom Tailwind progress bars
- **Date library:** date-fns (tree-shaken selective imports)
- **Notification generation:** Application-level checks + daily Vercel Cron
- **Wallet balance:** Supabase RPC function `get_wallet_balance()`
- **AI insights:** Gemini 2.5 Flash with aggregated input, 7-day cache in `ai_insights` table
- **Icon picker:** Custom grid component with 60 curated Material Symbols
- **No new state management library needed** — continue with Supabase client + React hooks pattern

### 5.3 Open Questions / Risks

- **Recharts SSR:** Next.js App Router with `'use client'` directive should work, but needs verification with dynamic import
- **Vercel Cron cold start:** Daily cron hitting a serverless function may have cold start — acceptable for a daily batch job
- **Icon subset coverage:** The 60-icon list may need user feedback to refine — some Vietnamese-specific categories (xe ôm, chợ, quán nhậu) may not have perfect Material Symbol matches
- **Migration risk:** Backfilling `wallet_id` on existing transactions requires careful testing to ensure computed balances match expected values

## 6. References

- Recharts docs: https://recharts.org/
- date-fns docs: https://date-fns.org/
- Material Symbols: https://fonts.google.com/icons
- Supabase RPC: https://supabase.com/docs/reference/javascript/rpc
- Vercel Cron Jobs: https://vercel.com/docs/cron-jobs
- Current app components: `components/*.tsx`
- V1 Stitch reference: `.stitch-reference/screenshots/`
- V2 Stitch designs: Stitch project 17621935822324415984
- V2 Spec: `docs/changes/v2_improvements/spec.md`

## 7. Next Steps

**Architecture Stage:** RECOMMENDED

Reasoning: Multiple features need detailed component architecture before implementation:
- StatsContent.tsx major rewrite (AI card, trend chart, budget bars, goals)
- New Manage page component hierarchy (bills, debts, categories, export)
- Notification system integration points across multiple components
- Wallet-transaction linking affects Dashboard, History, Edit, and API routes
- Database migration strategy for `wallet_id` backfill

**Suggested Workflow:**
Spec → **Research** ✅ → Architecture → Plan (per phase, starting with Phase 2a) → Implement → Complete
