-- Run this in Supabase SQL Editor
-- Updated: Material Symbol icons, wallets, budgets, payment_method

-- ============================================
-- CATEGORIES (predefined, shared across users)
-- ============================================
CREATE TABLE categories (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name_vi     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  icon        TEXT NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Seed default categories (Material Symbol names)
INSERT INTO categories (name_vi, name_en, icon, sort_order) VALUES
  ('Đồ ăn & Thức uống', 'Food & Drink',      'restaurant',       1),
  ('Di chuyển',          'Transport',          'directions_car',   2),
  ('Mua sắm',           'Shopping',           'shopping_bag',     3),
  ('Hoá đơn & Tiện ích', 'Bills & Utilities', 'electric_bolt',    4),
  ('Giải trí',          'Entertainment',      'sports_esports',   5),
  ('Sức khoẻ',          'Health',             'health_and_safety', 6),
  ('Giáo dục',          'Education',          'school',           7),
  ('Tiền lương',         'Salary',            'payments',         8),
  ('Khác',              'Other',              'more_horiz',       9);

-- ============================================
-- TRANSACTIONS
-- ============================================
CREATE TABLE transactions (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type             TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  amount           BIGINT NOT NULL,
  category_id      UUID REFERENCES categories(id),
  note             TEXT,
  merchant         TEXT,
  payment_method   TEXT,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  raw_voice_text   TEXT,
  created_at       TIMESTAMPTZ DEFAULT now(),
  updated_at       TIMESTAMPTZ DEFAULT now()
);

-- Index for fast queries by user + date
CREATE INDEX idx_transactions_user_date
  ON transactions (user_id, transaction_date DESC);

-- ============================================
-- WALLETS
-- ============================================
CREATE TABLE wallets (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name        TEXT NOT NULL,
  balance     BIGINT NOT NULL DEFAULT 0,
  icon        TEXT NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- BUDGETS
-- ============================================
CREATE TABLE budgets (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  month       DATE NOT NULL,
  amount      BIGINT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, month)
);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Transactions RLS
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions"
  ON transactions FOR DELETE
  USING (auth.uid() = user_id);

-- Categories RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories are viewable by all authenticated users"
  ON categories FOR SELECT
  TO authenticated
  USING (true);

-- Wallets RLS
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own wallets"
  ON wallets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wallets"
  ON wallets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own wallets"
  ON wallets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own wallets"
  ON wallets FOR DELETE
  USING (auth.uid() = user_id);

-- Budgets RLS
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own budgets"
  ON budgets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own budgets"
  ON budgets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own budgets"
  ON budgets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own budgets"
  ON budgets FOR DELETE
  USING (auth.uid() = user_id);
