"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { buildCreatedAt } from "@/lib/utils";
import type { TransactionWithCategory, Category } from "@/lib/types";

interface EditTransactionFormProps {
  transaction: TransactionWithCategory;
  categories: Category[];
}

export default function EditTransactionForm({
  transaction,
  categories,
}: EditTransactionFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [type, setType] = useState<"expense" | "income">(transaction.type);
  const [rawAmount, setRawAmount] = useState(
    String(transaction.amount)
  );

  // Display formatted, store raw digits
  const displayAmount = rawAmount
    ? Number(rawAmount).toLocaleString("vi-VN")
    : "";
  const [categoryId, setCategoryId] = useState<string | null>(
    transaction.category_id
  );
  const [transactionDate, setTransactionDate] = useState(
    transaction.transaction_date
  );
  const [transactionTime, setTransactionTime] = useState(() => {
    const d = new Date(transaction.created_at);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  });
  const [merchant, setMerchant] = useState(transaction.merchant ?? "");
  const [paymentMethod, setPaymentMethod] = useState(
    transaction.payment_method ?? ""
  );
  const [customPaymentMethod, setCustomPaymentMethod] = useState(
    (() => {
      const presets = ["Tiền mặt", "Chuyển khoản", "Thẻ tín dụng", "MoMo", "ZaloPay", "ShopeePay"];
      const val = transaction.payment_method ?? "";
      return presets.includes(val) || val === "" ? "" : val;
    })()
  );
  const [isCustomPayment, setIsCustomPayment] = useState(
    (() => {
      const presets = ["Tiền mặt", "Chuyển khoản", "Thẻ tín dụng", "MoMo", "ZaloPay", "ShopeePay", ""];
      return !presets.includes(transaction.payment_method ?? "");
    })()
  );
  const [note, setNote] = useState(transaction.note ?? "");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const shortId = `#TXN-${transaction.id.slice(0, 4).toUpperCase()}`;

  const selectedCategory = categories.find((c) => c.id === categoryId);
  const filteredCategories = categories.filter((c) => c.type === type);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);

    const numericAmount = parseFloat(rawAmount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert("Vui lòng nhập số tiền hợp lệ");
      setSaving(false);
      return;
    }

    const createdAt = buildCreatedAt(transactionDate, transactionTime);

    const { error } = await supabase
      .from("transactions")
      .update({
        type,
        amount: numericAmount,
        category_id: categoryId,
        transaction_date: transactionDate,
        merchant: merchant.trim() || null,
        payment_method: type === "income" ? null : (paymentMethod.trim() || null),
        note: note.trim() || null,
        ...(createdAt && { created_at: createdAt }),
      })
      .eq("id", transaction.id);

    if (error) {
      alert("Lỗi khi lưu: " + error.message);
      setSaving(false);
      return;
    }

    router.push("/history");
  };

  const handleDelete = async () => {
    if (deleting) return;
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa giao dịch này?"
    );
    if (!confirmed) return;

    setDeleting(true);

    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", transaction.id);

    if (error) {
      alert("Lỗi khi xóa: " + error.message);
      setDeleting(false);
      return;
    }

    router.push("/history");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-outline-variant/30">
        <div className="max-w-lg mx-auto flex items-center justify-between h-14 px-4">
          <button
            onClick={() => router.push("/history")}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-on-surface">
              close
            </span>
          </button>
          <h1 className="text-base font-semibold text-on-surface">
            Chỉnh sửa
          </h1>
          <span className="text-xs text-on-surface-variant font-mono">
            {shortId}
          </span>
        </div>
      </header>

      {/* Scrollable Form */}
      <main className="pt-16 pb-24 max-w-lg mx-auto px-4">
        <div className="space-y-4">
          {/* Type Toggle */}
          <div className="bg-surface-container-lowest p-1 rounded-xl flex w-full ring-1 ring-white/5">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all ${
                type === "expense"
                  ? "bg-gradient-to-br from-primary to-primary-dim text-on-primary"
                  : "text-on-surface-variant hover:text-white"
              }`}
            >
              Chi tiêu
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all ${
                type === "income"
                  ? "bg-gradient-to-br from-primary to-primary-dim text-on-primary"
                  : "text-on-surface-variant hover:text-white"
              }`}
            >
              Thu nhập
            </button>
          </div>

          {/* Amount */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-[0.1em] font-bold text-on-surface-variant ml-1 opacity-70">
              Số tiền
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={displayAmount}
                onChange={(e) => {
                  // Strip non-digits, store raw number
                  const raw = e.target.value.replace(/\D/g, "");
                  setRawAmount(raw);
                }}
                className="w-full bg-surface-container-low border-none text-3xl font-bold tracking-tight text-white placeholder:text-surface-variant focus:ring-1 focus:ring-primary/40 rounded-xl py-5 px-5 transition-all"
                placeholder="0"
              />
              <span className="absolute right-5 top-1/2 -translate-y-1/2 text-sm font-bold text-on-surface-variant/40">VND</span>
            </div>
          </div>

          {/* Category */}
          <div>
            <button
              type="button"
              onClick={() => setCategoryOpen(!categoryOpen)}
              className="w-full bg-surface-container-low p-4 rounded-xl flex items-center justify-between group hover:bg-surface-bright transition-all cursor-pointer border border-white/5"
            >
              <div className="flex items-center gap-3">
                {selectedCategory ? (
                  <>
                    <div className="w-9 h-9 rounded-lg bg-surface-container-highest flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {selectedCategory.icon}
                      </span>
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">Danh mục</p>
                      <p className="text-sm font-semibold text-white">{selectedCategory.name_vi}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-9 h-9 rounded-lg bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-[20px]">
                        category
                      </span>
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">Danh mục</p>
                      <p className="text-sm font-semibold text-on-surface-variant">Chọn danh mục</p>
                    </div>
                  </>
                )}
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-lg">
                {categoryOpen ? "expand_less" : "chevron_right"}
              </span>
            </button>

            {/* Category Grid */}
            {categoryOpen && (
              <div className="mt-2 bg-surface-container-low rounded-xl p-3 grid grid-cols-3 gap-2">
                {filteredCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategoryId(cat.id);
                      setCategoryOpen(false);
                    }}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors ${
                      categoryId === cat.id
                        ? "bg-primary/15 ring-1 ring-primary/40"
                        : "hover:bg-surface-container-high"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        categoryId === cat.id
                          ? "bg-primary/20"
                          : "bg-surface-container-highest"
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-xl ${
                          categoryId === cat.id
                            ? "text-primary"
                            : "text-on-surface-variant"
                        }`}
                      >
                        {cat.icon}
                      </span>
                    </div>
                    <span
                      className={`text-xs text-center leading-tight ${
                        categoryId === cat.id
                          ? "text-primary font-medium"
                          : "text-on-surface-variant"
                      }`}
                    >
                      {cat.name_vi}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs text-on-surface-variant mb-2">
              Ngày thực hiện
            </label>
            <div className="relative bg-surface-container-low rounded-xl p-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-xl">
                calendar_today
              </span>
              <span className="flex-1 text-on-surface">
                {formatDate(transactionDate)}
              </span>
              <span className="material-symbols-outlined text-on-surface-variant text-xl">
                chevron_right
              </span>
              <input
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Time */}
          <div>
            <label className="block text-xs text-on-surface-variant mb-2">
              Giờ giao dịch
            </label>
            <div className="relative bg-surface-container-low rounded-xl p-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-xl">
                schedule
              </span>
              <span className="flex-1 text-on-surface">
                {transactionTime}
              </span>
              <span className="material-symbols-outlined text-on-surface-variant text-xl">
                chevron_right
              </span>
              <input
                type="time"
                value={transactionTime}
                onChange={(e) => setTransactionTime(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Merchant */}
          <div>
            <label className="block text-xs text-on-surface-variant mb-2">
              Đơn vị / Cửa hàng
            </label>
            <div className="bg-surface-container-low rounded-xl p-4">
              <input
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder="VD: Phở Thìn, The Coffee House..."
                className="w-full bg-transparent text-on-surface placeholder:text-on-surface-variant/50 outline-none"
              />
            </div>
          </div>

          {/* Payment Method — only for expenses */}
          {type === "expense" && (
            <div>
              <label className="block text-xs text-on-surface-variant mb-2">
                Phương thức thanh toán
              </label>
              <div className="bg-surface-container-low rounded-xl p-4">
                <select
                  value={isCustomPayment ? "__custom__" : paymentMethod}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "__custom__") {
                      setIsCustomPayment(true);
                      setPaymentMethod(customPaymentMethod);
                    } else {
                      setIsCustomPayment(false);
                      setPaymentMethod(val);
                      setCustomPaymentMethod("");
                    }
                  }}
                  className="w-full bg-transparent text-on-surface outline-none cursor-pointer [&>option]:bg-surface-container-low [&>option]:text-on-surface"
                >
                  <option value="">-- Không chọn --</option>
                  <option value="Tiền mặt">Tiền mặt</option>
                  <option value="Chuyển khoản">Chuyển khoản</option>
                  <option value="Thẻ tín dụng">Thẻ tín dụng</option>
                  <option value="MoMo">MoMo</option>
                  <option value="ZaloPay">ZaloPay</option>
                  <option value="ShopeePay">ShopeePay</option>
                  <option value="__custom__">Khác (Tự nhập)</option>
                </select>
              </div>
              {isCustomPayment && (
                <div className="bg-surface-container-low rounded-xl p-4 mt-2">
                  <input
                    type="text"
                    value={customPaymentMethod}
                    onChange={(e) => {
                      setCustomPaymentMethod(e.target.value);
                      setPaymentMethod(e.target.value);
                    }}
                    placeholder="Nhập phương thức thanh toán..."
                    className="w-full bg-transparent text-on-surface placeholder:text-on-surface-variant/50 outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {/* Note */}
          <div>
            <label className="block text-xs text-on-surface-variant mb-2">
              Ghi chú
            </label>
            <div className="bg-surface-container-low rounded-xl p-4">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Thêm ghi chú..."
                className="w-full bg-transparent text-on-surface placeholder:text-on-surface-variant/50 outline-none resize-none"
              />
            </div>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-md border-t border-outline-variant/30">
        <div className="max-w-lg mx-auto p-4 space-y-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-primary-dim text-on-primary font-semibold text-sm transition-opacity disabled:opacity-50"
          >
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="w-full h-12 rounded-xl border border-error/20 text-error font-medium text-sm flex items-center justify-center gap-2 transition-opacity disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-lg">delete</span>
            {deleting ? "Đang xóa..." : "Xóa giao dịch"}
          </button>
        </div>
      </div>
    </div>
  );
}
