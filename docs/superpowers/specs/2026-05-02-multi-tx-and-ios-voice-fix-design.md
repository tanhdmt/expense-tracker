# Multi-Transaction Support & iOS Voice Fix

**Date:** 2026-05-02
**Status:** Draft
**Scope:** API parsing, voice recorder, confirmation UI

---

## Problem

1. **Multi-transaction**: Users often want to log multiple transactions in one input (e.g., "ăn sáng 50k, grab 30k, cà phê 25k"). Currently both `/api/parse` and `/api/voice-parse` return a single transaction object, requiring separate API calls and hitting Gemini rate limits.

2. **iOS voice corruption**: After 1-2 voice recordings on iOS Safari (PWA), the mic appears active but captures no audio, and the waveform analyzer freezes. Requires removing and reinstalling the PWA. Root cause: AudioContext instances accumulate (iOS has a ~4-6 limit), streams aren't fully released, and AudioContext created outside user gesture doesn't auto-resume on iOS.

---

## Design

### Feature 1: Multi-Transaction Support

#### API Changes

**Both `/api/voice-parse` and `/api/parse`:**

- Change Gemini response schema from `SchemaType.OBJECT` to `SchemaType.ARRAY` of transaction objects
- Add to prompt: "Nếu có nhiều giao dịch trong câu nói, tách thành nhiều item. Luôn trả về mảng, kể cả chỉ có 1 giao dịch."
- Voice-parse response shape: `{ transcript: string, transactions: ParsedTransaction[] }`
- Text-parse response shape: `{ transactions: ParsedTransaction[] }`

The Gemini schema uses `SchemaType.ARRAY` with `items` containing the existing transaction fields. The `transcript` field (voice-parse only) is handled at the wrapper level, not inside each transaction item.

#### Type Changes

```typescript
// New response type
interface ParsedTransactionResponse {
  transcript?: string;        // only from voice-parse
  transactions: ParsedTransaction[];  // always an array, even for 1 tx
}
```

`ParsedTransaction` type remains unchanged.

#### VoiceOverlay Changes

- `parsed` state: `ParsedTransaction | null` → `ParsedTransaction[] | null`
- `parseAudio()`: extracts `transcript` and `transactions` array from response
- `handleSave()`: bulk insert via `supabase.from("transactions").insert(transactions.map(...))`
- `handleEdit()`: saves all, navigates to edit the first transaction

#### VoiceConfirmation Changes

- Accepts `transactions: ParsedTransaction[]` + `categories: Category[]` instead of individual fields
- Renders a scrollable list of transaction summary cards:
  - Each card shows: amount, category icon+name, note
  - Compact layout, no merchant/date per card (shown once at top if shared)
- Footer: "Lưu tất cả (N)" button + "Sửa" button
- Header still has "Huỷ" and "Thử lại"

#### TextInput Changes

Same array handling as VoiceOverlay — parse response is now an array, confirmation shows list.

---

### Feature 2: iOS Voice Corruption Fix

#### Root Causes

1. **AudioContext accumulation**: iOS Safari limits concurrent AudioContext instances to ~4-6. Current code creates a new AudioContext per recording and `close()` is async/unreliable on iOS.
2. **Stream track leak**: `getUserMedia` stream tracks not fully stopped before next recording attempt.
3. **AudioContext resume**: AudioContext created outside a user gesture handler stays "suspended" on iOS.

#### Fixes in `useVoiceRecorder.ts`

**1. Single AudioContext pattern:**
- Keep one AudioContext across recordings via a module-level or ref-persisted instance
- `suspend()` when recording stops, `resume()` inside the `start()` function (which is called from a user gesture)
- Only `close()` on component unmount
- If AudioContext is in "closed" state on next `start()`, create a new one

**2. Explicit stream cleanup with verification:**
After `recorder.onstop` fires:
- Disconnect source node from analyser
- Suspend AudioContext (not close)
- Stop all media stream tracks: `stream.getTracks().forEach(t => t.stop())`
- Null out stream, recorder, source refs
- Add 100ms delay before allowing next `start()` (prevents iOS race condition)

**3. Guard every MediaRecorder operation:**
- Check `recorder.state` before `.stop()` and `.start()`
- Wrap all MediaRecorder calls in try-catch
- On error, force cleanup and allow retry

**4. iOS-preferred mime type:**
- Add `audio/mp4;codecs=aac` as second priority in `getSupportedMimeType()` (iOS native format, more reliable than webm fallback)

**5. AudioContext state recovery:**
- Before `start()`, check if existing AudioContext is "closed" → create new
- Before `start()`, check if existing AudioContext is "suspended" → `resume()`

---

## Files Affected

| File | Changes |
|------|---------|
| `app/api/voice-parse/route.ts` | Array schema, updated prompt, wrapper response |
| `app/api/parse/route.ts` | Array schema, updated prompt |
| `lib/types.ts` | Add `ParsedTransactionResponse` |
| `hooks/useVoiceRecorder.ts` | Single AudioContext, cleanup fixes, iOS mime type |
| `components/VoiceOverlay.tsx` | Array state, bulk save |
| `components/VoiceConfirmation.tsx` | Multi-transaction list UI |
| `components/TextInput.tsx` | Array handling for parsed response |

---

## Out of Scope

- Service worker / offline support
- Retry logic on API failures
- Network connectivity check before recording
- Noise environment adaptive thresholds
