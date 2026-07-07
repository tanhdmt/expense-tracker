import { createClient } from "@/lib/supabase/server";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import HistoryContent from "@/components/HistoryContent";
import type { TransactionWithCategory, Category } from "@/lib/types";

export default async function HistoryPage() {
  const supabase = await createClient();

  const [{ data: transactions }, { data: categories }] = await Promise.all([
    supabase
      .from("transactions")
      .select("*, categories(*)")
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  return (
    <>
      <TopBar />
      <main className="pt-14 pb-20 max-w-lg mx-auto px-4">
        <HistoryContent
          initialTransactions={
            (transactions as TransactionWithCategory[]) ?? []
          }
          categories={(categories as Category[]) ?? []}
        />
      </main>
      <BottomNav />
    </>
  );
}
