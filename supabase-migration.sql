-- Migration: Update existing schema to match Phase 1 plan
-- Run this in Supabase SQL Editor

-- ============================================
-- 1. Add payment_method column to transactions
-- ============================================
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS payment_method TEXT;

-- ============================================
-- 2. Update category icons from emoji to Material Symbol names
--    and add the missing "Tiền lương" (Salary) category
-- ============================================
UPDATE categories SET icon = 'restaurant'        WHERE name_en = 'Food & Drink';
UPDATE categories SET icon = 'directions_car'    WHERE name_en = 'Transport';
UPDATE categories SET icon = 'shopping_bag'      WHERE name_en = 'Shopping';
UPDATE categories SET icon = 'electric_bolt',    name_vi = 'Hoá đơn & Tiện ích' WHERE name_en = 'Bills & Utilities';
UPDATE categories SET icon = 'sports_esports'    WHERE name_en = 'Entertainment';
UPDATE categories SET icon = 'health_and_safety' WHERE name_en = 'Health';
UPDATE categories SET icon = 'school'            WHERE name_en = 'Education';
UPDATE categories SET icon = 'more_horiz'        WHERE name_en = 'Other';

-- Add Salary category if it doesn't exist
INSERT INTO categories (name_vi, name_en, icon, sort_order)
SELECT 'Tiền lương', 'Salary', 'payments', 8
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name_en = 'Salary');

-- Push "Other" to last position
UPDATE categories SET sort_order = 9 WHERE name_en = 'Other';

-- ============================================
-- 3. Create wallets table
-- ============================================
CREATE TABLE IF NOT EXISTS wallets (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name        TEXT NOT NULL,
  balance     BIGINT NOT NULL DEFAULT 0,
  icon        TEXT NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own wallets"
  ON wallets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own wallets"
  ON wallets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own wallets"
  ON wallets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own wallets"
  ON wallets FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- 4. Create budgets table
-- ============================================
CREATE TABLE IF NOT EXISTS budgets (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  month       DATE NOT NULL,
  amount      BIGINT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, month)
);

ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own budgets"
  ON budgets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own budgets"
  ON budgets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own budgets"
  ON budgets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own budgets"
  ON budgets FOR DELETE USING (auth.uid() = user_id);
