# WarungSync PWS — Backend REST API & AI Chatbot

Backend REST API untuk manajemen stok, supplier, transaksi UMKM, laporan CSV/PDF, serta Asisten Chatbot AI (**WarungSync**) yang dibangun menggunakan **Node.js, Express.js, PostgreSQL, dan Sequelize ORM**.

---

## Fitur Utama

1. **Authentication & Authorization (JWT + RBAC)**
   - Register akun `PEMILIK`, Login dengan proteksi *account lockout* (5x gagal = kunci 30 menit), JWT **Access Token** & **Refresh Token** (disimpan di PostgreSQL), Logout (pencabutan token), dan Profil (`/api/auth/me`).
   - Password hashing menggunakan `bcryptjs`.
   - Role-Based Access Control (`PEMILIK` dan `KASIR`).
2. **5 Entitas Utama & Relasi (Sequelize ORM)**
   - `users`, `categories`, `suppliers`, `products`, `stock_transactions` (+ `refresh_tokens`).
   - Mendukung operasi **CRUDS lengkap** (*Create, Read, Update, Delete, Search*) pada seluruh fitur utama.
3. **Transaksi Stok Atomik & Laporan**
   - Transaksi masuk (`IN`) & keluar (`OUT`) menggunakan database transaction dengan *row locking* (`LOCK.UPDATE`) agar stok konsisten.
   - Ekspor laporan stok dan transaksi dalam format **CSV** dan **PDF** (`pdfkit`).
4. **Dokumentasi Swagger / OpenAPI (`/api-docs`)**
   - Dokumentasi interaktif OpenAPI 3.0.3 di `/api-docs` dan `/openapi.json` dengan dukungan **Bearer Token** (*Authorize*).
5. **Fitur Bonus: Chatbot AI WarungSync + Web UI (`/chatbot`)**
   - Endpoint `/api/chatbot/summary` & `/api/chatbot/ask` yang membaca data PostgreSQL secara *real-time* (stok menipis, produk, kategori, supplier, transaksi) dan terhubung ke **Google Gemini API** (`@google/genai`) melalui environment variable `GEMINI_API_KEY` (dengan *fallback* otomatis jika API key tidak tersedia).
   - Antarmuka chat web responsif tersedia langsung di `/chatbot`.

---

## Struktur Direktori

```text
0041_WarungSync_PWS/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── src/
│   ├── config/
│   │   ├── config.js          # Konfigurasi Sequelize (dev & production SSL Supabase)
│   │   └── db.js              # Instance Sequelize & lazy connectDatabase()
│   ├── controllers/           # Handler request/response REST API & Chatbot
│   ├── docs/
│   │   ├── openapi.json       # Spesifikasi OpenAPI 3.0.3
│   │   ├── swagger.js         # Router /api-docs & /openapi.json
│   │   └── chatbotPage.js     # Halaman web UI /chatbot
│   ├── middleware/            # JWT auth, RBAC role, centralized errorHandler
│   ├── models/                # Definisi model & relasi Sequelize ORM
│   ├── routes/                # Definisi route Express
│   ├── services/              # Business logic & query Sequelize
│   └── utils/                 # Validasi Zod, helper response, ekspor CSV/PDF
├── tests/
│   └── swagger.test.js        # Automated smoke test (node --test)
├── .env.example               # Template environment variables (tanpa kredensial)
├── .gitignore
├── package.json
├── server.js                  # Entry point Express & export app untuk Vercel
└── vercel.json                # Konfigurasi routing serverless Vercel
```

---

## Panduan Setup Lokal

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Konfigurasi environment variable:**
   Salin `.env.example` menjadi `.env`, lalu isi konfigurasi PostgreSQL, `JWT_SECRET`, dan `GEMINI_API_KEY`:
   ```bash
   cp .env.example .env
   ```
3. **Siapkan database PostgreSQL:**
   Buat database `warungsync` lalu jalankan skema dan data awal (opsional):
   ```bash
   psql -U postgres -c "CREATE DATABASE warungsync;"
   psql -U postgres -d warungsync -f database/schema.sql
   psql -U postgres -d warungsync -f database/seed.sql
   ```
4. **Jalankan server:**
   ```bash
   npm start
   ```
5. **Jalankan smoke test:**
   ```bash
   npm test
   ```

---

## Cara Penggunaan API & Chatbot

- **Swagger UI:** Buka `http://localhost:3000/api-docs`
  1. Jalankan `POST /api/auth/register` atau `POST /api/auth/login`.
  2. Salin `accessToken` dari response.
  3. Klik tombol **Authorize**, masukkan token JWT, lalu klik **Authorize**.
  4. Uji seluruh endpoint CRUD/Search, Transaksi, Laporan, dan Chatbot langsung dari browser.
- **Chatbot UI:** Buka `http://localhost:3000/chatbot`
  - Lihat ringkasan inventaris *real-time* di bagian atas.
  - Gunakan tombol pertanyaan cepat (*Stok menipis*, *Rekomendasi restock*, *Ringkasan transaksi*, *Kategori & Supplier*) atau ketik pertanyaan bebas.
  - **Endpoint Chatbot:**
    - `GET /api/chatbot/summary` — ringkasan jumlah produk, stok menipis, kategori, supplier, dan transaksi.
    - `POST /api/chatbot/ask` — body `{ "message": "...", "history": [...] }`.

---

## Deployment Vercel + Supabase

1. Buat project PostgreSQL di **Supabase** dan salin *Connection String* (Transaction Pooler / URI).
2. Push repository ini ke GitHub (pastikan `.env` tidak ikut ter-commit).
3. Import repository ke **Vercel**, lalu tambahkan *Environment Variables* berikut di Vercel Project Settings:
   - `NODE_ENV=production`
   - `POSTGRES_URL=<connection-string-supabase>`
   - `JWT_SECRET=<kunci-rahasia-produksi>`
   - `JWT_ACCESS_EXPIRES_IN=15m`
   - `JWT_REFRESH_EXPIRES_IN=7d`
   - `GEMINI_API_KEY=<gemini-api-key>`
   - `GEMINI_MODEL=gemini-3.5-flash-lite`
4. Setelah deploy selesai, uji endpoint publik:
   - `https://<domain-vercel>/api/health`
   - `https://<domain-vercel>/api-docs`
   - `https://<domain-vercel>/chatbot`

---

## Log Progress Mingguan

| Minggu | Tanggal | Aktivitas / Pencapaian | Status |
| :--- | :--- | :--- | :--- |
| Minggu 1 | 14 – 17 Desember 2026 | Inisialisasi project, setup Express.js, skema PostgreSQL, & arsitektur modular | Selesai |
| Minggu 2 | 18 – 21 Desember 2026 | Migrasi ORM ke Sequelize, asosiasi 5 entitas, CRUDS, & manajemen stok atomik | Selesai |
| Minggu 3 | 22 – 24 Desember 2026 | Implementasi JWT Access/Refresh Token, RBAC, ekspor laporan, & Swagger `/api-docs` | Selesai |
| Minggu 4 | 25 – 27 Desember 2026 | Integrasi Chatbot AI (Gemini + PostgreSQL), UI `/chatbot`, smoke test, & konfigurasi Vercel + Supabase | Selesai |
