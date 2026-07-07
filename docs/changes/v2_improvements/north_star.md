# V2 North Star — Capture-First AI Money Companion

> **Purpose:** The strategic layer above `spec_v2_enhanced.md`. That spec is excellent at
> *competitive parity*; this doc defines what v2 must *win* on, and re-sequences the work so
> we lead with our moat instead of rebuilding MoneyLover feature-by-feature.
>
> Read order: `north_star.md` (why + sequence) → `spec_v2_enhanced.md` (what) → `competitive_research.md` (evidence).

---

## 1. North Star

> **"A money companion you talk to."**
> The fastest path from a real-world spend to a recorded, understood transaction — in Vietnamese,
> by voice, text, photo, or SMS — with an AI that not only records but answers and acts.

We are **not** competing as "another ledger with charts." MoneyLover already won that in Vietnam.
Our only durable advantage is **frictionless natural-language capture + Gemini already integrated.**
Every v2 decision is judged against one question: *does it deepen capture + AI, or just reach parity?*

---

## 2. Guiding principles

1. **Never lose the moment.** If capture fails (offline, mic glitch, app closed), the product fails. Reliability of capture > breadth of features.
2. **Shortest path wins.** The metric is seconds from *thought → logged*. Voice, photo, SMS, bot — meet users where they are.
3. **AI acts, not just charts.** An assistant that *does* things (set budget, create goal, fix a transaction) beats one that only describes.
4. **Reuse the stack we already pay for.** Gemini is wired in. Vision (receipts) and function-calling (agent) are the *same* API — treat them as cheap, not as V3 luxuries.
5. **Parity is the backbone, not the headline.** Wallets/budgets/reports must exist, but they are table stakes — build them solid and plain, spend creativity on the moat.

---

## 3. Feature layers (reconciled with the enhanced spec)

| Layer | What | Status vs `spec_v2_enhanced.md` |
|-------|------|-------------------------------|
| **0. Capture foundation** | Offline + sync queue, capture surfaces (Share Target, home-screen quick-add, Siri Shortcut), iOS voice reliability, inline-edit in confirmation | **NEW** — missing from spec; foundational |
| **1. Omni-capture** | Receipt/bill photo → itemized tx (Gemini Vision); bank-SMS/notification paste → tx | **PROMOTED** from V3; both reuse Gemini |
| **2. Structured backbone** | Typed wallets, transfers, labels, budgets + prediction | **KEEP** (Phase 2a/2b of spec), trimmed |
| **3. Agentic AI** | Chat that answers *and acts* via function-calling over Supabase | **ELEVATED** from passive V2.5 stretch → core |
| **4. Proactive copilot** | Safe-to-spend, anomaly nudges, predictive overspend alerts, weekly AI wrap, recurring detection from own data | **PROMOTED** (spec had only static insights) |
| **5. Analytics & export** | Flexible periods, drill-down, income/expense chart, CSV export | **KEEP** (Phase 2c of spec) |
| **6. Social money** | Split & settle group expenses, friend lending (ai nợ mình) | **PROMOTED** from V3 (high virality in VN) |

---

## 4. Re-sequenced phases

Each phase is independently shippable and ordered so the **moat lands early**.
Parity (Phase B) is intentionally *after* the first capture wins so we keep our differentiation visible.

### Phase A — Capture foundation *(reliability)*
- Service worker + offline write queue (log offline → sync on reconnect).
- iOS Share Target + home-screen quick-add + Siri Shortcut entry points.
- Finish iOS voice-recorder stability fix; add inline edit (amount/category/time) in the confirmation sheet before save.
- **Exit:** a transaction can be captured and survives offline, app-closed, and repeated iOS voice sessions.

### Phase B — Omni-capture *(moat #1)*
- `POST /api/parse-image` — receipt/bill photo → merchant, total, date, optional line items (Gemini Vision). Reuse existing confirmation UI.
- `POST /api/parse-sms` — paste/share a Vietnamese bank SMS → transaction (amount, merchant, balance). Wire to Share Target from Phase A.
- **Exit:** user can log a spend without typing — by photo or by forwarding a bank SMS.

### Phase C — Structured backbone *(parity)*
- Typed wallets (cash/bank/credit_card/savings_goal) + computed balances; wallet_id required on tx.
- Transfers as first-class type (linked pair, excluded from reports).
- Labels (cross-category tags) — chosen over subcategories for flexibility.
- Per-category budgets + linear spending prediction.
- **Exit:** money is organized into wallets, transfers work, budgets warn, reports have a real backbone.

### Phase D — Agentic AI assistant *(moat #2 — the headline)*
- `POST /api/assistant` with Gemini function-calling over Supabase (read + write tools).
- Read intents: spend-by-category, period comparison, runway/affordability.
- Act intents: set/adjust budget, create savings goal, edit/flag a transaction, mark recurring.
- Chat entry point from Home; multi-turn; Vietnamese persona.
- **Exit:** user can ask *and instruct* in Vietnamese, and the assistant changes real data safely (with confirm-before-write).

### Phase E — Proactive copilot *(daily-habit hook)*
- **Safe-to-spend today** number (income − bills − budgets − goals, ÷ remaining days).
- Anomaly nudges + predictive overspend alerts (wire existing prediction to notifications, not just charts).
- Recurring/subscription detection from the user's *own* logged history (no bank linking).
- Weekly AI wrap: short Vietnamese recap + one action.
- **Exit:** the app reaches out proactively at least weekly with something useful.

### Phase F — Analytics, export & social *(depth + virality)*
- Flexible periods (day/week/month/quarter/year/custom) + drill-down; income vs expense chart; CSV export.
- Split & settle group expenses (voice: "chia đều cho Nam, Hùng, Lan"); friend lending view with reminders.
- **Exit:** users can analyze, export, and split — and inviting friends pulls in new users.

---

## 5. What changed vs the enhanced spec (and why)

- **Promoted to core:** receipt OCR + SMS parse (near-free given Gemini), agentic AI (our differentiator), safe-to-spend, split/lending (VN social behavior, viral).
- **Added as foundation:** offline/service-worker + capture surfaces — the spec assumed they exist; they don't, and the value prop collapses without them.
- **Deliberately simplified:** prefer **labels over subcategories** (one flexible mechanism, less migration risk); **defer credit-card billing-cycle logic** (high effort, medium impact) until after the moat ships.
- **Unchanged direction:** savings-goal-as-wallet model, transfers-as-type, prediction math, CSV export — all kept as specced.

## 6. Explicitly out of scope for v2 (→ V3)

Bank API linking, multi-currency, shared/family wallets, investment/crypto tracking, full credit-card settlement logic, gamification. Each is parity-chasing or high-infra and does not deepen the capture+AI moat.

## 7. Success signals (how we know v2 worked)

- **Capture friction:** median seconds from open → saved transaction trends down; % logged via non-keyboard input (voice/photo/SMS) trends up.
- **Reliability:** zero "lost capture" reports from offline/iOS voice.
- **Stickiness:** weekly active logging streak; % of users who interact with the AI assistant.
- **Virality:** invites generated by split & settle.

## 8. Next step

Proceed per the project workflow (`docs/AGENTS.md`): take **Phase A + B** into the Architecture stage first (service-worker/offline queue design + the two new Gemini parse routes and confirmation reuse), then `plan` Phase A as the first executable slice.
