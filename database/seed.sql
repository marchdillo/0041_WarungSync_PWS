-- ============================================
-- Seed Data WarungSync (PostgreSQL)
-- Jalankan: psql -U postgres -d warungsync -f database/seed.sql
-- ============================================

\c warungsync

-- Akun default (password sudah di-hash bcrypt)
-- PEMILIK: username=pemilik, email=pemilik@warungsync.id, password=admin123
-- KASIR:   username=kasir,   email=kasir@warungsync.id,   password=kasir123
INSERT INTO users (full_name, username, email, password_hash, role) VALUES
  ('Pemilik Utama', 'pemilik', 'pemilik@warungsync.id', '$2a$10$mmrpptqKhsKooxZlcH/jRuYYatJOP9vHPaCbYWV./kUmndDa.3DUK', 'PEMILIK'),
  ('Kasir Toko', 'kasir', 'kasir@warungsync.id', '$2a$10$RzodpWmCIJZRVAac3awWx.YVNoc7k0o4l51VTSarJoFZ.r3Q2ezZu', 'KASIR');

-- Kategori barang
INSERT INTO categories (name, description) VALUES
  ('Sembako', 'Bahan pokok dan kebutuhan sehari-hari'),
  ('Minuman', 'Minuman kemasan dan segar'),
  ('Kebutuhan Rumah Tangga', 'Perlengkapan rumah tangga umum');

-- Supplier
INSERT INTO suppliers (name, phone_number, address, notes) VALUES
  ('CV. Sembako Makmur', '081234567890', 'Jl. Raya Pasar No. 10, Yogyakarta', 'Supplier utama sembako'),
  ('UD. Minuman Sejuk', '081234567891', 'Jl. Malioboro No. 5, Yogyakarta', 'Distributor minuman'),
  ('Toko Aneka Kebutuhan', '081234567892', 'Jl. Gejayan No. 100, Yogyakarta', 'Perlengkapan rumah tangga');

-- Produk (stok awal, stok minimum)
INSERT INTO products (category_id, supplier_id, sku_code, name, unit, buy_price, sell_price, stock_qty, min_stock) VALUES
  (1, 1, 'SKU-001', 'Beras Premium 5kg', 'kg', 75000, 80000, 50, 10),
  (1, 1, 'SKU-002', 'Gula Pasir 1kg', 'kg', 14000, 15000, 100, 20),
  (2, 2, 'SKU-003', 'Kopi Bubuk 200g', 'pcs', 25000, 30000, 30, 5),
  (2, 2, 'SKU-004', 'Teh Kotak 200ml', 'pcs', 3500, 4500, 200, 30),
  (3, 3, 'SKU-005', 'Deterjen Bubuk 1kg', 'pcs', 18000, 22000, 40, 8),
  (1, 1, 'SKU-006', 'Minyak Goreng 2L', 'liter', 35000, 40000, 60, 12);

-- Tampilkan data yang di-seed
SELECT 'users' AS tabel, COUNT(*) AS jumlah FROM users
UNION ALL SELECT 'categories', COUNT(*) FROM categories
UNION ALL SELECT 'suppliers', COUNT(*) FROM suppliers
UNION ALL SELECT 'products', COUNT(*) FROM products;
