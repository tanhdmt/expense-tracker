# "Chi Tiêu" — Voice Expense Tracker PWA (V2)

Generate a polished, modern mobile UI for a Vietnamese voice-powered personal finance app called "Chi Tiêu." Make it feel like a real product — something you'd see featured on Product Hunt or the App Store, not a student project.

Use React with Tailwind CSS. All UI text is in **Vietnamese with proper diacritics (dấu)**. Design for mobile only (375–430px). You have full creative freedom on visual style, color, layout, and motion.

**Important:** Do not use native OS emoji for category icons. Use a consistent icon set (Lucide, Phosphor, Heroicons, or similar) so the UI looks designed, not generated.

**Design System (must follow):**
- Dark theme: surface #0e0e0e, containers #131313 → #262626
- Font: Be Vietnam Pro (all weights)
- Icons: Material Symbols Outlined
- Glass panels: backdrop-blur-md + semi-transparent backgrounds
- Primary gradient: indigo #a3a6ff → #6063ee (actions, income)
- Expense color: #ff6e84 (red)
- Income color: #a3a6ff (indigo)
- Savings/secondary: #c180ff (purple)
- Rounded corners: xl (0.75rem), full for circles
- Glow shadow: 0 0 32px rgba(163,166,255,0.15)

---

## What the app does

Users tap a mic button, speak in Vietnamese (e.g., "ăn phở 45 ngàn"), and the app parses it into a transaction using AI. They confirm or edit, then save. Beyond voice expense logging, the app provides **budget tracking per category, bill reminders, debt/installment management, savings goals, AI-powered financial insights, and data export**.

---

## Navigation

Bottom tab bar with 4 tabs:
- **Trang chủ** (Home) — voice input + today's transactions + upcoming bills
- **Lịch sử** (History) — full transaction list with filters
- **Thống kê** (Stats) — analytics, budgets, trends, AI insights, goals
- **Quản lý** (Manage) — debts, bill reminders, export, categories

Top bar: app name + notification bell (with unread count badge) + user avatar

---

## The Core Flow — Voice Input (this is the hero of the app)

This flow lives on the Home tab and is the most important thing to get right. Design it as a seamless, delightful sequence:

### State 1: Idle
- A large, visually prominent mic button — this should be the first thing the eye goes to. Give it presence (size, color, position, subtle ambient animation — whatever makes it feel alive and tappable).
- Below or near the mic: a secondary text input for typing manually ("Nhập chi tiêu...") as a fallback.
- Below the input area: wallet cards showing computed balances, then today's transactions as a short list.
- Below transactions: "Hoá đơn sắp tới" (Upcoming Bills) section showing next 3 due bills.

### State 2: Listening
- The mic button transforms — animated visual feedback that the app is actively listening (waveform, ripple, glow, morphing shape — be creative).
- A real-time transcript appears as the user speaks, showing the recognized Vietnamese text live (e.g., "ăn phở 45k trưa nay..."). This should feel responsive and dynamic.
- The background may dim slightly to focus attention on the input.

### State 3: Processing
- Brief transition state after speech ends. The transcript is complete and the app is parsing it. A subtle loading indicator is enough.

### State 4: Confirmation
- A bottom sheet slides up showing the AI-parsed transaction:
  - Category (icon + name, e.g., "Đồ ăn & Thức uống")
  - Amount — large and prominent (e.g., "45.000₫")
  - Note (e.g., "ăn phở")
  - Date (e.g., "Hôm nay")
  - Wallet (e.g., "Ví chính")
  - Merchant if detected (e.g., "Phúc Long")
  - Goal link if detected (e.g., "→ Mục tiêu: Mua iPhone")
- Two action buttons: "Sửa" (Edit — secondary) and "Lưu" (Save — primary)
- On save: a satisfying success micro-interaction, then the sheet dismisses and the transaction appears in today's list.

---

## Screens

### Login
- App name "Chi Tiêu" with a short Vietnamese tagline about voice expense tracking
- Single "Đăng nhập bằng Google" button with Google logo
- Minimal and inviting

### Home Tab (Trang chủ)
- Header: app name + notification bell (red badge with unread count) + user avatar
- The voice input flow described above (idle state by default)
- Wallet cards: 2-column grid showing each wallet name, icon, and **computed balance** (auto-calculated from transactions)
- Below wallet cards: today's transaction list (compact, scrollable)
- Below transactions: **"Hoá đơn sắp tới"** section — compact cards showing next 3 upcoming bills with name, due date, and last amount. States: upcoming (default), overdue (red accent), paid this cycle (green checkmark)
- Empty state when no transactions today: a short encouraging message

### History Tab (Lịch sử)
- Full transaction history grouped by day, newest first
- Each day header: date + daily net total
- Each row: category icon, note, merchant (if any), amount, wallet name (subtle label)
- Expenses in red (#ff6e84), income in green/indigo (#a3a6ff)
- Debt repayments and goal-linked savings have subtle badge indicators
- Tapping a row opens it for editing
- Search or filter capability (by date range, category, wallet, or keyword)

### Stats Tab (Thống kê) — Significantly Enhanced
- **Month selector** at top (swipe or dropdown to change months)
- **Balance overview card**: total across all wallets (computed)
- **3-column summary**: Thu nhập (Income) | Chi tiêu (Expense) | Tiết kiệm (Savings/Deficit)
- **So sánh tháng trước** (vs. Last Month) — comparison card showing income/expense/net change with up/down arrows and percentage
- **Xu hướng chi tiêu** (Spending Trends) — line chart showing monthly total spending over past 6 months
- **Chi tiêu theo danh mục** (Category Spending Over Time) — stacked bar chart showing category breakdown per month (4 months)
- **Ngân sách** (Budget) section:
  - Overall monthly budget donut (existing)
  - **Per-category budget bars**: each category with progress bar, spent/limit label. States: normal (indigo fill), warning at 80% (amber), exceeded (red #ff6e84 with "Vượt ngân sách!" label)
  - "Đặt ngân sách" (Set Budget) button per category
- **Mục tiêu tiết kiệm** (Savings Goals) section:
  - Goal cards: name, progress bar (purple #c180ff), current/target amount, deadline countdown ("Còn 45 ngày")
  - Completed goals: green checkmark, celebration state
  - "Tạo mục tiêu" (Create Goal) button
- **Phân tích từ AI** (AI Insights) card:
  - Vietnamese paragraph with 3-5 actionable insights generated by AI
  - Subtle sparkle/AI icon
  - "Cập nhật lần cuối: 28/03/2026" timestamp
  - Refresh button to regenerate

### Manage Tab (Quản lý) — New Tab
This tab consolidates financial management features.

#### Nhắc nhở hoá đơn (Bill Reminders)
- List of all bill reminders, grouped by: "Sắp tới" (Upcoming), "Quá hạn" (Overdue), "Đã thanh toán" (Paid this cycle)
- Each bill card: category icon, bill name, due date, frequency label (hàng tháng/tuần/năm), last paid amount
- Overdue bills: red accent border, "Quá hạn X ngày" label
- Paid bills: green checkmark overlay, dimmed
- Tap bill → **Payment confirmation sheet**: pre-filled name + category, amount input field (variable), wallet selector, "Thanh toán" (Pay) button
- "Tạo nhắc nhở" (Create Reminder) FAB → bottom sheet form:
  - Tên hoá đơn (Bill name)
  - Danh mục (Category picker)
  - Tần suất (Frequency): Hàng tuần / Hàng tháng / Hàng năm
  - Ngày đến hạn (Due day number)
  - Ví thanh toán (Wallet selector)
  - Lưu (Save) button

#### Nợ & Trả góp (Debts & Installments)
- Two-tab layout within the section: **"Cho vay"** (Money I Lent) | **"Đi vay"** (Money I Borrowed)
- Each debt card:
  - Contact name (large)
  - Total amount + remaining balance
  - Progress bar (filled = amount repaid)
  - For installments: "6/12 kỳ" progress label, next payment date
  - Due date with countdown or "Quá hạn" label
  - Status badge: "Đang trả" (Active) / "Đã thanh toán" (Settled)
- Tap debt → **Debt detail view**:
  - Header: contact name, type badge (Cho vay/Đi vay), total amount
  - Progress ring or bar with remaining amount
  - Installment schedule (if applicable): list of payment periods with paid/unpaid checkmarks
  - **Lịch sử thanh toán** (Repayment History): timeline of partial payments with dates and amounts
  - "Ghi nhận thanh toán" (Log Repayment) button → amount input sheet → creates transaction
- Auto-settle: when remaining = 0, show celebration animation, card moves to "Đã thanh toán" section
- "Thêm khoản nợ" (Add Debt) FAB → bottom sheet form:
  - Tên người (Contact name)
  - Loại (Type): Cho vay / Đi vay
  - Số tiền (Total amount)
  - Ngày đến hạn (Due date, optional)
  - Trả góp? (Installment toggle)
  - If installment: Số kỳ (Number of payments), calculated monthly payment shown
  - Ghi chú (Note, optional)
  - Lưu (Save) button

#### Xuất dữ liệu (Export Data)
- Simple section with:
  - Date range picker: "Từ ngày" (From) — "Đến ngày" (To)
  - "Xuất CSV" button (primary gradient)
  - Brief description: "Tải xuống tất cả giao dịch trong khoảng thời gian đã chọn"

#### Danh mục tuỳ chỉnh (Custom Categories)
- Grid showing all categories (9 defaults + user custom)
- Default categories: non-editable, subtle lock icon
- Custom categories: editable, delete option
- "Thêm danh mục" (Add Category) button → bottom sheet:
  - Tên danh mục (Category name in Vietnamese)
  - Loại (Type): Chi tiêu / Thu nhập / Cả hai
  - Biểu tượng (Icon picker): grid of ~50 curated Material Symbols
  - Màu sắc (Color picker): preset palette of 12-16 colors
  - Lưu (Save) button

### Edit Transaction (bottom sheet or modal) — Enhanced
- Type toggle: "Chi tiêu" (expense) / "Thu nhập" (income)
- Fields: amount, category selector (defaults + custom), note, merchant (optional), date, time
- **Ví** (Wallet selector) — dropdown if multiple wallets
- **Mục tiêu** (Goal link, optional) — dropdown of active goals, shown only for income/savings transactions
- Save button
- Delete option (destructive style, only for existing transactions)

### Notifications (sheet from bell icon)
- Slide-down sheet or full-page from TopBar bell tap
- List of notifications sorted newest first
- Each notification: icon (type-specific), title, message, timestamp, read/unread indicator
- Notification types with distinct icons:
  - Ngân sách cảnh báo (Budget warning) — amber warning icon
  - Ngân sách vượt mức (Budget exceeded) — red alert icon
  - Hoá đơn đến hạn (Bill due) — calendar icon
  - Hoá đơn quá hạn (Bill overdue) — red calendar icon
  - Nợ đến hạn (Debt due) — clock icon
  - Mục tiêu đạt mốc (Goal milestone) — star icon
  - Mục tiêu hoàn thành (Goal completed) — trophy icon
- "Đánh dấu đã đọc tất cả" (Mark all as read) action at top
- Swipe to dismiss individual notifications
- Empty state: "Không có thông báo mới"

---

## Categories

Use a consistent icon from your chosen icon set for each — no emoji.

**Default categories (permanent, shared):**

| Category Name (Vietnamese) | English Reference  | Type    |
|---------------------------|--------------------|---------|
| Đồ ăn & Thức uống        | Food & Drink       | expense |
| Di chuyển                 | Transport          | expense |
| Mua sắm                  | Shopping           | expense |
| Hoá đơn & Tiện ích       | Bills & Utilities  | expense |
| Giải trí                  | Entertainment      | expense |
| Sức khoẻ                 | Health             | expense |
| Giáo dục                 | Education          | expense |
| Tiền lương               | Salary             | income  |
| Khác                     | Other              | both    |

**Custom categories:** Users can add up to 20 custom categories with their own icon, color, and type. These appear after defaults in all pickers.

---

## Sample Data

Currency format: Vietnamese style with dot separators (e.g., "45.000₫", "1.500.000₫").

### Transactions

**Hôm nay, 28/03/2026 — -275.000₫**
- Đồ ăn — ăn phở — Ví chính — -45.000₫
- Di chuyển — đi Grab — Ví chính — -30.000₫
- Mua sắm — mua quần áo (Uniqlo) — Ví chính — -170.000₫
- Đồ ăn — trà sữa (Phúc Long) — Ví chính — -30.000₫

**Hôm qua, 27/03/2026 — -530.000₫**
- Hoá đơn — tiền điện — Ví chính — -500.000₫
- Đồ ăn — cà phê — Ví chính — -30.000₫

**26/03/2026 — +19.800.000₫**
- Tiền lương — lương tháng 3 — Ví chính — +20.000.000₫
- Di chuyển — đổ xăng — Ví chính — -200.000₫

### Wallets
- **Ví chính** — 15.250.000₫ (computed from transactions)
- **Tiết kiệm** — 8.500.000₫

### Upcoming Bills
- Tiền điện — đến hạn 05/04/2026 — lần trước: 500.000₫ — hàng tháng
- Internet — đến hạn 10/04/2026 — lần trước: 220.000₫ — hàng tháng
- Tiền nước — đến hạn 15/04/2026 — lần trước: 85.000₫ — hàng tháng

### Debts
- **Cho vay:** Minh — 2.000.000₫ — còn lại: 1.000.000₫ — hạn: 15/04/2026
- **Đi vay (trả góp):** Trả góp iPhone — 30.000.000₫ — 6/12 kỳ — kỳ tiếp: 01/04/2026 — 2.500.000₫/kỳ

### Savings Goals
- Mua iPhone 16 Pro — mục tiêu: 25.000.000₫ — hiện tại: 18.500.000₫ (74%) — hạn: 30/06/2026
- Du lịch Đà Lạt — mục tiêu: 5.000.000₫ — hiện tại: 1.200.000₫ (24%) — không có hạn

### Category Budgets (tháng 3/2026)
- Đồ ăn & Thức uống: 3.000.000₫ — đã chi: 2.650.000₫ (88%) — CẢNH BÁO
- Di chuyển: 1.000.000₫ — đã chi: 750.000₫ (75%)
- Mua sắm: 2.000.000₫ — đã chi: 2.350.000₫ (118%) — VƯỢT MỨC
- Giải trí: 500.000₫ — đã chi: 200.000₫ (40%)

### AI Insights (sample)
"Tháng 3 bạn đã chi 8.5 triệu, tăng 15% so với tháng 2. Danh mục Mua sắm vượt ngân sách 350K — chủ yếu do 2 lần mua sắm tại Uniqlo. Đồ ăn đang gần mức giới hạn (88%). Tin vui: bạn đã tiết kiệm được 2 triệu cho mục tiêu 'Mua iPhone', chỉ còn 6.5 triệu nữa là đạt!"

### Notifications
- 🔴 Ngân sách Mua sắm đã vượt mức 118% — Hôm nay
- 🟡 Ngân sách Đồ ăn đạt 88% — Hôm nay
- 📅 Tiền điện đến hạn sau 8 ngày — Hôm qua
- ⭐ Mục tiêu "Mua iPhone" đạt 74%! — 25/03/2026

### UI Generation Requirements
**IMPORTANT:** Stitch must generate all screens and UI components for all use cases including, but not limited to:
- All main screens (Dashboard, Transactions, Wallets, Bills, Debts, Savings, Budgets, Insights)
- All interactive components (buttons, input fields, date pickers, currency selectors)
- All modal popups (add transaction, edit category, confirm delete, etc.)
- All dropdown menus (filter by category, wallet selection, transaction type)
- All status dialogs (warning alerts, success confirmations, error messages)
- All loading and empty states
- All responsive layouts for different screen sizes
- All user interaction flows and transitions

