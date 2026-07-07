-- Run this in Supabase SQL Editor to add income/investment categories
-- These categories support income transactions (tiết kiệm, chứng khoán, crypto, etc.)

INSERT INTO categories (name_vi, name_en, icon, sort_order) VALUES
  ('Tiết kiệm',     'Savings',        'savings',           10),
  ('Chứng khoán',   'Stocks',         'trending_up',       11),
  ('Crypto',         'Crypto',         'currency_bitcoin',  12),
  ('Vàng',           'Gold',           'diamond',           13),
  ('Bất động sản',   'Real Estate',    'apartment',         14),
  ('Lãi suất',       'Interest',       'percent',           15),
  ('Thưởng',         'Bonus',          'redeem',            16),
  ('Cho thuê',       'Rental Income',  'real_estate_agent', 17),
  ('Bán hàng',       'Sales',          'storefront',        18),
  ('Đầu tư khác',    'Other Investment','finance',          19);
