# Panduan Penggunaan Singkat — WarungSync v1.0

Panduan ini disusun sebagai dokumentasi pengguna (SRS Bagian 2.6) untuk dua peran utama dalam sistem **WarungSync: Aplikasi Manajemen Stok & Supplier**.

---

## 1. Akun & Login

1. **Pemilik Toko (`PEMILIK`)**
   - Dapat mendaftarkan akun baru melalui layar **Registrasi** (`POST /api/auth/register`) dengan mengisi nama lengkap, username (4–30 karakter huruf/angka/garis bawah), email valid, password (minimal 8 karakter berisi huruf dan angka), dan konfirmasi password.
   - Setelah registrasi berhasil, masuk melalui layar **Login** (`POST /api/auth/login`).
2. **Kasir (`KASIR`)**
   - Akun Kasir dibuatkan oleh Pemilik Toko melalui menu **Manajemen Kasir**.
   - Kasir masuk menggunakan username/email dan password yang diberikan Pemilik.
3. **Sesi & Logout**
   - Aplikasi menyimpan `Access Token` dan `Refresh Token` secara lokal. Jika Access Token kedaluwarsa, aplikasi otomatis memperbaruinya menggunakan Refresh Token.
   - Tekan **Keluar (Logout)** untuk menghapus token lokal dan mencabut sesi di server.

---

## 2. Panduan Pemilik Toko (`PEMILIK`)

Pemilik memiliki akses penuh ke seluruh fitur pengelolaan toko:

1. **Dashboard Pemilik**
   - Menampilkan daftar barang yang stoknya menipis (`stock_qty <= min_stock`) dengan label **"Stok Menipis"**.
   - Menyediakan pintasan ke menu Kasir, Kategori, Supplier, Barang, Barang Masuk, Riwayat Transaksi, dan Laporan.
2. **Manajemen Akun Kasir (CRUDS)**
   - Tambah akun kasir baru, lihat daftar/detail kasir, cari berdasarkan nama atau username, ubah nama/email/reset password, atau hapus akun kasir (akun yang sudah memiliki riwayat transaksi tidak dapat dihapus).
3. **Manajemen Kategori & Supplier (CRUDS)**
   - Kelola kategori barang (contoh: Sembako, Minuman) dan data pemasok (nama, nomor telepon, alamat, catatan).
   - Kategori atau supplier yang masih digunakan oleh barang/transaksi tidak dapat dihapus.
4. **Manajemen Barang / Produk (CRUDS)**
   - Tambah barang baru (SKU unik, nama, kategori, supplier, satuan `pcs`/`dus`/`kg`/`liter`, harga beli, harga jual, stok awal, stok minimum).
   - Ubah data barang termasuk koreksi stok dan harga, atau hapus barang yang belum memiliki riwayat transaksi.
5. **Catat Barang Masuk / Restock (`IN`)**
   - Pilih barang dan supplier (bawaan: supplier utama barang), masukkan jumlah (`>= 1`) dan harga beli per unit (bawaan: `buy_price`), lalu simpan. Stok barang bertambah secara otomatis.
6. **Riwayat & Pembatalan Transaksi**
   - Lihat seluruh riwayat transaksi (`IN` dan `OUT`), cari berdasarkan nama/SKU barang, serta saring berdasarkan jenis transaksi, rentang tanggal, dan pencatat.
   - Pemilik dapat mengubah catatan (`notes`) transaksi atau membatalkan transaksi (stok otomatis dikembalikan; pembatalan `IN` ditolak jika membuat stok negatif).
7. **Ekspor & Pembacaan Laporan Lokal**
   - Buka menu **Laporan**, pilih jenis laporan (**Rekap Stok** atau **Riwayat Transaksi**), rentang tanggal (khusus transaksi), dan format (`.csv` atau `.pdf`), lalu tekan **Ekspor**.
   - Berkas tersimpan di penyimpanan lokal dengan pola `laporan_<jenis>_<yyyyMMdd_HHmmss>.<ekstensi>` dan dapat dibuka melalui layar **File Laporan**.

---

## 3. Panduan Kasir (`KASIR`)

Kasir difokuskan pada kecepatan pelayanan penjualan:

1. **Dashboard Kasir / POS Sederhana**
   - Gunakan kolom pencarian untuk mencari barang berdasarkan nama atau kode SKU (tidak membedakan huruf besar/kecil) serta filter kategori atau supplier.
2. **Catat Barang Keluar / Penjualan (`OUT`)**
   - Pilih barang, masukkan jumlah (`>= 1`), lalu tekan **Simpan Penjualan**.
   - Jika jumlah melebihi stok tersedia, sistem menolak dengan pesan `"Stok tidak mencukupi (tersisa N)"`.
   - Jika setelah penjualan stok menjadi `<= min_stock`, sistem menampilkan peringatan stok menipis.
3. **Riwayat Transaksi Saya**
   - Kasir dapat melihat dan mencari riwayat transaksi penjualan yang dicatatnya sendiri (tidak dapat mengubah catatan, membatalkan transaksi, atau mengubah data master).
