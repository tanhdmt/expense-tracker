"use client";

import type {
  TransactionWithCategory,
  Category,
  Budget,
  Wallet,
} from "@/lib/types";
import { formatVND } from "@/lib/utils";

interface StatsContentProps {
  transactions: TransactionWithCategory[];
  wallets: Wallet[];
  budget: Budget | null;
  categories: Category[];
}

export default function StatsContent({
  transactions,
  wallets,
  budget,
  categories,
}: StatsContentProps) {
  const currentMonth = new Date().getMonth() + 1;

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;
  const isPositive = netBalance >= 0;

  const totalBalance =
    wallets.length > 0
      ? wallets.reduce((sum, w) => sum + w.balance, 0)
      : netBalance;

  // Natural language financial summary
  const financialSummary = (() => {
    if (totalIncome === 0 && totalExpense === 0) {
      return { text: "Chưa có giao dịch nào trong tháng", icon: "info" };
    }
    if (totalIncome === 0 && totalExpense > 0) {
      return { text: `Đã chi ${formatVND(totalExpense)} mà chưa có thu nhập`, icon: "warning" };
    }
    if (netBalance < 0) {
      return { text: `Đang chi vượt thu nhập ${formatVND(Math.abs(netBalance))}`, icon: "trending_down" };
    }
    if (netBalance === 0) {
      return { text: "Thu chi cân bằng", icon: "balance" };
    }
    return { text: `Còn dư ${formatVND(netBalance)} trong tháng`, icon: "trending_up" };
  })();

  // Weekly spending breakdown
  const weeklySpending = getWeeklySpending(transactions);
  const maxWeekSpend = Math.max(...weeklySpending.map((w) => w.amount), 1);

  // Budget calculations
  const budgetUsed = budget ? totalExpense : 0;
  const budgetTotal = budget ? budget.amount : 0;
  const budgetPercent =
    budgetTotal > 0 ? Math.min(Math.round((budgetUsed / budgetTotal) * 100), 100) : 0;
  const budgetRemaining = budgetTotal > 0 ? Math.max(budgetTotal - budgetUsed, 0) : 0;

  // Top categories by expense
  const categorySpending = getCategoryBreakdown(transactions, categories, "expense");
  // Top categories by income
  const categoryIncome = getCategoryBreakdown(transactions, categories, "income");

  return (
    <div className="flex flex-col gap-5">
      {/* Stats Header */}
      <div>
        <p className="text-[10px] uppercase tracking-widest font-bold text-primary">
          BÁO CÁO TÀI CHÍNH
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-on-surface">
          Thống kê tháng {currentMonth}
        </h1>
        <div className="h-0.5 w-8 bg-gradient-to-r from-primary to-primary-dim mt-2" />
      </div>

      {/* Balance Overview */}
      <div className="bg-surface-container rounded-xl border border-white/5 p-5">
        <p className="text-on-surface-variant text-sm">Tổng số dư</p>
        <p className={`text-3xl font-bold mt-1 ${totalBalance >= 0 ? "text-primary" : "text-error"}`}>
          {totalBalance < 0 ? "-" : ""}{formatVND(Math.abs(totalBalance))}
        </p>
        <div className="flex items-center gap-1.5 mt-2">
          <span className={`material-symbols-outlined text-sm ${isPositive ? "text-primary" : "text-error"}`}>
            {financialSummary.icon}
          </span>
          <span className={`text-sm ${isPositive ? "text-primary" : "text-error"}`}>
            {financialSummary.text}
          </span>
        </div>
      </div>

      {/* Income / Expense / Savings */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface-container-low rounded-xl p-3 hover:bg-surface-bright transition-all duration-300 border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <div className="w-6 h-6 rounded bg-indigo-500/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[14px]">south_west</span>
            </div>
            <span className="text-[9px] text-on-surface-variant font-bold uppercase tracking-wider">Thu</span>
          </div>
          <div className="text-sm font-bold tracking-tight text-white">
            {formatCompactAmountForCard(totalIncome)} <span className="text-[9px] text-on-surface-variant">₫</span>
          </div>
        </div>

        <div className="bg-surface-container-low rounded-xl p-3 hover:bg-surface-bright transition-all duration-300 border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <div className="w-6 h-6 rounded bg-error/10 flex items-center justify-center text-error">
              <span className="material-symbols-outlined text-[14px]">north_east</span>
            </div>
            <span className="text-[9px] text-on-surface-variant font-bold uppercase tracking-wider">Chi</span>
          </div>
          <div className="text-sm font-bold tracking-tight text-white">
            {formatCompactAmountForCard(totalExpense)} <span className="text-[9px] text-on-surface-variant">₫</span>
          </div>
        </div>

        <div className="bg-surface-container-low rounded-xl p-3 hover:bg-surface-bright transition-all duration-300 border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <div className={`w-6 h-6 rounded ${isPositive ? "bg-secondary/10" : "bg-error/10"} flex items-center justify-center ${isPositive ? "text-secondary" : "text-error"}`}>
              <span className="material-symbols-outlined text-[14px]">{isPositive ? "savings" : "warning"}</span>
            </div>
            <span className="text-[9px] text-on-surface-variant font-bold uppercase tracking-wider">{isPositive ? "Dư" : "Thâm hụt"}</span>
          </div>
          <div className={`text-sm font-bold tracking-tight ${isPositive ? "text-white" : "text-error"}`}>
            {formatCompactAmountForCard(Math.abs(netBalance))} <span className="text-[9px] text-on-surface-variant">₫</span>
          </div>
        </div>
      </div>

      {/* Spending Chart - Weekly Bars */}
      <div className="bg-surface-container rounded-xl border border-white/5 p-5">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="font-bold text-on-surface">Phân bổ chi tiêu</h2>
          <span className="text-on-surface-variant text-xs">Dữ liệu theo tuần</span>
        </div>
        <div className="flex items-end justify-around gap-4" style={{ height: 140 }}>
          {weeklySpending.map((week) => {
            const heightPx =
              maxWeekSpend > 0
                ? Math.max((week.amount / maxWeekSpend) * 120, 4)
                : 4;
            return (
              <div key={week.label} className="flex flex-col items-center gap-2 flex-1">
                <div
                  className="w-full max-w-[48px] rounded-t-lg bg-gradient-to-t from-primary to-primary-dim"
                  style={{ height: heightPx }}
                />
                <span className="text-xs text-on-surface-variant">{week.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Budget Donut */}
      <div className="bg-surface-container rounded-xl border border-white/5 p-5">
        {budget ? (
          <div className="flex items-center gap-6">
            <div className="relative flex-shrink-0">
              <svg width="120" height="120" viewBox="0 0 120 120">
                {/* Background circle */}
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="var(--color-outline-variant)"
                  strokeWidth="10"
                />
                {/* Used portion */}
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="url(#budgetGradient)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(budgetPercent / 100) * 314.16} 314.16`}
                  transform="rotate(-90 60 60)"
                />
                <defs>
                  <linearGradient id="budgetGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" />
                    <stop offset="100%" stopColor="var(--color-primary-dim)" />
                  </linearGradient>
                </defs>
                {/* Center text */}
                <text
                  x="60"
                  y="56"
                  textAnchor="middle"
                  className="text-2xl font-bold"
                  fill="white"
                  fontSize="24"
                  fontWeight="bold"
                >
                  {budgetPercent}%
                </text>
                <text
                  x="60"
                  y="74"
                  textAnchor="middle"
                  fill="var(--color-on-surface-variant)"
                  fontSize="10"
                >
                  đã dùng
                </text>
              </svg>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-on-surface-variant text-sm">Ngân sách</p>
              <p className="text-xl font-bold text-on-surface">
                {formatVND(budgetTotal)}
              </p>
              <p className="text-primary text-sm mt-1">
                Còn {formatVND(budgetRemaining)}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 gap-2">
            <span className="material-symbols-outlined text-on-surface-variant text-4xl">
              account_balance_wallet
            </span>
            <p className="text-on-surface-variant text-sm">Chưa đặt ngân sách</p>
            <p className="text-on-surface-variant/60 text-xs text-center px-4">
              Đặt ngân sách hàng tháng để theo dõi chi tiêu. Tính năng này sẽ có trong phiên bản tiếp theo.
            </p>
          </div>
        )}
      </div>

      {/* Top Expense Categories */}
      <section>
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="text-white font-bold text-sm tracking-tight">Chi tiêu hàng đầu</h3>
          <span className="text-[9px] text-error uppercase tracking-widest font-bold">Chi</span>
        </div>
        {categorySpending.length > 0 ? (
          <div className="space-y-2">
            {categorySpending.map((cat, index) => {
              const colorSchemes = [
                { bg: "bg-orange-500/10", text: "text-orange-400", bar: "bg-orange-400" },
                { bg: "bg-indigo-500/10", text: "text-primary", bar: "bg-primary" },
                { bg: "bg-emerald-500/10", text: "text-emerald-400", bar: "bg-emerald-400" },
                { bg: "bg-secondary/10", text: "text-secondary", bar: "bg-secondary" },
                { bg: "bg-error/10", text: "text-error", bar: "bg-error" },
              ];
              const colors = colorSchemes[index % colorSchemes.length];
              return (
                <div key={cat.categoryId} className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl hover:bg-surface-container-highest transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg ${colors.bg} flex items-center justify-center ${colors.text}`}>
                      <span className="material-symbols-outlined text-[18px]">
                        {cat.icon}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-semibold text-xs">{cat.name}</p>
                      <p className="text-on-surface-variant text-[10px] font-medium">{cat.count} giao dịch</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold text-xs">{formatCompactAmount(cat.total)}k</p>
                    <div className="w-16 h-1 bg-white/5 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className={`h-full ${colors.bar} rounded-full`}
                        style={{
                          width: `${(cat.total / categorySpending[0].total) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-on-surface-variant text-sm text-center py-4">
            Chưa có giao dịch chi tiêu
          </p>
        )}
      </section>

      {/* Top Income Categories */}
      {categoryIncome.length > 0 && (
        <section>
          <div className="flex justify-between items-center mb-4 px-1">
            <h3 className="text-white font-bold text-sm tracking-tight">Nguồn thu nhập</h3>
            <span className="text-[9px] text-primary uppercase tracking-widest font-bold">Thu</span>
          </div>
          <div className="space-y-2">
            {categoryIncome.map((cat, index) => {
              const incomeColors = [
                { bg: "bg-primary/10", text: "text-primary", bar: "bg-primary" },
                { bg: "bg-emerald-500/10", text: "text-emerald-400", bar: "bg-emerald-400" },
                { bg: "bg-secondary/10", text: "text-secondary", bar: "bg-secondary" },
                { bg: "bg-indigo-500/10", text: "text-indigo-400", bar: "bg-indigo-400" },
                { bg: "bg-teal-500/10", text: "text-teal-400", bar: "bg-teal-400" },
              ];
              const colors = incomeColors[index % incomeColors.length];
              return (
                <div key={cat.categoryId} className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl hover:bg-surface-container-highest transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg ${colors.bg} flex items-center justify-center ${colors.text}`}>
                      <span className="material-symbols-outlined text-[18px]">
                        {cat.icon}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-semibold text-xs">{cat.name}</p>
                      <p className="text-on-surface-variant text-[10px] font-medium">{cat.count} giao dịch</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-primary font-bold text-xs">+{formatCompactAmount(cat.total)}k</p>
                    <div className="w-16 h-1 bg-white/5 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className={`h-full ${colors.bar} rounded-full`}
                        style={{
                          width: `${(cat.total / categoryIncome[0].total) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

// ---------- Helpers ----------

function formatCompactAmount(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${(amount / 1_000).toFixed(0)}`;
  }
  return formatVND(amount);
}

function formatCompactAmountForCard(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${(amount / 1_000).toFixed(0)}K`;
  }
  return formatVND(amount);
}

interface WeekData {
  label: string;
  amount: number;
}

function getWeeklySpending(transactions: TransactionWithCategory[]): WeekData[] {
  const weeks: WeekData[] = [
    { label: "T1", amount: 0 },
    { label: "T2", amount: 0 },
    { label: "T3", amount: 0 },
    { label: "T4", amount: 0 },
  ];

  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const day = new Date(t.transaction_date + "T00:00:00").getDate();
      let weekIndex: number;
      if (day <= 7) weekIndex = 0;
      else if (day <= 14) weekIndex = 1;
      else if (day <= 21) weekIndex = 2;
      else weekIndex = 3;
      weeks[weekIndex].amount += t.amount;
    });

  return weeks;
}

interface CategorySpend {
  categoryId: string;
  name: string;
  icon: string;
  total: number;
  count: number;
}

function getCategoryBreakdown(
  transactions: TransactionWithCategory[],
  categories: Category[],
  type: "expense" | "income"
): CategorySpend[] {
  const map = new Map<string, CategorySpend>();

  transactions
    .filter((t) => t.type === type)
    .forEach((t) => {
      const catId = t.category_id ?? "uncategorized";
      const existing = map.get(catId);
      if (existing) {
        existing.total += t.amount;
        existing.count += 1;
      } else {
        const cat = t.categories;
        map.set(catId, {
          categoryId: catId,
          name: cat?.name_vi ?? "Khác",
          icon: cat?.icon ?? "category",
          total: t.amount,
          count: 1,
        });
      }
    });

  return Array.from(map.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);
}
