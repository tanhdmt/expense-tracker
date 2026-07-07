# Handoff: Multi-Transaction + iOS Voice Fix

**Date:** 2026-06-03
**Status:** In progress — code written, not committed, one bug remaining

---

## Project

Vietnamese PWA expense tracker.

- **Stack:** Next.js 15 (App Router), Supabase, Gemini 2.5 Flash (`@google/generative-ai`), Tailwind CSS
- **Root:** `/Users/anh.duong/Documents/experiment/expense-tracker`

---

## What Was Being Built

Two features triggered by real-device iOS testing:

1. **Multi-transaction support** — User says/types "uống cf 45k + mua thuốc 98k ck" and both transactions are saved. Currently only 1 was being saved.
2. **iOS voice corruption fix** — After 1–2 voice recordings in the iOS PWA, the mic freezes (waveform stops, blob is empty) and requires reinstalling the PWA. Root cause: `AudioContext` accumulation (iOS has a ~4–6 instance limit), stream not released properly between recordings.

---

## What Is Done

All code changes are **uncommitted** — user will review and commit manually. TypeScript compiles with no errors.

| File | Change |
|------|--------|
| `lib/types.ts` | Added `ParsedTransactionResponse { transcript?: string; transactions: ParsedTransaction[] }` |
| `app/api/parse/route.ts` | Schema changed from single OBJECT → `{ transactions: ARRAY }`. Stronger multi-tx prompt with explicit Vietnamese examples. `console.log` added to debug Gemini raw output. |
| `app/api/voice-parse/route.ts` | Same schema change. Wrapper response: `{ transcript, transactions: ARRAY }`. Same stronger prompt. |
| `hooks/useVoiceRecorder.ts` | iOS fix: single `AudioContext` reused across recordings via `suspend()`/`resume()` — never closed mid-session. `readyRef` + 150ms cooldown prevents iOS race condition on re-start. Unmount fully closes AudioContext. `audio/mp4;codecs=aac` added as 2nd-priority mime type for iOS Safari. |
| `components/VoiceOverlay.tsx` | `parsed: ParsedTransaction\|null` → `parsedList: ParsedTransaction[]`. Bulk Supabase insert in `handleSave` and `handleEdit`. Passes `transactions` + `categories` to `VoiceConfirmation`. Removed unused `formatDateLabel`. |
| `components/VoiceConfirmation.tsx` | Full rewrite — scrollable list of transaction cards. Dynamic "Lưu tất cả (N)" / "Lưu" button. Props are now `transactions[]` + `categories[]`, not individual fields. |
| `components/TextInput.tsx` | Reads `data.transactions[]` from API, bulk inserts all rows in one Supabase call. |

---

## The Open Bug — Multi-Transaction Still Broken

**Symptom:** Input `"Chiều hôm qua uống cf 45k + tối qua 19h mua thuốc 98k ck"` → only the first transaction ("uống cf") is saved.

**Unknown:** A `console.log("Gemini parse response:", rawText)` was added in `app/api/parse/route.ts` but the terminal output has not been checked yet. **This is the required first step before any further fix.**

### Diagnosis: Two Cases

**Case A — Gemini returns only 1 item** (`{ "transactions": [{ only_one }] }`):

Gemini 2.5 Flash's structured output (`responseSchema` with `SchemaType.ARRAY`) has a known behavior of silently collapsing arrays to 1 item. The schema has no `minItems`/`maxItems` hint.

→ **Fix:** Drop `responseSchema` entirely from both API routes. Keep only `responseMimeType: "application/json"` and rely on prompt-only JSON output. Add an explicit JSON format example in the prompt:

```
Trả về JSON theo đúng định dạng sau (không thêm markdown, chỉ JSON thuần):
{"transactions":[{"type":"expense","amount":45000,...},{"type":"expense","amount":98000,...}]}
```

Gemini produces more reliable multi-item arrays in free-form JSON mode than in structured schema mode.

→ **Alternative:** Try `"gemini-2.0-flash"` instead of `"gemini-2.5-flash"` — 2.5 Flash has more structured-output regressions.

**Case B — Gemini returns 2 items but only 1 is saved:**

The client code should be doing bulk insert. Check:
- `components/TextInput.tsx` lines 61–76 (maps `transactions[]` → rows → bulk insert)
- `components/VoiceOverlay.tsx` `handleSave` (same pattern)

---

## Next Steps

1. **Check terminal** for `"Gemini parse response:"` log — determine Case A or B.
2. **If Case A** (most likely): Remove `responseSchema` from both `/api/parse/route.ts` and `/api/voice-parse/route.ts`, keep `responseMimeType: "application/json"`, add format example to prompt.
3. **Test multi-tx for text input** — "ăn sáng 50k, grab 30k, cà phê 25k" should save 3 transactions.
4. **Test multi-tx for voice input** — voice uses `/api/voice-parse` which needs the same fix applied.
5. **Test iOS voice stability** — record 5+ times in sequence without reinstalling the PWA. The `useVoiceRecorder` fix is written but untested on device.
6. **Remove the `console.log`** from `app/api/parse/route.ts` once the bug is confirmed fixed.
7. **Commit everything.**

---

## Important Architecture Notes

- **`VoiceConfirmation` props have changed completely.** Old props (`amount`, `merchant`, `note`, `categoryName`, `dateLabel`, etc.) are gone. New props: `transactions: ParsedTransaction[]`, `categories: Category[]`, `transcript: string`. Do not revert.
- **`formatDateLabel` was removed** from `VoiceOverlay.tsx` — it was only used by the old single-transaction confirmation flow.
- **Supabase bulk insert** via `.insert([...array...])` is a single atomic call — already supported by the Supabase JS client.
- **Gemini prompt is in Vietnamese** — intentional. The app targets Vietnamese users and prompt-following quality is better in-language.
- **No service worker** — the app is a PWA in name only (manifest exists, no SW). Offline support is out of scope.

---

## Spec & Plan Docs

- `docs/superpowers/specs/2026-05-02-multi-tx-and-ios-voice-fix-design.md`
- `docs/superpowers/plans/2026-05-02-multi-tx-and-ios-voice-fix.md`
