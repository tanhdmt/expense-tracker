# Implementation Tracking

## Dependency Graph

```
Step 3 → Step 6 → Step 7 → Steps 8, 9, 10 (parallel) → Steps 11, 12
```

## Status

| Step | Name | Status | Dependencies | Notes |
|------|------|--------|-------------|-------|
| 1 | Scaffold Next.js | ✅ Done | — | |
| 2 | External Services (Supabase, OAuth) | ✅ Done | — | Manual setup |
| 3 | DB Schema + RLS + Seed | ✅ Done | Step 2 | Updated: Material icons, wallets, budgets, payment_method |
| 4 | Supabase Client Utilities | ✅ Done | Step 1 | client.ts, server.ts, proxy.ts |
| 5 | Auth Flow | ✅ Done | Step 4 | Login page, callback route |
| 6 | TypeScript Types + Utilities | ✅ Done | Step 3 | Added Wallet, Budget, formatCompactVND |
| 7 | Layout + Navigation Shell | ✅ Done | Step 6 | Dark theme, Be Vietnam Pro, TopBar, BottomNav |
| 8 | Home Page (Trang chủ) | ✅ Done | Step 7 | VoiceMicButton, WalletCards, TextInput, TransactionList |
| 9 | History Page (Lịch sử) | ✅ Done | Step 7 | Search, category filters, grouped transactions, FAB |
| 10 | Stats Page (Thống kê) | ✅ Done | Step 7 | Balance, income/expense/savings, charts, budget, categories |
| 11 | Edit Transaction | ✅ Done | Step 9 | Full edit form, save/delete, type toggle |
| 12 | Voice Flow UI (Phase 2 prep) | ✅ Done | Step 8 | Listening → Processing → Confirmation overlays |
| 13 | PWA Configuration | ✅ Done | Step 1 | manifest.json, icons |

## Legend

- ✅ Done
- 🔄 In Progress
- ⬜ Todo
- 🔀 Can run in parallel

## Parallel Execution Plan

**Sequential (must be in order):**
1. Step 3 → Step 6 → Step 7

**Parallel batch (after Step 7):**
- Step 8 (Home) + Step 9 (History) + Step 10 (Stats)

**Final (after parallel batch):**
- Step 11 (after Step 9)
- Step 12 (after Step 8)
