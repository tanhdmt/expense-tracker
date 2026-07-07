"use client";

import Link from "next/link";
import type { TransactionWithCategory } from "@/lib/types";
import { formatVND, formatDateHeader } from "@/lib/utils";

// Map category icons to colored background/text classes
function getCategoryColors(icon: string): { bg: string; text: string } {
  const colorMap: Record<string, { bg: string; text: string }> = {
    restaurant: { bg: "bg-primary-container/20", text: "text-primary" },
    coffee: { bg: "bg-primary-container/20", text: "text-primary" },
    local_cafe: { bg: "bg-primary-container/20", text: "text-primary" },
    lunch: { bg: "bg-primary-container/20", text: "text-primary" },
    fastfood: { bg: "bg-primary-container/20", text: "text-primary" },
    shopping_bag: { bg: "bg-secondary-container/20", text: "text-secondary" },
    shopping_cart: { bg: "bg-secondary-container/20", text: "text-secondary" },
    checkroom: { bg: "bg-secondary-container/20", text: "text-secondary" },
    payments: { bg: "bg-primary/20", text: "text-primary" },
    account_balance: { bg: "bg-primary/20", text: "text-primary" },
    electric_bolt: { bg: "bg-error-container/20", text: "text-error" },
    bolt: { bg: "bg-error-container/20", text: "text-error" },
    directions_car: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    directions_bus: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    two_wheeler: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    commute: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    flight: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    home: { bg: "bg-secondary-container/20", text: "text-secondary" },
    local_hospital: { bg: "bg-error-container/20", text: "text-error" },
    health_and_safety: { bg: "bg-error-container/20", text: "text-error" },
    school: { bg: "bg-primary/20", text: "text-primary" },
    sports_esports: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    movie: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    savings: { bg: "bg-secondary-container/20", text: "text-secondary" },
    trending_up: { bg: "bg-primary/20", text: "text-primary" },
    currency_bitcoin: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    diamond: { bg: "bg-secondary-container/20", text: "text-secondary" },
    apartment: { bg: "bg-primary/20", text: "text-primary" },
    percent: { bg: "bg-secondary-container/20", text: "text-secondary" },
    redeem: { bg: "bg-primary/20", text: "text-primary" },
    real_estate_agent: { bg: "bg-primary/20", text: "text-primary" },
    storefront: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    finance: { bg: "bg-secondary-container/20", text: "text-secondary" },
  };
  return colorMap[icon] || { bg: "bg-surface-container-highest/20", text: "text-on-surface-variant" };
}

function getTime(createdAt: string): string {
  const date = new Date(createdAt);
  return date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const MAX_ITEMS = 10;

export default function TransactionList({
  transactions,
}: {
  transactions: TransactionWithCategory[];
}) {
  if (transactions.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-on-surface-variant">
        Chưa có giao dịch nào
      </p>
    );
  }

  // Take only the first MAX_ITEMS transactions
  const limited = transactions.slice(0, MAX_ITEMS);
  const hasMore = transactions.length > MAX_ITEMS;

  // Group by date
  const groups: Record<string, TransactionWithCategory[]> = {};
  for (const tx of limited) {
    const date = tx.transaction_date;
    if (!groups[date]) groups[date] = [];
    groups[date].push(tx);
  }
  const groupedTransactions = Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));

  return (
    <div className="space-y-8">
      {groupedTransactions.map(([date, txs]) => {
        const netAmount = txs.reduce((sum, tx) => {
          return sum + (tx.type === "income" ? tx.amount : -tx.amount);
        }, 0);

        return (
          <section key={date}>
            {/* Date header */}
            <div className="flex justify-between items-end mb-4 px-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-on-surface-variant">
                {formatDateHeader(date)}
              </span>
              <span
                className={`text-xs font-semibold ${
                  netAmount >= 0 ? "text-primary" : "text-white"
                }`}
              >
                {netAmount >= 0 ? "+" : ""}
                {formatVND(netAmount)}
              </span>
            </div>

            {/* Transaction card */}
            <div className="bg-surface-container-low rounded-xl overflow-hidden shadow-sm border border-white/5">
              {txs.map((tx, idx) => {
                const icon = tx.categories?.icon ?? "receipt_long";
                const colors = getCategoryColors(icon);
                return (
                  <Link
                    key={tx.id}
                    href={`/history/${tx.id}/edit`}
                    className={`flex items-center gap-4 p-4 hover:bg-surface-bright active:scale-[0.99] transition-all cursor-pointer ${
                      idx > 0 ? "border-t border-white/5" : ""
                    }`}
                  >
                    {/* Category icon */}
                    <div className={`w-10 h-10 rounded-full ${colors.bg} flex items-center justify-center`}>
                      <span className={`material-symbols-outlined ${colors.text}`}>
                        {icon}
                      </span>
                    </div>

                    {/* Text info */}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {tx.note || tx.categories?.name_vi || "Giao dịch"}
                      </div>
                      <div className="text-[11px] text-on-surface-variant">
                        {tx.merchant ? `${tx.merchant} • ` : ""}
                        {getTime(tx.created_at)}
                      </div>
                    </div>

                    {/* Amount + payment method */}
                    <div className="text-right shrink-0">
                      <div
                        className={`text-sm font-bold ${
                          tx.type === "expense"
                            ? "text-error"
                            : "text-primary"
                        }`}
                      >
                        {tx.type === "expense" ? "-" : "+"}
                        {formatVND(tx.amount)}
                      </div>
                      {tx.payment_method && (
                        <div className="text-[10px] text-on-surface-variant">
                          {tx.payment_method}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* View more button */}
      {hasMore && (
        <Link
          href="/history"
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-surface-container-low border border-white/5 text-on-surface-variant text-sm font-medium hover:bg-surface-bright transition-all active:scale-[0.98]"
        >
          Xem tất cả giao dịch
          <span className="material-symbols-outlined text-base">arrow_forward</span>
        </Link>
      )}
    </div>
  );
}
