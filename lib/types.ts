export interface Category {
  id: string;
  name_vi: string;
  name_en: string;
  icon: string;
  type: "expense" | "income";
  sort_order: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: "expense" | "income";
  amount: number;
  category_id: string | null;
  note: string | null;
  merchant: string | null;
  payment_method: string | null;
  transaction_date: string;
  raw_voice_text: string | null;
  created_at: string;
  updated_at: string;
}

export type TransactionInsert = Omit<
  Transaction,
  "id" | "created_at" | "updated_at"
>;

export interface TransactionWithCategory extends Transaction {
  categories: Category | null;
}

export interface Wallet {
  id: string;
  user_id: string;
  name: string;
  balance: number;
  icon: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  month: string;
  amount: number;
  created_at: string;
  updated_at: string;
}

export interface ParsedTransaction {
  type: "expense" | "income";
  amount: number;
  category_id: string;
  note: string;
  merchant: string | null;
  payment_method: string | null;
  transaction_date: string; // YYYY-MM-DD
  transaction_time: string | null; // HH:mm (24h)
}

export interface ParsedTransactionResponse {
  transcript?: string;
  transactions: ParsedTransaction[];
}
