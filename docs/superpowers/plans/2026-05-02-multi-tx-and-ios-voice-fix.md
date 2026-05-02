# Multi-Transaction Support & iOS Voice Fix — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Support multiple transactions in a single text/voice input, and fix iOS Safari voice recording corruption.

**Architecture:** Gemini API returns an array of transactions instead of a single object. VoiceConfirmation renders a list. useVoiceRecorder uses a single reusable AudioContext with proper iOS lifecycle management.

**Tech Stack:** Next.js API routes, @google/generative-ai, Supabase, MediaRecorder API, Web Audio API

---

### Task 1: Update `ParsedTransaction` types

**Files:**
- Modify: `lib/types.ts`

- [ ] **Step 1: Add `ParsedTransactionResponse` type**

Add at the end of `lib/types.ts`:

```typescript
export interface ParsedTransactionResponse {
  transcript?: string;
  transactions: ParsedTransaction[];
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/types.ts
git commit -m "feat: add ParsedTransactionResponse type for multi-tx support"
```

---

### Task 2: Update `/api/parse` to return array

**Files:**
- Modify: `app/api/parse/route.ts`

- [ ] **Step 1: Update the Gemini schema to return an array**

Change the `generationConfig.responseSchema` from `SchemaType.OBJECT` to a wrapper object containing a `transactions` array:

```typescript
responseSchema: {
  type: SchemaType.OBJECT,
  properties: {
    transactions: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          type: {
            type: SchemaType.STRING,
            format: "enum",
            enum: ["expense", "income"],
          },
          amount: {
            type: SchemaType.INTEGER,
            description: "Amount in VND",
          },
          category_id: {
            type: SchemaType.STRING,
            description: "UUID of matching category",
          },
          note: {
            type: SchemaType.STRING,
            description: "Short description in Vietnamese",
          },
          merchant: {
            type: SchemaType.STRING,
            nullable: true,
            description: "Store/brand name if mentioned",
          },
          payment_method: {
            type: SchemaType.STRING,
            nullable: true,
            description:
              "Payment method if mentioned (MoMo, ZaloPay, GrabPay, Tiền mặt, Chuyển khoản, Thẻ)",
          },
          transaction_date: {
            type: SchemaType.STRING,
            description: "YYYY-MM-DD format",
          },
          transaction_time: {
            type: SchemaType.STRING,
            nullable: true,
            description: "HH:mm format (24h). Null if not mentioned.",
          },
        },
        required: [
          "type",
          "amount",
          "category_id",
          "note",
          "transaction_date",
        ],
      },
    },
  },
  required: ["transactions"],
},
```

- [ ] **Step 2: Update the prompt**

Add this line before the final "Phân tích câu nói" instruction:

```
Nếu có NHIỀU giao dịch trong câu nói (ví dụ: "ăn sáng 50k, grab 30k"), tách thành nhiều item trong mảng transactions. Luôn trả về mảng, kể cả chỉ có 1 giao dịch.
```

- [ ] **Step 3: Verify the response is returned correctly**

The `return NextResponse.json(parsed)` already works since the parsed JSON now has the `{ transactions: [...] }` shape.

- [ ] **Step 4: Commit**

```bash
git add app/api/parse/route.ts
git commit -m "feat: /api/parse returns array of transactions"
```

---

### Task 3: Update `/api/voice-parse` to return array

**Files:**
- Modify: `app/api/voice-parse/route.ts`

- [ ] **Step 1: Update the Gemini schema to return wrapper with transcript + transactions array**

```typescript
responseSchema: {
  type: SchemaType.OBJECT,
  properties: {
    transcript: {
      type: SchemaType.STRING,
      description: "The Vietnamese text transcribed from the audio",
    },
    transactions: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          type: {
            type: SchemaType.STRING,
            format: "enum",
            enum: ["expense", "income"],
          },
          amount: {
            type: SchemaType.INTEGER,
            description: "Amount in VND",
          },
          category_id: {
            type: SchemaType.STRING,
            description: "UUID of matching category",
          },
          note: {
            type: SchemaType.STRING,
            description: "Short description in Vietnamese",
          },
          merchant: {
            type: SchemaType.STRING,
            nullable: true,
            description: "Store/brand name if mentioned",
          },
          payment_method: {
            type: SchemaType.STRING,
            nullable: true,
            description:
              "Payment method if mentioned (MoMo, ZaloPay, GrabPay, Tiền mặt, Chuyển khoản, Thẻ)",
          },
          transaction_date: {
            type: SchemaType.STRING,
            description: "YYYY-MM-DD format",
          },
          transaction_time: {
            type: SchemaType.STRING,
            nullable: true,
            description: "HH:mm format (24h). Null if not mentioned.",
          },
        },
        required: [
          "type",
          "amount",
          "category_id",
          "note",
          "transaction_date",
        ],
      },
    },
  },
  required: ["transcript", "transactions"],
},
```

- [ ] **Step 2: Update the prompt**

Add this line before "Nghe audio và phân tích. Trả về JSON.":

```
Nếu có NHIỀU giao dịch trong đoạn audio (ví dụ: "ăn sáng 50k, grab 30k"), tách thành nhiều item trong mảng transactions. Luôn trả về mảng, kể cả chỉ có 1 giao dịch.
```

- [ ] **Step 3: Commit**

```bash
git add app/api/voice-parse/route.ts
git commit -m "feat: /api/voice-parse returns array of transactions"
```

---

### Task 4: Update VoiceOverlay for multi-transaction

**Files:**
- Modify: `components/VoiceOverlay.tsx`

- [ ] **Step 1: Change state from single to array**

Replace:
```typescript
const [parsed, setParsed] = useState<ParsedTransaction | null>(null);
```
With:
```typescript
const [parsedList, setParsedList] = useState<ParsedTransaction[]>([]);
```

Update import to include `ParsedTransactionResponse`.

- [ ] **Step 2: Update `parseAudio` to handle array response**

In `parseAudio`, replace the response handling:

```typescript
const data: ParsedTransactionResponse = await res.json();
setTranscript(data.transcript || "");
setParsedList(data.transactions || []);
if (data.transactions?.length) {
  setState("confirmation");
} else {
  setErrorMsg("Không tìm thấy giao dịch nào.");
  setState("error");
}
```

- [ ] **Step 3: Update `handleSave` for bulk insert**

```typescript
const handleSave = useCallback(async () => {
  if (!parsedList.length || saving) return;

  setSaving(true);
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    setSaving(false);
    return;
  }

  const rows = parsedList.map((tx) => ({
    user_id: user.id,
    type: tx.type,
    amount: tx.amount,
    category_id: tx.category_id,
    note: tx.note,
    merchant: tx.merchant,
    payment_method: tx.payment_method,
    transaction_date: tx.transaction_date,
    raw_voice_text: transcript,
    ...(buildCreatedAt(tx.transaction_date, tx.transaction_time) && {
      created_at: buildCreatedAt(tx.transaction_date, tx.transaction_time),
    }),
  }));

  const { error } = await supabase.from("transactions").insert(rows);

  setSaving(false);

  if (!error) {
    onSave();
    handleClose();
  }
}, [parsedList, saving, transcript, onSave, handleClose]);
```

- [ ] **Step 4: Update `handleEdit` for bulk insert + navigate to first**

```typescript
const handleEdit = useCallback(async () => {
  if (!parsedList.length || saving) return;

  setSaving(true);
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    setSaving(false);
    return;
  }

  const rows = parsedList.map((tx) => ({
    user_id: user.id,
    type: tx.type,
    amount: tx.amount,
    category_id: tx.category_id,
    note: tx.note,
    merchant: tx.merchant,
    payment_method: tx.payment_method,
    transaction_date: tx.transaction_date,
    raw_voice_text: transcript,
    ...(buildCreatedAt(tx.transaction_date, tx.transaction_time) && {
      created_at: buildCreatedAt(tx.transaction_date, tx.transaction_time),
    }),
  }));

  const { data, error } = await supabase
    .from("transactions")
    .insert(rows)
    .select("id");

  setSaving(false);

  if (!error && data?.length) {
    onSave();
    handleClose();
    router.push(`/history/${data[0].id}/edit`);
  }
}, [parsedList, saving, transcript, onSave, handleClose, router]);
```

- [ ] **Step 5: Update `handleClose` and `handleRetry` to reset array**

Replace `setParsed(null)` with `setParsedList([])` in both `handleClose` and `handleRetry`.

- [ ] **Step 6: Update confirmation rendering**

Pass `parsedList` and `categories` to `VoiceConfirmation`:

```tsx
case "confirmation":
  return (
    <VoiceConfirmation
      transactions={parsedList}
      categories={categories}
      transcript={transcript}
      onEdit={handleEdit}
      onSave={handleSave}
      onClose={handleClose}
      onRetry={handleRetry}
    />
  );
```

- [ ] **Step 7: Commit**

```bash
git add components/VoiceOverlay.tsx
git commit -m "feat: VoiceOverlay handles multi-transaction responses"
```

---

### Task 5: Rewrite VoiceConfirmation for multi-transaction list

**Files:**
- Modify: `components/VoiceConfirmation.tsx`

- [ ] **Step 1: Update props interface**

```typescript
import type { ParsedTransaction, Category } from "@/lib/types";

interface VoiceConfirmationProps {
  transactions: ParsedTransaction[];
  categories: Category[];
  transcript: string;
  onEdit: () => void;
  onSave: () => void;
  onClose: () => void;
  onRetry: () => void;
}
```

- [ ] **Step 2: Rewrite component to render transaction list**

The component renders:
- Header with "Huỷ" and "Thử lại" buttons (same as before)
- Status icon + "XÁC NHẬN GIAO DỊCH" title
- If multiple transactions: show count badge e.g. "3 giao dịch"
- Scrollable list of transaction cards. Each card shows:
  - Amount (bold, formatted)
  - Category icon + name (from categories lookup)
  - Note (italic)
- Footer with "Sửa" + "Lưu tất cả" buttons

```tsx
export default function VoiceConfirmation({
  transactions,
  categories,
  transcript,
  onEdit,
  onSave,
  onClose,
  onRetry,
}: VoiceConfirmationProps) {
  const resolveCategory = (catId: string) =>
    categories.find((c) => c.id === catId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-md">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[128px] pointer-events-none" />

      <div className="mx-4 w-full max-w-md bg-surface-container rounded-[32px] overflow-hidden relative border border-white/5 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="p-6 pt-8 flex flex-col items-center flex-shrink-0">
          {/* Top actions */}
          <div className="w-full flex justify-between items-center mb-4">
            <button type="button" onClick={onClose} className="flex items-center gap-1 text-on-surface-variant text-xs hover:text-white transition-colors">
              <span className="material-symbols-outlined text-sm">close</span>
              Huỷ
            </button>
            <button type="button" onClick={onRetry} className="flex items-center gap-1 text-on-surface-variant text-xs hover:text-white transition-colors">
              <span className="material-symbols-outlined text-sm">refresh</span>
              Thử lại
            </button>
          </div>

          {/* Status Icon */}
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          </div>

          <h2 className="text-on-surface-variant uppercase tracking-[0.15em] text-[10px] font-bold mb-1">
            XÁC NHẬN GIAO DỊCH
          </h2>
          {transactions.length > 1 && (
            <p className="text-on-surface-variant text-xs mb-2">
              {transactions.length} giao dịch
            </p>
          )}
        </div>

        {/* Scrollable transaction list */}
        <div className="flex-1 overflow-y-auto px-6 space-y-2">
          {transactions.map((tx, i) => {
            const cat = resolveCategory(tx.category_id);
            return (
              <div key={i} className="w-full bg-surface-container-low p-4 rounded-2xl border border-white/[0.03]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl font-bold text-white">
                    {tx.amount.toLocaleString("vi-VN")}₫
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-secondary text-xs">
                      {cat?.icon || "category"}
                    </span>
                    <span className="text-on-surface-variant text-xs">
                      {cat?.name_vi || "Khác"}
                    </span>
                  </div>
                </div>
                <p className="text-on-surface-variant text-xs italic">{tx.note}</p>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="p-6 pt-4 flex gap-3 flex-shrink-0">
          <button type="button" onClick={onEdit} className="flex-1 py-3 px-6 rounded-xl bg-surface-container-highest text-on-surface font-bold text-sm hover:bg-white/10 border border-white/10 active:scale-95 transition-all duration-200">
            Sửa
          </button>
          <button type="button" onClick={onSave} className="flex-[2] py-3 px-6 rounded-xl text-on-primary font-bold text-sm shadow-[0_8px_24px_rgba(99,102,241,0.3)] active:scale-95 transition-all duration-200" style={{ background: "linear-gradient(135deg, #a3a6ff, #6063ee)" }}>
            {transactions.length > 1 ? `Lưu tất cả (${transactions.length})` : "Lưu"}
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add components/VoiceConfirmation.tsx
git commit -m "feat: VoiceConfirmation renders multi-transaction list"
```

---

### Task 6: Update TextInput for multi-transaction

**Files:**
- Modify: `components/TextInput.tsx`

- [ ] **Step 1: Update response handling to iterate over transactions array**

Replace the single-insert logic with bulk insert:

```typescript
const data = await res.json();
const transactions = data.transactions;

if (!transactions?.length) {
  setLoading(false);
  return;
}

const supabase = createClient();
const {
  data: { user },
} = await supabase.auth.getUser();

if (!user) {
  setLoading(false);
  return;
}

const rows = transactions.map((tx: ParsedTransaction) => ({
  user_id: user.id,
  type: tx.type,
  amount: tx.amount,
  category_id: tx.category_id,
  note: tx.note,
  merchant: tx.merchant,
  payment_method: tx.payment_method,
  transaction_date: tx.transaction_date,
  raw_voice_text: trimmed,
  ...(buildCreatedAt(tx.transaction_date, tx.transaction_time) && {
    created_at: buildCreatedAt(tx.transaction_date, tx.transaction_time),
  }),
}));

const { error } = await supabase.from("transactions").insert(rows);
```

Add import: `import type { Category, ParsedTransaction } from "@/lib/types";`

- [ ] **Step 2: Commit**

```bash
git add components/TextInput.tsx
git commit -m "feat: TextInput handles multi-transaction responses"
```

---

### Task 7: Fix iOS voice recorder — single AudioContext pattern

**Files:**
- Modify: `hooks/useVoiceRecorder.ts`

- [ ] **Step 1: Add iOS-preferred mime type**

In `getSupportedMimeType()`, add `audio/mp4;codecs=aac` as second priority:

```typescript
const types = [
  "audio/webm;codecs=opus",
  "audio/mp4;codecs=aac",   // iOS Safari preferred
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
  "audio/ogg",
];
```

- [ ] **Step 2: Implement single AudioContext with suspend/resume**

Replace the AudioContext creation in `start()` and cleanup in `stopAudioContext()`:

Change `stopAudioContext` to suspend instead of close:

```typescript
const stopAudioContext = useCallback(() => {
  if (sourceRef.current) {
    try { sourceRef.current.disconnect(); } catch { /* ignore */ }
    sourceRef.current = null;
  }
  // Suspend instead of close — preserve the AudioContext for reuse
  if (audioContextRef.current && audioContextRef.current.state === "running") {
    try { audioContextRef.current.suspend(); } catch { /* ignore */ }
  }
  analyserRef.current = null;
}, []);
```

In `start()`, replace the AudioContext setup (Step 2) with:

```typescript
// Step 2: Set up AudioContext — reuse existing if possible
try {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;

  let audioContext = audioContextRef.current;

  // Create new if none exists or if previous was closed
  if (!audioContext || audioContext.state === "closed") {
    audioContext = new AudioCtx();
    audioContextRef.current = audioContext;
  }

  // Resume inside user gesture (required for iOS)
  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.75;
  source.connect(analyser);

  analyserRef.current = analyser;
  sourceRef.current = source;
} catch {
  // If AudioContext fails, we can still record — just no waveform
}
```

- [ ] **Step 3: Add cleanup delay to prevent iOS race condition**

In `recorder.onstop`, add a readiness flag with a small delay:

```typescript
// Add ref at top of hook
const readyRef = useRef(true);
```

In `recorder.onstop`, after existing cleanup, add:

```typescript
// Prevent immediate re-start (iOS race condition)
readyRef.current = false;
setTimeout(() => {
  readyRef.current = true;
}, 150);
```

In `start()`, at the beginning add:

```typescript
if (!readyRef.current) {
  setError("Đang chuẩn bị. Vui lòng thử lại.");
  return;
}
```

- [ ] **Step 4: Only close AudioContext on unmount**

Update the unmount cleanup:

```typescript
useEffect(() => {
  return () => {
    isActiveRef.current = false;
    // On unmount, fully close AudioContext
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch { /* ignore */ }
      audioContextRef.current = null;
    }
    cleanupAll();
  };
}, [cleanupAll]);
```

Update `cleanupAll` to NOT close AudioContext (it now only suspends via `stopAudioContext`):

```typescript
const cleanupAll = useCallback(() => {
  stopLevelMonitoring();
  clearInitialTimeout();
  if (recorderRef.current && recorderRef.current.state !== "inactive") {
    try { recorderRef.current.stop(); } catch { /* ignore */ }
  }
  recorderRef.current = null;
  stopAudioContext(); // now suspends, not closes
  stopStream();
}, [stopLevelMonitoring, clearInitialTimeout, stopAudioContext, stopStream]);
```

- [ ] **Step 5: Commit**

```bash
git add hooks/useVoiceRecorder.ts
git commit -m "fix: iOS voice recorder — single AudioContext, suspend/resume, cleanup delay"
```

---

### Task 8: Manual test on iOS device

- [ ] **Step 1: Test single transaction (voice)**

Say "cà phê 35k" → should show 1 transaction in confirmation → save

- [ ] **Step 2: Test multiple transactions (voice)**

Say "ăn sáng 50k, grab 30k, cà phê 25k" → should show 3 transactions in list → save all

- [ ] **Step 3: Test single transaction (text)**

Type "grab 30k" → should save successfully

- [ ] **Step 4: Test multiple transactions (text)**

Type "ăn sáng 50k, cà phê 25k, mua sách 150k" → should save 3 transactions

- [ ] **Step 5: Test iOS voice stability**

Record 5+ voice inputs in sequence without closing the PWA. Verify waveform stays active and audio is captured each time.

- [ ] **Step 6: Commit any fixes from testing**

```bash
git add -A
git commit -m "fix: adjustments from iOS testing"
```
