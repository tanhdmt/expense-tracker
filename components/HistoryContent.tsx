"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { TransactionWithCategory, Category } from "@/lib/types";
import { formatVND, formatDateHeader } from "@/lib/utils";

interface HistoryContentProps {
  initialTransactions: TransactionWithCategory[];
  categories: Category[];
}

// Map category icons to colored background/text classes matching Stitch design
function getCategoryColors(icon: string): { bg: string; text: string } {
  const colorMap: Record<string, { bg: string; text: string }> = {
    restaurant: { bg: "bg-primary-container/20", text: "text-primary" },
    coffee: { bg: "bg-primary-container/20", text: "text-primary" },
    shopping_bag: { bg: "bg-secondary-container/20", text: "text-secondary" },
    shopping_cart: { bg: "bg-secondary-container/20", text: "text-secondary" },
    payments: { bg: "bg-primary/20", text: "text-primary" },
    account_balance: { bg: "bg-primary/20", text: "text-primary" },
    electric_bolt: { bg: "bg-error-container/20", text: "text-error" },
    bolt: { bg: "bg-error-container/20", text: "text-error" },
    directions_car: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    two_wheeler: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    flight: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
    home: { bg: "bg-secondary-container/20", text: "text-secondary" },
    local_hospital: { bg: "bg-error-container/20", text: "text-error" },
    school: { bg: "bg-primary/20", text: "text-primary" },
    sports_esports: { bg: "bg-tertiary-container/20", text: "text-tertiary" },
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

// Map payment method values to Vietnamese labels
function getPaymentMethodLabel(method: string): string {
  const map: Record<string, string> = {
    cash: "Tiền mặt",
    "Tiền mặt": "Tiền mặt",
    bank_transfer: "Chuyển khoản",
    "Chuyển khoản": "Chuyển khoản",
    credit_card: "Thẻ tín dụng",
    "Thẻ tín dụng": "Thẻ tín dụng",
    debit_card: "Thẻ ghi nợ",
    visa: "Thẻ Visa",
    "Thẻ Visa": "Thẻ Visa",
    momo: "MoMo",
    zalopay: "ZaloPay",
    grabpay: "GrabPay",
    auto: "Tự động",
    "Tự động": "Tự động",
  };
  return map[method] || method;
}

function getTime(createdAt: string): string {
  const date = new Date(createdAt);
  return date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryContent({
  initialTransactions,
  categories,
}: HistoryContentProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );

  const filteredTransactions = useMemo(() => {
    let result = initialTransactions;

    if (selectedCategoryId) {
      result = result.filter((tx) => tx.category_id === selectedCategoryId);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (tx) =>
          (tx.note && tx.note.toLowerCase().includes(q)) ||
          (tx.merchant && tx.merchant.toLowerCase().includes(q))
      );
    }

    return result;
  }, [initialTransactions, selectedCategoryId, searchQuery]);

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, TransactionWithCategory[]> = {};
    for (const tx of filteredTransactions) {
      const date = tx.transaction_date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(tx);
    }
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filteredTransactions]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="pt-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-on-surface">
          Lịch sử chi tiêu
        </h1>
      </div>

      {/* Search bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative group">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">
            search
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm giao dịch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-lowest border-none rounded-xl py-3 pl-11 pr-4 text-sm focus:ring-1 focus:ring-primary/30 placeholder:text-on-surface-variant/50 transition-all"
          />
        </div>
      </div>

      {/* Category filter chips */}
      <div className="flex overflow-x-auto gap-2 pb-2 no-scrollbar -mx-4 px-4">
        <button
          onClick={() => setSelectedCategoryId(null)}
          className={`shrink-0 rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap border transition-all ${
            selectedCategoryId === null
              ? "bg-primary-container/20 text-primary border-primary/20"
              : "bg-surface-container-highest text-on-surface-variant border-white/5 hover:border-white/20"
          }`}
        >
          Tất cả
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() =>
              setSelectedCategoryId(
                selectedCategoryId === cat.id ? null : cat.id
              )
            }
            className={`shrink-0 rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap border transition-all ${
              selectedCategoryId === cat.id
                ? "bg-primary-container/20 text-primary border-primary/20"
                : "bg-surface-container-highest text-on-surface-variant border-white/5 hover:border-white/20"
            }`}
          >
            {cat.name_vi}
          </button>
        ))}
      </div>

      {/* Transaction groups */}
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
                      <div className="text-right">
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
                            {getPaymentMethodLabel(tx.payment_method)}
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

        {groupedTransactions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-on-surface-variant">
            <span className="material-symbols-outlined text-[48px] mb-3 opacity-30">
              receipt_long
            </span>
            <p className="text-sm font-medium">Không có giao dịch nào</p>
          </div>
        )}
      </div>

      {/* FAB */}
      <Link
        href="/"
        className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-lg"
        style={{
          background: "linear-gradient(135deg, #a3a6ff, #6063ee)",
        }}
      >
        <span className="material-symbols-outlined text-white text-[24px]">
          add
        </span>
      </Link>
    </div>
  );
}
