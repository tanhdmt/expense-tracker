"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { buildCreatedAt } from "@/lib/utils";
import type { Category, ParsedTransaction } from "@/lib/types";

export default function TextInput({
  categories,
  onTransactionAdded,
}: {
  categories: Category[];
  onTransactionAdded: () => void;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setLoading(true);

    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          categories: categories.map((c) => ({
            id: c.id,
            name_vi: c.name_vi,
          })),
        }),
      });

      if (!res.ok) {
        setLoading(false);
        return;
      }

      const data = await res.json();
      const transactions: ParsedTransaction[] = data.transactions;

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

      const rows = transactions.map((tx) => ({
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

      if (!error) {
        setText("");
        onTransactionAdded();
      }
    } catch {
      // Silently fail — user can retry
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <input
        type="text"
        placeholder="Nhập chi tiêu..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-xl border-none ring-1 ring-outline-variant/20 bg-surface-container-lowest px-5 py-4 pr-12 text-sm text-on-surface placeholder:text-on-surface-variant/50 font-body focus:outline-none focus:ring-primary/40 transition-all"
      />
      <button
        type="submit"
        disabled={loading || !text.trim()}
        className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/20 text-primary hover:bg-primary/30 disabled:opacity-20 disabled:bg-transparent transition-colors"
      >
        <span
          className={`material-symbols-outlined text-[20px]${loading ? " animate-[spin_1s_linear_infinite]" : ""}`}
        >
          {loading ? "progress_activity" : "arrow_forward"}
        </span>
      </button>
    </form>
  );
}
