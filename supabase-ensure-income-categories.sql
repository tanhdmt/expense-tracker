-- Run this AFTER supabase-add-category-type.sql
-- Safely inserts income categories if they don't exist yet,
-- and ensures all income categories have type = 'income'

-- Insert income categories only if they don't already exist (check by name_en)
INSERT INTO categories (name_vi, name_en, icon, sort_order, type)
SELECT * FROM (VALUES
  ('Tiết kiệm',     'Savings',          'savings',           10, 'income'),
  ('Chứng khoán',   'Stocks',           'trending_up',       11, 'income'),
  ('Crypto',         'Crypto',           'currency_bitcoin',  12, 'income'),
  ('Vàng',           'Gold',             'diamond',           13, 'income'),
  ('Bất động sản',   'Real Estate',      'apartment',         14, 'income'),
  ('Lãi suất',       'Interest',         'percent',           15, 'income'),
  ('Thưởng',         'Bonus',            'redeem',            16, 'income'),
  ('Cho thuê',       'Rental Income',    'real_estate_agent', 17, 'income'),
  ('Bán hàng',       'Sales',            'storefront',        18, 'income'),
  ('Đầu tư khác',    'Other Investment', 'finance',           19, 'income')
) AS new_cats(name_vi, name_en, icon, sort_order, type)
WHERE NOT EXISTS (
  SELECT 1 FROM categories c WHERE c.name_en = new_cats.name_en
);

-- Ensure Tiền lương (Salary) from original schema is also marked as income
UPDATE categories SET type = 'income' WHERE name_en = 'Salary';

-- Ensure all investment/income categories have correct type
UPDATE categories SET type = 'income' WHERE name_en IN (
  'Salary', 'Savings', 'Stocks', 'Crypto', 'Gold', 'Real Estate',
  'Interest', 'Bonus', 'Rental Income', 'Sales', 'Other Investment'
);
