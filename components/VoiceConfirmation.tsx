"use client";

import type { ParsedTransaction, Category } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface VoiceConfirmationProps {
  transactions: ParsedTransaction[];
  categories: Category[];
  transcript: string;
  onEdit: () => void;
  onSave: () => void;
  onClose: () => void;
  onRetry: () => void;
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString("vi-VN") + "₫";
}

function formatWhen(date: string, time: string | null): string {
  return time ? `${formatDate(date)} · ${time}` : formatDate(date);
}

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
      {/* Background decorative blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[128px] pointer-events-none" />

      {/* Confirmation Card */}
      <div className="mx-4 w-full max-w-md bg-surface-container rounded-[32px] overflow-hidden relative border border-white/5 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="p-6 pt-8 flex flex-col items-center flex-shrink-0">
          {/* Top actions: Cancel & Retry */}
          <div className="w-full flex justify-between items-center mb-4">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 text-on-surface-variant text-xs hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-sm">close</span>
              Huỷ
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="flex items-center gap-1 text-on-surface-variant text-xs hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-sm">refresh</span>
              Thử lại
            </button>
          </div>

          {/* Status Icon */}
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <span
              className="material-symbols-outlined text-primary text-2xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              check_circle
            </span>
          </div>

          {/* Title */}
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
              <div
                key={i}
                className="w-full bg-surface-container-low p-4 rounded-2xl border border-white/[0.03]"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl font-bold text-white">
                    {formatCurrency(tx.amount)}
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
                <p className="text-on-surface-variant text-xs italic">
                  {tx.note}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-highest px-2 py-1 text-[10px] text-on-surface-variant">
                    <span className="material-symbols-outlined text-[12px]">
                      calendar_today
                    </span>
                    {formatWhen(tx.transaction_date, tx.transaction_time)}
                  </span>
                  {tx.payment_method && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-highest px-2 py-1 text-[10px] text-on-surface-variant">
                      <span className="material-symbols-outlined text-[12px]">
                        payments
                      </span>
                      {tx.payment_method}
                    </span>
                  )}
                  {tx.merchant && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-surface-container-highest px-2 py-1 text-[10px] text-on-surface-variant">
                      <span className="material-symbols-outlined text-[12px]">
                        storefront
                      </span>
                      {tx.merchant}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="p-6 pt-4 flex gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onEdit}
            className="flex-1 py-3 px-6 rounded-xl bg-surface-container-highest text-on-surface font-bold text-sm hover:bg-white/10 border border-white/10 active:scale-95 transition-all duration-200"
          >
            Sửa
          </button>
          <button
            type="button"
            onClick={onSave}
            className="flex-[2] py-3 px-6 rounded-xl text-on-primary font-bold text-sm shadow-[0_8px_24px_rgba(99,102,241,0.3)] active:scale-95 transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #a3a6ff, #6063ee)",
            }}
          >
            {transactions.length > 1
              ? `Lưu tất cả (${transactions.length})`
              : "Lưu"}
          </button>
        </div>
      </div>
    </div>
  );
}
