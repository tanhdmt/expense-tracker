import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import EditTransactionForm from "@/components/EditTransactionForm";
import type { TransactionWithCategory, Category } from "@/lib/types";

export default async function EditTransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: transaction }, { data: categories }] = await Promise.all([
    supabase
      .from("transactions")
      .select("*, categories(*)")
      .eq("id", id)
      .single(),
    supabase.from("categories").select("*").order("sort_order"),
  ]);

  if (!transaction) {
    redirect("/history");
  }

  return (
    <EditTransactionForm
      transaction={transaction as TransactionWithCategory}
      categories={(categories as Category[]) ?? []}
    />
  );
}
