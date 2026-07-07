import { createClient } from "@/lib/supabase/server";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import Dashboard from "@/components/Dashboard";
import type { TransactionWithCategory, Category, Wallet } from "@/lib/types";

export default async function Home() {
  const supabase = await createClient();

  const [{ data: transactions }, { data: categories }, { data: wallets }] =
    await Promise.all([
      supabase
        .from("transactions")
        .select("*, categories(*)")
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(50),
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("wallets").select("*").order("sort_order"),
    ]);

  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-lg px-4 pt-14 pb-20">
        <Dashboard
          initialTransactions={
            (transactions as TransactionWithCategory[]) ?? []
          }
          categories={(categories as Category[]) ?? []}
          wallets={(wallets as Wallet[]) ?? []}
        />
      </main>
      <BottomNav />
    </>
  );
}
