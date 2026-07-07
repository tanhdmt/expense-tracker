"use client";

import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import VoiceMicButton from "@/components/VoiceMicButton";
import TextInput from "@/components/TextInput";
import WalletCards from "@/components/WalletCards";
import TransactionList from "@/components/TransactionList";
import type { Category, TransactionWithCategory, Wallet } from "@/lib/types";

export default function Dashboard({
  initialTransactions,
  categories,
  wallets,
}: {
  initialTransactions: TransactionWithCategory[];
  categories: Category[];
  wallets: Wallet[];
}) {
  const [transactions, setTransactions] =
    useState<TransactionWithCategory[]>(initialTransactions);

  const refreshTransactions = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("transactions")
      .select("*, categories(*)")
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(50);

    if (data) {
      setTransactions(data as TransactionWithCategory[]);
    }
  }, []);

  return (
    <div className="space-y-6">
      <VoiceMicButton categories={categories} onTransactionAdded={refreshTransactions} />
      <TextInput categories={categories} onTransactionAdded={refreshTransactions} />
      <WalletCards wallets={wallets} />
      <TransactionList transactions={transactions} />
    </div>
  );
}
