# Voice Expense Tracker PWA — Technical Architecture

## 1. Project Overview

A voice-powered personal expense tracking PWA for Vietnamese speakers. Users tap a mic button, speak naturally in Vietnamese (e.g., "ăn phở 45 ngàn"), and the app uses an LLM to parse the speech into a structured transaction, shows a confirmation card, and saves it.

### Core User Flow
```
Tap mic → Speak Vietnamese → Web Speech API (STT) → Text
  → Next.js API Route → Gemini Flash (parse to JSON)
  → Confirmation Card → User confirms → Save to Supabase
```

### Key Decisions

| Decision          | Choice                                      |
|-------------------|---------------------------------------------|
| Platform          | PWA (Add to Home Screen)                    |
| Framework         | Next.js (App Router) + TypeScript           |
| Voice Input       | Web Speech API (browser-native, free)       |
| LLM Parsing       | Gemini 2.5 Flash (free tier: 250 req/day)   |
| Database          | Supabase PostgreSQL (free tier: 500 MB)     |
| Auth              | Google Login via Supabase Auth              |
| API Key Security  | Next.js API Route (server-side proxy)       |
| Hosting           | Vercel (free tier)                          |
| Currency          | VND only                                    |
| Language          | Vietnamese                                  |
| Target Cost       | $0/month (all free tiers)                   |

---

## 2. System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    Client (PWA)                           │
│                                                          │
│  ┌─────────────┐   ┌──────────────┐  ┌───────────────┐  │
│  │  Mic Button  │   │ Confirmation │  │  Transaction  │  │
│  │  + Speech    │   │    Card      │  │   History     │  │
│  │  Recognition │   │              │  │ (by day)      │  │
│  └──────┬──────┘   └──────┬───────┘  └───────┬───────┘  │
│         │                  │                   │          │
│         │ Vietnamese text  │ confirm/edit      │ CRUD     │
│         ▼                  ▼                   ▼          │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              Supabase Client SDK                     │ │
│  │         (Auth + Realtime + Database)                 │ │
│  └──────────────────────┬──────────────────────────────┘ │
└─────────────────────────┼────────────────────────────────┘
                          │
            ┌─────────────┼─────────────┐
            │             │             │
            ▼             ▼             ▼
┌───────────────┐ ┌─────────────┐ ┌──────────────────┐
│ Next.js API   │ │  Supabase   │ │   Supabase Auth  │
│ Route         │ │  PostgreSQL │ │   (Google OAuth)  │
│ /api/parse    │ │             │ │                   │
│               │ │ transactions│ │   users table     │
│ Gemini Flash  │ │ categories  │ │   sessions        │
│ API Key here  │ │             │ │                   │
└───────────────┘ └─────────────┘ └──────────────────┘
```

### Why This Architecture

- **Next.js API Route** holds the Gemini API key server-side — never exposed to browser
- **Supabase** handles auth (Google login) and database — one service for both
- **Web Speech API** runs entirely in the browser — zero cost, no API calls for STT
- **Vercel** serves both the static PWA and the API route — one deploy, one platform

---

## 3. Data Model (Supabase PostgreSQL)

### Tables

```sql
-- ============================================
-- CATEGORIES (predefined, shared across users)
-- ============================================
CREATE TABLE categories (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name_vi     TEXT NOT NULL,          -- "Đồ ăn & Thức uống"
  name_en     TEXT NOT NULL,          -- "Food & Drink"
  icon        TEXT NOT NULL,          -- emoji: "🍜"
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Seed default categories
INSERT INTO categories (name_vi, name_en, icon, sort_order) VALUES
  ('Đồ ăn & Thức uống', 'Food & Drink',    '🍜', 1),
  ('Di chuyển',          'Transport',        '🚗', 2),
  ('Mua sắm',           'Shopping',         '🛍️', 3),
  ('Hóa đơn',           'Bills & Utilities','📄', 4),
  ('Giải trí',          'Entertainment',    '🎬', 5),
  ('Sức khỏe',          'Health',           '🏥', 6),
  ('Giáo dục',          'Education',        '📚', 7),
  ('Khác',              'Other',            '📦', 8);

-- ============================================
-- TRANSACTIONS
-- ============================================
CREATE TABLE transactions (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type          TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  amount        BIGINT NOT NULL,              -- stored in VND (integer, no decimals)
  category_id   UUID REFERENCES categories(id),
  note          TEXT,                          -- "ăn phở ở quán quen"
  merchant      TEXT,                          -- "Phúc Long", optional
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  raw_voice_text   TEXT,                       -- original speech: "ăn phở 45k trưa nay"
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

-- Index for fast queries by user + date
CREATE INDEX idx_transactions_user_date
  ON transactions (user_id, transaction_date DESC);

-- ============================================
-- ROW LEVEL SECURITY (each user sees only their data)
-- ============================================
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions"
  ON transactions FOR DELETE
  USING (auth.uid() = user_id);

-- Categories are readable by everyone
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories are viewable by all authenticated users"
  ON categories FOR SELECT
  TO authenticated
  USING (true);

-- FUTURE: To support custom user categories, add:
--   ALTER TABLE categories ADD COLUMN user_id UUID REFERENCES auth.users(id);
--   Categories with user_id = NULL are system defaults (visible to all)
--   Categories with user_id = <uuid> are user-specific
--   Update RLS: USING (user_id IS NULL OR auth.uid() = user_id)
```

### Why These Choices

- **`amount` as BIGINT**: VND has no decimals. 45,000 VND is stored as `45000`. No floating point issues.
- **`raw_voice_text`**: Keeps the original speech for debugging/reprocessing if you improve the LLM prompt later.
- **Row Level Security**: Each user can only read/write their own transactions. Zero backend code needed for authorization.
- **`transaction_date` as DATE**: Separate from `created_at` because users might say "hôm qua" (yesterday).

---

## 4. LLM Parsing Layer

### API Route: `/app/api/parse/route.ts`

```typescript
// POST /api/parse
// Body: { text: "ăn phở 45k trưa nay", categories: [...] }
// Returns: { type, amount, category_id, note, merchant, transaction_date }

import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  // Verify user is authenticated
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { text, categories } = await request.json();

  const today = new Date().toISOString().split("T")[0];

  const prompt = `Bạn là một trợ lý phân tích chi tiêu. Phân tích câu nói tiếng Việt sau và trả về JSON.

Ngày hôm nay: ${today}

Danh mục có sẵn:
${categories.map((c: any) => `- id: "${c.id}", name: "${c.name_vi}"`).join("\n")}

Câu nói: "${text}"

Quy tắc phân tích số tiền:
- "k" hoặc "ngàn" hoặc "nghìn" = x1,000 (ví dụ: "45k" = 45000)
- "triệu" = x1,000,000 (ví dụ: "2 triệu" = 2000000)
- "rưỡi" sau "triệu" = +500,000 (ví dụ: "1 triệu rưỡi" = 1500000)
- "rưỡi" sau "ngàn/k" = +500
- "chục" hoặc "chục ngàn" = x10,000 (ví dụ: "5 chục" = 50000)

Quy tắc phân tích ngày:
- "hôm nay" = ${today}
- "hôm qua" = ngày hôm qua
- "hôm kia" = 2 ngày trước
- Nếu không nói ngày → dùng hôm nay

Quy tắc phân loại:
- "lương", "thu nhập", "trả lại tiền", "chuyển khoản đến" → type: "income"
- Tất cả còn lại → type: "expense"

Phân tích câu nói và trả về kết quả.`;

  // Use Gemini structured output — guaranteed valid JSON, no regex needed
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          type:             { type: "string", enum: ["expense", "income"] },
          amount:           { type: "integer", description: "Amount in VND" },
          category_id:      { type: "string", description: "UUID of matching category" },
          note:             { type: "string", description: "Short description" },
          merchant:         { type: "string", nullable: true, description: "Store name if mentioned" },
          transaction_date: { type: "string", description: "YYYY-MM-DD format" }
        },
        required: ["type", "amount", "category_id", "note", "transaction_date"]
      }
    }
  });

  const result = await model.generateContent(prompt);
  // Response is guaranteed valid JSON by the API — parse directly
  const parsed = JSON.parse(result.response.text());

  return NextResponse.json(parsed);
}
```

### Example Parsing Results

| Vietnamese Input                          | Parsed Output                                                    |
|-------------------------------------------|------------------------------------------------------------------|
| "ăn phở 45k"                              | expense, 45000, Food & Drink, "ăn phở", null, today             |
| "mua trà sữa 35 ngàn ở Phúc Long"        | expense, 35000, Food & Drink, "mua trà sữa", "Phúc Long", today |
| "đổ xăng 200k"                            | expense, 200000, Transport, "đổ xăng", null, today              |
| "trả tiền điện 500k hôm qua"              | expense, 500000, Bills, "trả tiền điện", null, yesterday        |
| "đi Grab 30 ngàn"                          | expense, 30000, Transport, "đi Grab", "Grab", today             |
| "lương tháng 3 là 20 triệu"               | income, 20000000, Other, "lương tháng 3", null, today           |
| "Minh trả lại 500k"                        | income, 500000, Other, "Minh trả lại tiền", null, today         |
| "mua quần áo 1 triệu rưỡi ở Uniqlo"      | expense, 1500000, Shopping, "mua quần áo", "Uniqlo", today      |

---

## 5. Frontend Structure

### Project Layout

```
expense-tracker/
├── app/
│   ├── layout.tsx              # Root layout + PWA meta tags
│   ├── page.tsx                # Main page (voice input + history)
│   ├── login/
│   │   └── page.tsx            # Google login screen
│   ├── api/
│   │   └── parse/
│   │       └── route.ts        # LLM proxy (Gemini API key here)
│   └── auth/
│       └── callback/
│           └── route.ts        # Supabase OAuth callback
├── components/
│   ├── VoiceInput.tsx          # Mic button + Web Speech API
│   ├── TextInput.tsx           # Keyboard fallback (iOS standalone mode)
│   ├── ConfirmationCard.tsx    # Shows parsed result, edit/confirm
│   ├── TransactionList.tsx     # Grouped by day with totals
│   ├── TransactionItem.tsx     # Single transaction row
│   └── AuthGuard.tsx           # Redirect to login if not authed
├── hooks/
│   ├── useSpeechRecognition.ts # Web Speech API wrapper
│   └── useTransactions.ts      # Supabase CRUD operations
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser Supabase client
│   │   └── server.ts           # Server Supabase client (for API routes)
│   ├── types.ts                # TypeScript interfaces
│   └── utils.ts                # Format VND, date helpers
├── public/
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service worker (offline shell)
│   └── icons/                  # App icons (192x192, 512x512)
├── .env.local                  # GEMINI_API_KEY, SUPABASE_URL, etc.
├── next.config.ts
├── tailwind.config.ts
└── package.json
```

### Key Components

#### VoiceInput.tsx — Core Interaction
```
┌─────────────────────────────────┐
│                                 │
│    [ 🎤 ]  [ ⌨️ Type instead ] │ ← Mic button + text fallback
│                                 │
│    "ăn phở 45k trưa nay"       │ ← Live transcript OR typed text
│                                 │
│    ┌─────────────────────────┐  │
│    │ 🍜 Đồ ăn & Thức uống    │  │ ← Confirmation card
│    │                         │  │
│    │ ăn phở              45k │  │
│    │ Hôm nay                 │  │
│    │                         │  │
│    │  [ ✏️ Sửa ]  [ ✅ Lưu ] │  │
│    └─────────────────────────┘  │
│                                 │
└─────────────────────────────────┘
```

#### TransactionList.tsx — History View
```
┌─────────────────────────────────┐
│ Hôm nay, 14/03/2026   -245,000 │ ← Day header + total
│─────────────────────────────────│
│ 🍜 ăn phở                -45k  │
│ 🚗 đi Grab               -30k  │
│ 🛍️ mua quần áo          -170k  │
│                                 │
│ Hôm qua, 13/03/2026   -530,000 │
│─────────────────────────────────│
│ 📄 tiền điện             -500k  │
│ 🍜 cà phê                -30k  │
│                                 │
│ ...                             │
└─────────────────────────────────┘
```

---

## 6. PWA Configuration

### manifest.json
```json
{
  "name": "Chi Tiêu",
  "short_name": "Chi Tiêu",
  "description": "Voice expense tracker",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#10b981",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### Important PWA Notes for iOS Safari
- **CRITICAL**: Web Speech API may silently fail when PWA runs in standalone mode (Add to Home Screen). iOS Safari has a history of dropping/resetting microphone permissions in standalone mode.
- **Mitigation**: Text input field is a Phase 1 requirement, not optional. Both voice and text inputs feed into the same LLM parsing pipeline.
- **Testing**: Test on an actual iOS device in standalone mode early in development (Day 2).
- If speech works reliably in standalone mode: great, the mic button is primary.
- If speech breaks: the text input becomes primary, mic is hidden on iOS standalone.

---

## 7. Auth Flow (Google Login)

```
User opens app
  → AuthGuard checks Supabase session
  → No session? Redirect to /login
  → User taps "Đăng nhập bằng Google"
  → supabase.auth.signInWithOAuth({ provider: 'google' })
  → Redirects to Google → User consents
  → Redirect back to /auth/callback
  → Exchange code for session
  → Redirect to / (main app)
  → Supabase RLS ensures user only sees their data
```

### Supabase Setup Required
1. Enable Google Auth provider in Supabase Dashboard
2. Create Google OAuth credentials at console.cloud.google.com
3. Add redirect URL: `https://your-project.supabase.co/auth/v1/callback`

---

## 8. Cost Analysis

| Service               | What We Use               | Free Tier Limit          | Our Usage Estimate  |
|-----------------------|---------------------------|--------------------------|---------------------|
| **Vercel**            | Hosting + API Routes      | 100K function invocations| ~1,500/month        |
| **Supabase DB**       | PostgreSQL                | 500 MB storage           | ~5 MB/year          |
| **Supabase Auth**     | Google OAuth              | 50,000 MAU               | ~5 users            |
| **Gemini Flash API**  | Transaction parsing       | 250 req/day free         | ~20/day             |
| **Web Speech API**    | Vietnamese STT            | Unlimited (browser)      | All of it           |
| **Total**             |                           |                          | **$0/month**        |

---

## 9. Build Plan (Suggested Order)

### Phase 1: Foundation (Day 1-2)
- [ ] Create Next.js project with TypeScript + Tailwind
- [ ] Set up Supabase project (database + auth)
- [ ] Create tables + RLS policies
- [ ] Implement Google login flow
- [ ] Basic layout with AuthGuard
- [ ] Text input field (critical fallback for iOS PWA standalone mode)

### Phase 2: Voice + LLM (Day 3-4)
- [ ] Build `useSpeechRecognition` hook (Web Speech API)
- [ ] Create `/api/parse` route with Gemini Flash
- [ ] Build VoiceInput component (mic button + transcript)
- [ ] Build ConfirmationCard component
- [ ] Wire up: speak → parse → confirm → save

### Phase 3: History + Polish (Day 5-6)
- [ ] Build TransactionList (grouped by day)
- [ ] Edit/delete transactions
- [ ] Format VND display (45,000₫)
- [ ] PWA manifest + icons
- [ ] Service worker for offline shell
- [ ] Deploy to Vercel

### Phase 4: Nice-to-haves (Later)
- [ ] Monthly summary view
- [ ] Category breakdown charts
- [ ] Export to CSV
- [ ] Custom user categories (add user_id to categories table)
- [ ] Dark mode
