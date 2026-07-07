# Voice Expense Tracker PWA — Phase 1: Foundation

## Context

Building a voice-powered personal expense/income tracking PWA for Vietnamese speakers. Users speak naturally in Vietnamese (e.g., "ăn phở 45 ngàn"), and the app parses it into structured transactions. Phase 1 focuses on the foundation: project scaffold, database, auth, basic UI with text input, and PWA config. Voice + LLM parsing comes in Phase 2.

**Architecture doc:** `/Users/anh.duong/Downloads/architecture.md`
**Project location:** `/Users/anh.duong/Documents/experiment/expense-tracker/`
**Stitch project:** ID `17621935822324415984` (9 screens)

---

## Design System (from Stitch)

### Theme: Dark Mode
- **Background:** `#0e0e0e`
- **Surface:** `#0e0e0e` → Container Low `#131313` → Container `#191919` → Container High `#1f1f1f` → Container Highest `#262626`
- **Surface Container Lowest:** `#000000`
- **Surface Bright:** `#2c2c2c`

### Color Tokens
| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#a3a6ff` | Actions, active states, income amounts |
| `primary-dim` | `#6063ee` | Gradient end, mic glow |
| `primary-container` | `#9396ff` | Primary fixed |
| `secondary` | `#c180ff` | Category icons, savings |
| `tertiary` | `#ec63ff` | Accent, transport category |
| `error` | `#ff6e84` | Expense amounts, destructive actions |
| `error-container` | `#a70138` | Error backgrounds |
| `on-surface` | `#ffffff` | Primary text |
| `on-surface-variant` | `#ababab` | Secondary text, labels |
| `on-primary` | `#0f00a4` | Text on primary gradient buttons |
| `outline` | `#757575` | Borders |
| `outline-variant` | `#484848` | Subtle borders |

### Typography
- **Font:** Be Vietnam Pro (all weights)
- **Display:** 3xl-4xl, font-bold/extrabold, tracking-tight
- **Headlines:** 2xl, font-bold, tracking-tight
- **Body:** sm (14px), font-semibold for emphasis
- **Labels:** 10-11px, uppercase, tracking-wider, font-bold
- **Icons:** Material Symbols Outlined (`font-variation-settings: 'FILL' 0, 'wght' 300`)

### Key UI Patterns
- **Glass panels:** `bg-[#0e0e0e]/60 backdrop-blur-md` (used for header, bottom nav)
- **Primary gradient:** `linear-gradient(135deg, #a3a6ff, #6063ee)` (CTAs, mic orb)
- **Cards:** `bg-surface-container-low rounded-xl border border-white/5`
- **Active nav tab:** `text-indigo-400 bg-indigo-500/10 rounded-xl`
- **No divider lines** — use spacing & surface color shifts
- **Mic glow:** `box-shadow: 0 0 32px rgba(163, 166, 255, 0.15)`

---

## Step 1: Scaffold Next.js Project ✅

1. Run `npx create-next-app@latest expense-tracker` from `/Users/anh.duong/Documents/experiment/`
   - TypeScript: Yes, Tailwind: Yes, ESLint: Yes, App Router: Yes, `src/` dir: No, alias: `@/*`
2. Install Supabase: `npm install @supabase/supabase-js @supabase/ssr`
3. Create `.env.local` with placeholder `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Verify:** `npm run dev` loads default page at localhost:3000

---

## Step 2: External Service Setup (Manual) ✅

### 2a. Supabase Project
- Create project at supabase.com/dashboard (region: Singapore)
- Copy Project URL and anon key into `.env.local`

### 2b. Google OAuth
- Google Cloud Console > Create OAuth Client ID (Web application)
- Authorized redirect URI: `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
- In Supabase Dashboard > Auth > Providers > Google: paste Client ID + Secret

### 2c. Supabase Auth Config
- Site URL: `http://localhost:3000`
- Redirect URLs: add `http://localhost:3000/auth/callback`

---

## Step 3: Database Schema + RLS + Seed Data

Update `supabase-schema.sql` with the following changes based on design review, then run in Supabase SQL Editor.

### 3a. Categories table (updated)
- `id` UUID PK, `name_vi`, `name_en`, `icon` (**Material Symbol name**, not emoji), `sort_order`, `created_at`
- RLS: authenticated users can SELECT

**Seed categories (updated icons):**

| name_vi | name_en | icon (Material Symbol) | sort_order |
|---------|---------|----------------------|------------|
| Đồ ăn & Thức uống | Food & Drink | restaurant | 1 |
| Di chuyển | Transport | directions_car | 2 |
| Mua sắm | Shopping | shopping_bag | 3 |
| Hoá đơn & Tiện ích | Bills & Utilities | electric_bolt | 4 |
| Giải trí | Entertainment | sports_esports | 5 |
| Sức khoẻ | Health | health_and_safety | 6 |
| Giáo dục | Education | school | 7 |
| Tiền lương | Salary | payments | 8 |
| Khác | Other | more_horiz | 9 |

### 3b. Transactions table (updated)
- `id` UUID PK
- `user_id` UUID FK → auth.users
- `type` TEXT CHECK (`expense` | `income`)
- `amount` BIGINT (VND)
- `category_id` UUID FK → categories
- `note` TEXT
- `merchant` TEXT — cửa hàng/đơn vị (e.g., "Phở Thìn", "The Coffee House", "Công ty TechGlobal")
- `payment_method` TEXT — **NEW** (e.g., "Tiền mặt", "Thẻ Visa", "Chuyển khoản", "GrabPay", "Tự động")
- `transaction_date` DATE
- `raw_voice_text` TEXT — original voice transcript
- `created_at`, `updated_at` TIMESTAMPTZ
- Index on `(user_id, transaction_date DESC)`
- RLS: CRUD restricted to `auth.uid() = user_id`

### 3c. Wallets table — **NEW**
Supports "Ví chính" and "Tiết kiệm" cards shown on Home screen.

- `id` UUID PK
- `user_id` UUID FK → auth.users
- `name` TEXT (e.g., "Ví chính", "Tiết kiệm")
- `balance` BIGINT (VND)
- `icon` TEXT (Material Symbol: `account_balance_wallet`, `savings`)
- `sort_order` INT
- `created_at`, `updated_at` TIMESTAMPTZ
- RLS: CRUD restricted to `auth.uid() = user_id`

### 3d. Budgets table — **NEW**
Supports monthly budget tracking shown in Stats screen (75% donut chart, "Còn 4.000.000₫").

- `id` UUID PK
- `user_id` UUID FK → auth.users
- `month` DATE (first day of month, e.g., 2026-03-01)
- `amount` BIGINT (budget limit in VND)
- `created_at`, `updated_at` TIMESTAMPTZ
- UNIQUE constraint on `(user_id, month)`
- RLS: CRUD restricted to `auth.uid() = user_id`

**Verify:** Tables visible in Supabase Table Editor. 9 categories seeded. Wallets and budgets tables created.

---

## Step 4: Supabase Client Utilities (Updated)

### Files created:

- **`lib/supabase/client.ts`** — Browser client using `createBrowserClient` from `@supabase/ssr`
- **`lib/supabase/server.ts`** — Server client using `createServerClient` with async `cookies()` (Next.js 15+)
- **`proxy.ts`** (project root) — Auth gate that:
  - Refreshes session on every request
  - Uses `getUser()` (NOT `getSession()`) for security
  - Redirects unauthenticated users to `/login`
  - Excludes `/login`, `/auth/*`, static assets from redirect
  - Named `proxy.ts` (Next.js 16 convention, replaces `middleware.ts`)

---

## Step 5: Auth Flow (Updated)

### Files created:

- **`app/login/page.tsx`** — Client component with "Tiếp tục với Google" button
  - Dark theme: `bg-background (#0e0e0e)`, kinetic glow background, glass panel card
  - Branding: "CHI TIÊU" title + "QUẢN LÝ CHI TIÊU BẰNG GIỌNG NÓI" subtitle
  - Vocal Signature Active visual element (waveform bars)
  - Google OAuth button with SVG logo
  - Footer: terms text + version "V1.0.4"
  - Calls `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: '${origin}/auth/callback' } })`
  - Uses full redirect (not popup) — required for iOS PWA standalone mode
- **`app/auth/callback/route.ts`** — Server route that exchanges OAuth code for session via `supabase.auth.exchangeCodeForSession(code)`, then redirects to `/`

**Verify:** Full login flow works — redirect to Google, consent, callback, land on main page. Refresh stays logged in.

---

## Step 6: TypeScript Types + Utilities

Update types to reflect new schema:

- **`lib/types.ts`**
  - `Category` — id, name_vi, name_en, icon (Material Symbol name), sort_order
  - `Transaction` — id, user_id, type, amount, category_id, note, merchant, payment_method, transaction_date, raw_voice_text, created_at, updated_at
  - `TransactionInsert` — Omit<Transaction, 'id' | 'created_at' | 'updated_at'>
  - `TransactionWithCategory` — Transaction & { category: Category }
  - `Wallet` — id, user_id, name, balance, icon, sort_order
  - `Budget` — id, user_id, month, amount
- **`lib/utils.ts`**
  - `formatVND(amount)` using `Intl.NumberFormat('vi-VN')` → "1.250.000đ"
  - `formatDate(dateStr)` → "Hôm nay, 28/03/2026"
  - `formatCompactVND(amount)` → "12.4M", "45.0M" (for wallet cards)

---

## Step 7: Layout + Navigation Shell

### App Layout (`app/layout.tsx`)
- Dark theme: `<html class="dark">`, `bg-[#0e0e0e]`, `text-white`
- Font: Be Vietnam Pro (Google Fonts)
- Material Symbols Outlined (Google Fonts)
- PWA meta tags (manifest, theme-color `#0e0e0e`, viewport)

### Bottom Navigation (`components/BottomNav.tsx`)
- Fixed bottom, glass panel: `bg-[#0e0e0e]/60 backdrop-blur-md border-t border-white/5`
- 3 tabs with Material Symbols icons:
  - **Trang chủ** — `home` icon → `/`
  - **Lịch sử** — `history` icon → `/history`
  - **Thống kê** — `leaderboard` icon → `/stats`
- Active state: `text-indigo-400 bg-indigo-500/10 rounded-xl`, icon `FILL: 1`
- Inactive: `text-[#ababab]`

### Top App Bar (`components/TopBar.tsx`)
- Fixed top, glass panel: `bg-[#0e0e0e]/60 backdrop-blur-md`
- Left: user avatar (rounded-full) + "Chi Tiêu" (bold, tracking-tighter)
- Right: notifications bell icon

---

## Step 8: Home Page (Trang chủ) — `/`

Server component fetches user, recent transactions, wallets, categories.

### Components:

**`components/VoiceMicButton.tsx`** — Hero voice orb
- Gradient circle (primary → primary-dim), 96x96px
- Mic icon (Material Symbol, FILL: 1)
- Glow shadow: `0 0 32px rgba(163, 166, 255, 0.15)`
- Label: "Nhấn để nói" (Phase 2: triggers voice recording)
- Headline: "Bạn muốn lưu gì?"

**`components/TextInput.tsx`** — Manual input fallback
- `bg-surface-container-lowest`, rounded-xl, ring outline-variant
- Placeholder: "Nhập chi tiêu/thu nhập..."
- Arrow forward submit button

**`components/TransactionList.tsx`** — Recent transactions
- Grouped by date ("Hôm nay", with daily total)
- Each row: category icon (Material Symbol in colored bg) + name + merchant sub-text | amount + time
- Expense amounts: plain white text (design uses white, not red on home)
- Income amounts: `text-primary` (+15.000.000đ)
- Card style: `bg-surface-container-low rounded-xl`

**`components/WalletCards.tsx`** — Bento grid (2 cols)
- "Ví chính" card: wallet icon (primary) + balance "12.4M"
- "Tiết kiệm" card: savings icon (secondary) + balance "45.0M"
- Style: `bg-surface-container rounded-xl border border-white/5`

**Verify:** Can create a transaction via text input, see it in the list, confirm it exists in Supabase with correct user_id. Wallet balances display. Second user (incognito) cannot see first user's data.

---

## Step 9: History Page (Lịch sử) — `/history`

**`app/history/page.tsx`** — Server component fetches transactions with pagination.

### Components:

**`components/HistoryHeader.tsx`**
- Title: "Lịch sử chi tiêu" (2xl, font-extrabold)
- Search bar: `bg-surface-container-lowest`, search icon, placeholder "Tìm kiếm giao dịch..."
- Filter button (tune icon)

**`components/CategoryFilterChips.tsx`**
- Horizontal scrollable chips: "Tất cả" (active, primary bg), "Mua sắm", "Ăn uống", "Di chuyển", "Tiền lương"
- Active: `bg-primary-container/20 text-primary border-primary/20`
- Inactive: `bg-surface-container-highest text-on-surface-variant border-white/5`

**`components/TransactionGroup.tsx`** — Date-grouped list
- Date header: "Hôm nay, 24 Tháng 5" + daily net amount
- Positive net: `text-primary` (+15.000.000đ)
- Negative net: `text-white` (-1.240.000đ)
- Transaction rows within `bg-surface-container-low rounded-xl border border-white/5`:
  - Category icon in colored circle (secondary-container/20 for shopping, primary-container/20 for food, etc.)
  - Name + merchant/source + time
  - Amount: expenses in `text-error`, income in `text-primary`
  - Payment method label: "Thẻ Credit", "Tiền mặt", "Chuyển khoản", "Momo", "ZaloPay", "ShoppePay", "GrabPay", "Tự động" (scrollable if many)

**FAB** — Floating action button (bottom-right): add icon, primary gradient, `rounded-2xl`

**Verify:** Transactions display grouped by date. Category filter chips work. Search filters by note/merchant. Income entries show in primary color, expenses in error color.

---

## Step 10: Stats Page (Thống kê) — `/stats`

**`app/stats/page.tsx`** — Server component fetches monthly aggregates.

### Components:

**`components/StatsHeader.tsx`**
- Label: "Báo cáo tài chính" (primary, 10px uppercase)
- Title: "Thống kê tháng X" (2xl bold)
- Gradient accent line

**`components/BalanceOverview.tsx`** — Total balance card
- `bg-surface-container rounded-xl`
- "Tổng số dư": 42.850.000 ₫ (3xl bold, text-glow)
- Trend indicator: "+12.5% so với tháng trước" (primary, trending_up icon)

**`components/IncomeExpenseSavings.tsx`** — 3-column mini cards
- **Thu** (income): south_west icon, indigo bg → amount
- **Chi** (expenses): north_east icon, error bg → amount
- **Gửi** (savings): savings icon, secondary bg → amount

**`components/SpendingChart.tsx`** — Weekly bar chart
- Title: "Phân bổ chi tiêu" + "Dữ liệu theo tuần"
- 4 bars (T1-T4) with primary gradient fill
- "Chi tiết" link

**`components/BudgetDonut.tsx`** — Budget circular chart
- SVG donut: percentage used (75%)
- "Ngân sách": 12.150.000₫
- "Còn 4.000.000₫"

**`components/TopCategories.tsx`** — Category spending list
- Category icon + name + transaction count
- Amount + progress bar (colored per category)
- Categories: Ăn uống & Cà phê (orange), Mua sắm (indigo), Di chuyển (emerald)

**Verify:** Monthly stats render correctly. Income/expense/savings calculated from transactions. Budget percentage calculated from budgets table.

---

## Step 11: Edit Transaction Page — `/history/[id]/edit`

**`app/history/[id]/edit/page.tsx`** — Server component fetches single transaction.

### Components:

**`components/EditTransactionForm.tsx`**
- Header: "Chỉnh sửa" + transaction ID (#TXN-XXXX) + close button
- **Type toggle:** "Chi tiêu" / "Thu nhập" — pill toggle with primary gradient active state
- **Số tiền:** Large input (3xl font), "VND" suffix
- **Danh mục:** Category picker row (icon + name + chevron_right)
- **Ngày thực hiện:** Date picker row (calendar icon)
- **Đơn vị / Cửa hàng:** Merchant text input
- **Ghi chú:** Textarea for notes
- **Actions:**
  - "Lưu thay đổi" — primary gradient button
  - "Xóa giao dịch" — error text, delete icon, `border-error/20`

**Verify:** Can edit all fields. Save persists to Supabase. Delete removes transaction. Type toggle switches between expense/income.

---

## Step 12: Voice Flow UI (Phase 2 prep — UI only)

Design the UI states for voice input; actual voice capture + LLM parsing deferred to Phase 2.

### Voice States (all overlay on Home):

**Listening State** (`components/VoiceListening.tsx`)
- Background: Home content blurred (`blur-lg opacity-30 grayscale`)
- Overlay: status badge "Đang lắng nghe" (green dot + primary text)
- Live transcript: "ăn sáng phở bò **45 ngàn** trưa nay..." (amounts highlighted in primary)
- Hint: "Hãy tiếp tục nói để thêm chi tiêu..."
- Mic orb: enlarged, glowing, waveform visualizer below
- Language toggle + close buttons (top-right)
- Context feedback pill: "Phân loại: Ăn uống" (bottom)

**Processing State** (`components/VoiceProcessing.tsx`)
- Ambient gradient blob background
- Mic circle with ripple rings
- Label: "Đang ghi âm..."
- Parsed transcript: "Ăn sáng phở bò 45.000₫"
- Processing card: "Đang xử lý..." spinner + parsed fields (Phân loại, Số tiền)
- "HỦY BỎ" button
- Quick suggestion chips: "Gợi ý gần đây" / "Hay dùng" (Cà phê sáng, Đổ xăng)

**Confirmation State** (`components/VoiceConfirmation.tsx`)
- Centered confirmation card (`rounded-[32px]`)
- Check circle icon (primary)
- "Xác nhận giao dịch" label
- Amount: "45.000₫" (3xl bold)
- Bento detail grid:
  - Cửa hàng: "Phở Thìn"
  - Danh mục: "Đồ ăn & Thức uống" (with restaurant icon)
  - Ghi chú: "ăn sáng phở bò"
  - Thời gian: "Hôm nay, 28/03/2026" (with calendar icon)
- Actions: "Sửa" (secondary) + "Lưu" (primary gradient, flex-2)

---

## Step 13: PWA Configuration ✅

- Added manifest link + theme-color (`#0e0e0e`) + viewport meta to `app/layout.tsx`
- Created `public/manifest.json` (name: "Chi Tiêu", standalone display, theme `#0e0e0e`, background `#0e0e0e`)
- Added placeholder icons to `public/icons/` (192x192, 512x512)
- No service worker in Phase 1 — manifest alone enables "Add to Home Screen"

**Verify:** Chrome DevTools > Application > Manifest shows data. "Add to Home Screen" works on mobile.

---

## Critical Files

| File | Purpose |
|------|---------|
| `proxy.ts` | Auth gate + session refresh (Next.js 16 proxy convention) |
| `lib/supabase/server.ts` | Server Supabase client (async cookies) |
| `lib/supabase/client.ts` | Browser Supabase client |
| `lib/types.ts` | TypeScript interfaces (Transaction, Category, Wallet, Budget) |
| `lib/utils.ts` | VND formatting, date formatting |
| `app/auth/callback/route.ts` | OAuth code exchange |
| `app/login/page.tsx` | Login UI (dark, voice branding) |
| `app/page.tsx` | Home: voice orb + text input + transactions + wallets |
| `app/history/page.tsx` | History: search + filters + grouped transactions |
| `app/history/[id]/edit/page.tsx` | Edit/delete transaction |
| `app/stats/page.tsx` | Monthly stats: balance, charts, categories |
| `components/BottomNav.tsx` | Tab navigation (Trang chủ / Lịch sử / Thống kê) |
| `components/TopBar.tsx` | App bar (avatar + "Chi Tiêu" + notifications) |
| `components/VoiceMicButton.tsx` | Hero mic orb (Phase 2: voice trigger) |
| `components/TransactionList.tsx` | Transaction display (home + history) |
| `components/WalletCards.tsx` | Ví chính + Tiết kiệm bento cards |
| `supabase-schema.sql` | Full DB schema (categories, transactions, wallets, budgets) |

---

## Verification (End-to-End)

1. `npm run dev` starts without errors
2. Unauthenticated visit redirects to `/login`
3. Google login flow completes successfully
4. Can create transaction via text input (chi tiêu or thu nhập)
5. Transaction appears in home list with correct formatting
6. Transaction visible in Supabase with correct user_id + RLS
7. History page shows grouped transactions, search and filters work
8. Edit page can update/delete a transaction
9. Stats page shows monthly balance, income/expense/savings, charts
10. Wallet balances display correctly on home
11. Second user cannot see first user's data
12. PWA manifest loads in DevTools
13. "Add to Home Screen" works on mobile browser
14. Dark theme renders correctly across all screens
