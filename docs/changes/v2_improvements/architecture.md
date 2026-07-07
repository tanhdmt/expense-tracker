# Architecture: V2 Improvements — Capture-First AI Money Companion

> **Status:** Architecture stage (required before implementation)  
> **Inputs:** `north_star.md`, `spec_v2_enhanced.md`, `research.md`, Claude Design (`Test/chi-tieu/`), current codebase  
> **Supersedes:** Root `architecture.md` for V2 scope (root doc describes V1 MVP and is partially stale)

---

## 1. Overview

V2 transforms Chi Tiêu from a **voice/text logger** into a **capture-first AI money companion**. The architecture is organized in four layers, ordered by strategic priority from `north_star.md`:

```mermaid
graph TB
  subgraph capture [Layer0_Capture]
    Voice[Voice_Audio]
    Text[Text_Input]
    Receipt[Receipt_Photo]
    SMS[Bank_SMS]
    Offline[Offline_Queue]
  end

  subgraph ai [Layer1_AI_Services]
    ParseHub[Unified_Parse_Pipeline]
    Insights[Insights_Generator]
    Assistant[Agentic_Assistant]
  end

  subgraph data [Layer2_Structured_Backbone]
    Wallets[Typed_Wallets]
    Transfers[Transfers]
    Budgets[Budgets_Labels]
    Aggregates[Financial_Aggregates]
  end

  subgraph proactive [Layer3_Proactive]
    SafeSpend[Safe_to_Spend_MATH]
    Notifications[Notifications]
    Anomaly[Anomaly_Detection_MATH]
  end

  Voice --> ParseHub
  Text --> ParseHub
  Receipt --> ParseHub
  SMS --> ParseHub
  ParseHub --> Wallets
  Assistant --> Wallets
  Aggregates --> Insights
  Aggregates --> SafeSpend
  Aggregates --> Anomaly
  Budgets --> Notifications
```

**Core architectural principle:** *Not everything that looks smart should use AI.* Safe-to-spend, spending prediction, budget thresholds, and anomaly detection are **deterministic math** on Supabase aggregates. AI is reserved for **language understanding** (parse, OCR, SMS) and **natural-language generation** (insights, assistant).

**Unified capture invariant:** Every input surface converges on the same pipeline:

```
Capture Surface → Parse API → ParsedTransaction[] → ConfirmationSheet → Supabase INSERT
```

No capture path writes directly to the database without user confirmation (except offline queue, which confirms on sync).

---

## 2. Current System Calibration

### 2.1 What exists today (accurate as of codebase review)

| Area | Current state | V2 requirement | Gap severity |
|------|---------------|----------------|--------------|
| **Voice capture** | `MediaRecorder` → `/api/voice-parse` → Gemini 2.5 Flash (audio multimodal) | Same + inline edit + multi-tx confirmation | Medium |
| **Text capture** | `/api/parse` → Gemini 2.5 Flash | Reuse unified prompt module | Low |
| **Confirmation** | `VoiceConfirmation` — multi-tx supported | Inline edit amount/category/time/wallet | Medium |
| **Wallets** | Static `balance` column, not linked to transactions | Typed wallets, computed balance, `wallet_id` required | **High** |
| **Transactions** | `type: expense \| income`, no `wallet_id` | + transfer types, labels, debt links | **High** |
| **Stats** | Client-side aggregates, single monthly budget | Dual chart, per-cat budgets, AI insights, prediction | **High** |
| **History** | Flat monthly list | Period nav, opening/closing balance, filters | **High** |
| **AI routes** | 2 routes, ~120-line duplicated prompts each | Centralized `lib/ai/`, 5+ routes | **High** |
| **Offline/PWA** | No service worker, no offline queue | Required by north_star Phase A | **High** |
| **Notifications** | TopBar bell placeholder | Full notification system + proactive | **High** |
| **OCR / SMS** | Not implemented | Gemini Vision + text parse | **High** |
| **Assistant** | Not implemented | Function-calling agent | **High** |

### 2.2 Stale documentation (must update)

Root [`architecture.md`](../../../architecture.md) claims:
- **Web Speech API** for STT — **incorrect**. Production code uses `useVoiceRecorder` + Gemini audio parsing (`app/api/voice-parse/route.ts`).
- **Free tier 250 req/day** — must re-verify against current Gemini API pricing and set explicit per-user quotas in V2.
- **Single `/api/parse` route** — now split into `parse` + `voice-parse` with duplicated prompt logic.

### 2.3 Technical debt blocking V2

1. **Prompt duplication** — `app/api/parse/route.ts` and `app/api/voice-parse/route.ts` share ~90% identical prompt text (~2KB tokens sent twice per maintenance cycle).
2. **No AI usage tracking** — impossible to measure cost per user or enforce quotas.
3. **No shared parse types validation** — `extractTransactions()` parses JSON but does not validate schema (amount, category_id UUID).
4. **Wallet balance drift** — `wallets.balance` is static; transactions don't update it → numbers untrustworthy.
5. **Direct Supabase inserts from client** — `VoiceOverlay` inserts transactions client-side; V2 assistant write-tools need server-side mutation layer for security.

---

## 3. AI Architecture

### 3.1 AI feature inventory

| Feature | Screen / trigger | Model | Input size (est.) | Output (est.) | Cache | Uses AI? |
|---------|------------------|-------|-------------------|---------------|-------|----------|
| Text parse | Home text input | gemini-2.5-flash | ~2.5K tokens | ~300 tokens | No | **Yes** |
| Voice parse | Voice overlay | gemini-2.5-flash | ~2.5K + audio* | ~400 tokens | No | **Yes** |
| Receipt OCR | Capture FAB / share | gemini-2.5-flash | ~1K + image* | ~500 tokens | No | **Yes** |
| Bank SMS parse | Share / paste screen | gemini-2.5-flash | ~1.5K tokens | ~300 tokens | No | **Yes** |
| Monthly insights | Stats page | gemini-2.5-flash | ~500 tokens (aggregates only) | ~300 tokens | **7 days** | **Yes** |
| Weekly AI wrap | Notifications (cron) | gemini-2.5-flash | ~400 tokens | ~250 tokens | **7 days** | **Yes** |
| Assistant chat | `/assistant` | gemini-2.5-flash + tools | ~1–3K/turn | ~200–800/turn | Session | **Yes** |
| Safe-to-spend | Home hero | — | — | — | 5 min client | **No** |
| Spending prediction | Stats | — | — | — | — | **No** |
| Budget warnings | On tx save | — | — | — | — | **No** |
| Anomaly nudge | On tx save | — | — | — | — | **No** |
| Opening/closing balance | History | — | — | — | — | **No** |
| Recurring detection | Cron | — | — | — | — | **No** (pattern match) |

\*Audio: ~15–30s recording ≈ higher cost than text-only. Image: depends on resolution — **must compress client-side**.

### 3.2 Cost model (Gemini 2.5 Flash, approximate)

Pricing reference (Google AI, subject to change): ~$0.15/1M input tokens, ~$0.60/1M output tokens. Audio/image billed separately by modality.

**Per-operation cost (order of magnitude):**

| Operation | Est. cost per call |
|-----------|-------------------|
| Text parse | ~$0.0004 |
| Voice parse | ~$0.002–0.008 (audio dominates) |
| Receipt OCR | ~$0.001–0.005 (image size dependent) |
| SMS parse | ~$0.0003 |
| Monthly insight (cached) | ~$0.0003 (amortized: ~4 calls/month = $0.0012/mo) |
| Assistant turn (1 tool call) | ~$0.001–0.003 |

**Monthly user scenarios:**

| Persona | Voice/day | Text/day | OCR/week | Assistant/week | Est. AI cost/mo |
|---------|-----------|----------|----------|----------------|-----------------|
| Light | 1 | 1 | 0 | 0 | ~$0.15 |
| Active | 3 | 2 | 2 | 5 msgs | ~$0.80 |
| Power | 8 | 5 | 5 | 20 msgs | ~$2.50 |

For **100 active users** at "Active" persona: ~$80/month AI cost. Acceptable for a personal product; requires monitoring from day one.

**Cost control mechanisms (mandatory in V2):**

1. **`ai_usage` table** — log every AI call: `user_id`, `feature`, `input_tokens`, `output_tokens`, `created_at`
2. **Per-user daily soft caps** (configurable via env):
   - `AI_DAILY_CAP_PARSE=50` (text+voice+ocr+sms combined)
   - `AI_DAILY_CAP_ASSISTANT=30` (messages)
   - `AI_DAILY_CAP_INSIGHTS_REFRESH=1`
3. **Client-side image compression** — max 1024px longest edge, JPEG 0.8, target <500KB before upload
4. **Aggregates-only for insights** — never send raw transaction list to Gemini
5. **Insight + weekly wrap caching** — 7-day TTL in `ai_insights` table (already in research.md)
6. **Voice cost optimization path** (Phase A decision): evaluate hybrid — browser STT for transcript display + text parse API only (cheaper than audio multimodal). Trade-off: Vietnamese diacritic accuracy on iOS.

### 3.3 Unified AI module structure

```
lib/ai/
├── client.ts              # Single GoogleGenerativeAI instance, model config
├── usage.ts               # logUsage(), checkDailyCap()
├── schemas/
│   └── parsed-transaction.ts  # Zod schema for parse output validation
├── prompts/
│   ├── parse-transaction.ts   # Shared rules (amount, split, categories) — DRY
│   ├── parse-voice.ts         # Extends parse-transaction + audio instructions
│   ├── parse-image.ts         # Receipt/bill vision prompt
│   ├── parse-sms.ts           # Vietnamese bank SMS patterns
│   ├── insights.ts            # Monthly + weekly wrap prompts
│   └── assistant.ts           # System persona + tool-use instructions
└── tools/
    ├── index.ts               # Tool registry for assistant
    ├── read-spend-by-category.ts
    ├── read-period-comparison.ts
    ├── write-set-budget.ts    # Returns pending action, not direct write
    └── write-create-goal-wallet.ts
```

**API route thin wrappers** (auth + rate limit + call lib):

```
app/api/parse/route.ts          → lib/ai/parse-text
app/api/voice-parse/route.ts    → lib/ai/parse-voice
app/api/parse-image/route.ts    → lib/ai/parse-image
app/api/parse-sms/route.ts      → lib/ai/parse-sms
app/api/insights/route.ts       → lib/ai/insights
app/api/assistant/route.ts      → lib/ai/assistant (streaming optional V2.1)
```

### 3.4 Parse pipeline (all capture surfaces)

```mermaid
sequenceDiagram
  participant UI as CaptureUI
  participant API as ParseRoute
  participant AI as lib_ai
  participant Val as ZodValidator
  participant Conf as ConfirmationSheet
  participant DB as Supabase

  UI->>API: POST input + categories + wallets
  API->>API: auth + rate limit
  API->>AI: generateContent
  AI-->>API: JSON
  API->>Val: validate ParsedTransaction[]
  Val-->>API: typed array or 422
  API-->>UI: ParsedTransactionResponse
  UI->>Conf: show editable cards
  Conf->>DB: INSERT on confirm
```

**Shared output schema** (`ParsedTransaction` — extend for V2):

```typescript
interface ParsedTransaction {
  type: "expense" | "income";
  amount: number;
  category_id: string;
  note: string;
  merchant: string | null;
  payment_method: string | null;
  wallet_id: string | null;      // NEW — default wallet if null
  transaction_date: string;
  transaction_time: string | null;
  line_items?: LineItem[];       // NEW — receipt OCR optional
}
```

### 3.5 Receipt OCR architecture

**Flow:** Camera/gallery → client compress → `POST /api/parse-image` (multipart) → Gemini Vision → same confirmation sheet.

**Prompt strategy:**
- Ask for: merchant, total, date, category suggestion, optional line items
- Do NOT ask model to compute totals from line items if printed total visible — prefer printed total
- Vietnamese receipt formats: VAT invoices, POS slips, GrabFood screenshots

**Image handling:**
```typescript
// Client: lib/image-compress.ts
// - canvas resize max 1024px
// - toBlob('image/jpeg', 0.8)
// - reject if still > 1MB

// Server: validate mime (image/jpeg, image/png, image/webp)
// - max 4MB hard limit
// - pass as inlineData to Gemini
```

**Fallback:** If OCR confidence low (model returns `"confidence": "low"` field in schema), show warning chip on confirmation card.

### 3.6 Bank SMS parse architecture

**Flow:** Paste or Share Target → `POST /api/parse-sms` with raw text → structured transaction.

**Hybrid approach (cost + accuracy):**
1. **Regex pre-pass** for known VN banks (Techcombank, Vietcombank, MB, TPBank patterns) — extract amount, balance, timestamp without AI when pattern matches
2. **Gemini fallback** for unknown formats
3. Saves ~60% of SMS parse calls at ~$0 cost for common formats

Store regex patterns in `lib/parsers/bank-sms/` — pure TypeScript, testable.

### 3.7 Agentic assistant architecture

**Two-phase write pattern (confirm-before-write):**

```mermaid
sequenceDiagram
  participant User
  participant Chat as AiChatScreen
  participant API as assistant_route
  participant Gemini
  participant DB as Supabase

  User->>Chat: "Đặt ngân sách ăn uống 3 triệu"
  Chat->>API: messages[]
  API->>Gemini: streamText + tools
  Gemini-->>API: tool_call set_budget
  API-->>Chat: action_card pending
  User->>Chat: tap Xác nhận
  Chat->>API: confirm action_id
  API->>DB: INSERT category_budget
  API-->>Chat: success bubble
```

**Read tools** (auto-execute, no confirmation):
- `get_spend_by_category(period, category_id?)`
- `compare_periods(period_a, period_b)`
- `get_wallet_balances()`
- `get_budget_status(month)`

**Write tools** (return pending action, require confirmation):
- `set_category_budget(category_id, amount, wallet_id?)`
- `create_savings_goal_wallet(name, target_amount, target_date?)`
- `update_transaction(id, fields)`

**Security:** All write tools execute **server-side only** in `/api/assistant/confirm` route with user session. Never expose service role key to client. Tool implementations use `createClient()` from `@/lib/supabase/server`.

**Context injection:** Send compact monthly summary (~300 tokens) as system context, not full transaction history. Fetch additional data via tools on demand.

**Conversation limits:** Max 20 turns per session; summarize older turns if exceeded (V2.1).

### 3.8 Insights architecture

**Input contract (aggregates only):**

```typescript
interface InsightContext {
  month: string;
  income: number;
  expense: number;
  net: number;
  prev_month_expense: number;
  top_categories: { name: string; amount: number; budget_pct?: number }[];
  savings_goals: { name: string; progress_pct: number }[];
  anomalies?: string[];  // pre-computed, e.g. "Mua sắm +118% vs budget"
}
```

**Cache:** `ai_insights(user_id, period_start, content, generated_at)`. Check TTL before calling Gemini. Manual refresh rate-limited to 1/day.

---

## 4. Non-AI Business Logic Architecture

These features appear "smart" in the UI but MUST NOT call Gemini:

### 4.1 Safe-to-spend (Home hero)

```
safe_to_spend_today = (
  remaining_month_income
  - upcoming_bills_this_month
  - budgeted_amounts_remaining
  - savings_goal_allocations
) / days_remaining_in_month
```

Implement in `lib/finance/safe-to-spend.ts`. Pure functions, unit-testable.

### 4.2 Spending prediction (Stats)

```
predicted_month_end = (expense_so_far / days_elapsed) * days_in_month
```

Implement in `lib/finance/prediction.ts`. Guard: if `days_elapsed < 3`, show "Chưa đủ dữ liệu" instead of misleading extrapolation.

### 4.3 Anomaly detection (Notifications)

```
if tx.amount > 3 * median(category, last_30_days) AND tx.amount > 200_000:
  create_notification(type: 'anomaly', ...)
```

SQL helper or application check on transaction INSERT. No AI.

### 4.4 Recurring detection (Proactive, Phase E)

Pattern match: same merchant + similar amount (±10%) + ~30 day interval from user's own history. Pure SQL/application logic.

---

## 5. Data Architecture

### 5.1 Schema migration strategy

Single file `supabase-v2-migration.sql`, applied in order:

1. Extend `wallets` (type, initial_balance, credit/savings fields) — keep `balance` column temporarily
2. Add `wallet_id` to `transactions` (nullable first)
3. Backfill: assign all existing transactions to user's default wallet
4. Set `wallet_id NOT NULL`
5. Create `get_wallet_balance(wallet_id)` RPC (includes transfer_in/out per spec)
6. Deprecate `wallets.balance` — stop writing, compute on read
7. Add transfer columns, labels, budgets, bills, debts, notifications, ai_insights, ai_usage

**Rollback plan:** `wallet_id` nullable revert script; keep `balance` column until V2 stable.

### 5.2 Aggregate queries (performance)

Pre-compute heavy aggregates server-side in route handlers or RPC:

| Query | Approach |
|-------|----------|
| Wallet balances | `supabase.rpc('get_wallet_balance')` per wallet |
| Period totals | Single query with `transaction_date` range + `type` filter |
| Opening balance | `SUM(amounts) WHERE date < period_start` |
| Category breakdown | `GROUP BY category_id` with index on `(user_id, transaction_date)` |
| 6-month chart | One query, client-side bucket by month |

Add index: `CREATE INDEX idx_tx_user_wallet_date ON transactions(user_id, wallet_id, transaction_date DESC)`.

At personal scale (<100K tx/user), no materialized views needed.

### 5.3 Server-side mutations

Introduce `lib/actions/` (Next.js Server Actions) or API routes for:
- Transfer creation (atomic pair insert)
- Bill payment confirmation
- Assistant write confirmations
- Budget CRUD

Client components call these instead of direct Supabase insert for sensitive operations.

---

## 6. UI Architecture

### 6.1 Component map (design → code)

| Design screen | Route / component |
|---------------|-------------------|
| HomeScreen | `Dashboard.tsx` + `SafeToSpend.tsx` |
| ListeningScreen | `VoiceListening.tsx` (exists) |
| ProcessingScreen | `VoiceProcessing.tsx` (exists) |
| ConfirmScreen | `VoiceConfirmation.tsx` (extend inline edit) |
| ReceiptScreen | `ReceiptCapture.tsx` (new) |
| BankSmsScreen | `BankSmsCapture.tsx` (new) |
| AiChatScreen | `app/assistant/page.tsx` + `AiChatScreen.tsx` |
| WalletsScreen | `app/wallets/page.tsx` |
| TransferScreen | `TransferSheet.tsx` (bottom sheet) |
| HistoryScreen | `HistoryContent.tsx` (rewrite) |
| StatsScreen | `StatsContent.tsx` (rewrite) |
| ManageScreen | `app/manage/page.tsx` + `ManageContent.tsx` |
| NotificationsScreen | `app/notifications/page.tsx` |

### 6.2 Shared UI primitives (extract from design)

Create `components/ui/` (project-local, not clad-ui — this is a standalone PWA):

- `ProgressBar.tsx` — tone variants: primary, warning, error, secondary
- `SummaryCard.tsx`, `GoalCard.tsx`, `MetaChip.tsx`
- `BottomSheet.tsx` — used by Transfer, Receipt, Confirmation
- `PeriodSelector.tsx` — reusable in History + Stats

### 6.3 Capture entry points

```
Home: mic (voice) + text input + AI assistant pill
FAB on History: quick-add menu → voice | text | photo | SMS paste
Share Target (PWA): route to /capture?sms=... or /capture?image=...
```

Unified orchestrator: `components/CaptureOrchestrator.tsx` — manages overlay state machine (same pattern as `VoiceOverlay`).

### 6.4 State management

Continue **React hooks + Supabase client** — no new global state library.

| State | Location |
|-------|----------|
| Voice overlay FSM | `VoiceOverlay` / `CaptureOrchestrator` local state |
| Chat messages | `AiChatScreen` local state + optional sessionStorage |
| Period selection | URL search params `?period=month&offset=0` for History/Stats |
| Notification count | Server fetch in `TopBar`, revalidate on focus |

---

## 7. Offline & PWA Architecture (North Star Phase A)

**Required before omni-capture ships to production.**

```
Service Worker (next-pwa or custom)
├── Cache static assets (app shell)
├── Offline fallback page
└── Background sync tag: 'sync-transactions'

IndexedDB: offline_queue
├── pending_transactions[]
└── pending_transfers[]

Flow:
1. User captures offline → write to IndexedDB
2. Show in UI with "Chờ đồng bộ" badge
3. On reconnect → sync queue → Supabase INSERT
4. On conflict → show merge UI (rare for personal app)
```

**Architecture decision:** Offline queue stores **confirmed** parse results (post-confirmation), not raw audio/images. OCR/voice require network — show clear offline message.

---

## 8. Notification Architecture

Hybrid model (from research.md, confirmed):

| Trigger | Mechanism |
|---------|-----------|
| Budget 80%/100% | App-level on transaction INSERT |
| Goal milestone | App-level on transfer to savings_goal wallet |
| Bill due / overdue | Vercel Cron daily `POST /api/cron/daily-checks` |
| Debt due | Same cron |
| Anomaly | App-level on INSERT |
| Weekly AI wrap | Cron Sunday + cache in `ai_insights` |

**Not using:** Supabase Realtime, push notifications (V2 non-goal).

---

## 9. Performance & Bundle

| Addition | Size (gzip est.) | Mitigation |
|----------|------------------|------------|
| Recharts (Stats only) | ~45KB | `dynamic(() => import(...), { ssr: false })` |
| date-fns (selective) | ~3KB | Tree-shake |
| lib/ai prompts | ~5KB | Server-only |
| New pages | ~20KB | Route-level code splitting |

**No AI SDK on client** — all Gemini calls server-side.

Voice audio: cap recording at 30s (already in `useVoiceRecorder`).

---

## 10. Security

| Risk | Mitigation |
|------|------------|
| API key exposure | Server routes only; never `NEXT_PUBLIC_GEMINI` |
| Prompt injection via SMS/receipt | Sanitize input length; system prompt ignores instructions in user content |
| Assistant unauthorized writes | Confirm-before-write; server-side tool execution |
| Image upload abuse | Auth required; size limit; rate cap |
| Cron endpoint | `CRON_SECRET` header verification |

---

## 11. Observability

**Minimum V2 instrumentation:**

- `ai_usage` table — cost attribution per feature per user
- Server log on Gemini errors with `feature` tag
- Optional: Vercel Analytics custom events (`capture_voice_success`, `capture_ocr_success`)

**Alert thresholds (manual review weekly):**
- Any user >100 AI calls/day → investigate abuse
- Gemini error rate >5% → check API quota

---

## 12. Implementation Sequence (revised from north_star)

Architecture gate: **do not start UI Phase 1 until `lib/ai/` refactor + `ai_usage` table exist.**

| Phase | Focus | Architecture dependencies |
|-------|-------|---------------------------|
| **A0** | `lib/ai/` extract + usage tracking + Zod validation | None |
| **A** | Offline queue + capture polish | A0 |
| **B** | OCR + SMS parse routes | A0, unified confirmation |
| **C** | Schema migration + typed wallets + transfers | Data layer |
| **D** | Home/History/Stats/Manage UI | C for wallet-aware UI |
| **E** | Assistant | A0, C, server mutations |
| **F** | Proactive notifications | C, deterministic math libs |
| **G** | Analytics depth + export | C |

---

## 13. Open Decisions

| # | Decision | Options | Recommendation |
|---|----------|---------|----------------|
| 1 | Voice STT strategy | A) Keep Gemini audio B) Web Speech + text parse C) Hybrid | **A for V2** (diacritic accuracy); evaluate B in A/B test |
| 2 | AI budget tier | Free tier only vs paid Gemini | Set **soft caps**; monitor via `ai_usage`; upgrade when >50 users |
| 3 | Subcategories vs labels | Hierarchical categories vs cross-category tags | **Labels only** per north_star (simpler migration) |
| 4 | Chart library | Recharts vs custom SVG | **Recharts** code-split on Stats |
| 5 | Assistant streaming | Stream text vs full response | Full response V2; streaming V2.1 |
| 6 | Gemini via AI Gateway | Direct `@google/generative-ai` vs Vercel AI Gateway | **Direct for now** (already integrated); Gateway when deploying to Vercel prod for OIDC |

---

## 14. Next Steps

1. **Review this architecture** — confirm open decisions (especially voice strategy + AI budget)
2. **Write `plan.md`** per phase (A0 → G) with granular tasks
3. **Implement A0 first** — `lib/ai/` refactor is prerequisite for all AI features
4. **Update root `architecture.md`** after V2 ships to avoid stale docs

**Approval gate:** Proceed to implementation only after architecture review + plan approval.
