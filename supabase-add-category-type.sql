-- Run this in Supabase SQL Editor to add type column to categories
-- This allows filtering categories by expense/income in the UI

ALTER TABLE categories ADD COLUMN type TEXT NOT NULL DEFAULT 'expense' CHECK (type IN ('expense', 'income'));

-- Update income categories
UPDATE categories SET type = 'income' WHERE name_en IN (
  'Salary', 'Savings', 'Stocks', 'Crypto', 'Gold', 'Real Estate',
  'Interest', 'Bonus', 'Rental Income', 'Sales', 'Other Investment'
);

-- "Other" (Khác) should remain as expense — income has "Other Investment" (Đầu tư khác)
