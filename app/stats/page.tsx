import { createClient } from "@/lib/supabase/server";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import StatsContent from "@/components/StatsContent";
import type {
  TransactionWithCategory,
  Category,
  Budget,
  Wallet,
} from "@/lib/types";

export default async function StatsPage() {
  const supabase = await createClient();

  const now = new Date();
  const firstDayOfMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const currentMonthDate = firstDayOfMonth;

  const [
    { data: transactions },
    { data: wallets },
    { data: budgets },
    { data: categories },
  ] = await Promise.all([
    supabase
      .from("transactions")
      .select("*, categories(*)")
      .gte("transaction_date", firstDayOfMonth)
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("wallets").select("*").order("sort_order"),
    supabase
      .from("budgets")
      .select("*")
      .eq("month", currentMonthDate)
      .limit(1),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  return (
    <>
      <TopBar />
      <main className="pt-14 pb-20">
        <div className="max-w-lg mx-auto px-4 py-6">
          <StatsContent
            transactions={(transactions as TransactionWithCategory[]) ?? []}
            wallets={(wallets as Wallet[]) ?? []}
            budget={(budgets as Budget[])?.[0] ?? null}
            categories={(categories as Category[]) ?? []}
          />
        </div>
      </main>
      <BottomNav />
    </>
  );
}
