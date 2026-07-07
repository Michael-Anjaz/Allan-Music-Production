# 🎵 Allan Music Production — Marketplace Aset Digital

Website marketplace aset digital (beat, sample pack, jasa produksi musik) untuk **Allan Music Production**, dibangun menggunakan **Next.js** dan **Supabase**. Dilengkapi Admin Panel untuk mengelola produk dan testimoni langsung dari browser, tanpa perlu deploy ulang setiap ada perubahan data.

Repository: https://github.com/Michael-Anjaz/Allan-Music-Production

Dokumen ini adalah panduan langkah demi langkah bagi **user/developer baru** yang ingin menjalankan project ini di komputer sendiri.

---

## 📋 Daftar Isi

1. [Fitur](#-fitur)
2. [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
3. [Yang Perlu Disiapkan](#-yang-perlu-disiapkan)
4. [Langkah 1 — Clone Repository](#langkah-1--clone-repository)
5. [Langkah 2 — Install Dependencies](#langkah-2--install-dependencies)
6. [Langkah 3 — Setup Supabase](#langkah-3--setup-supabase)
7. [Langkah 4 — Setup Environment Variables](#langkah-4--setup-environment-variables)
8. [Langkah 5 — Jalankan Development Server](#langkah-5--jalankan-development-server)
9. [Struktur Project](#-struktur-project)
10. [Cara Pakai Admin Panel](#-cara-pakai-admin-panel)
11. [Alur Pembelian Produk](#-alur-pembelian-produk)
12. [Deploy ke Vercel](#-deploy-ke-vercel)
13. [Kustomisasi](#-kustomisasi)
14. [Troubleshooting](#-troubleshooting)

---

## ✨ Fitur

**Website Publik:**
- Landing page dengan hero section, keunggulan studio, produk unggulan, dan testimoni
- Halaman katalog produk dengan filter kategori dan pencarian
- Halaman About Us (profil studio)
- Modal detail produk dengan audio preview dan tombol pembelian via WhatsApp

**Admin Panel (`/admin`):**
- 🔐 Login aman menggunakan Supabase Auth
- 📊 Dashboard ringkasan statistik (jumlah produk, produk aktif, testimoni)
- 🎵 CRUD Produk — tambah, ubah, hapus, aktif/non-aktifkan produk
- 💬 CRUD Testimoni pelanggan
- 🖼️ Upload gambar produk dan foto testimoni
- 🔄 Perubahan data langsung tampil di website publik tanpa perlu deploy ulang

---

## 🛠 Teknologi yang Digunakan

| Bagian | Teknologi |
|---|---|
| Frontend & Backend | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Database & Auth | Supabase (PostgreSQL + Supabase Auth) |
| File Storage | Supabase Storage |
| Hosting | Vercel |

---

## ✅ Yang Perlu Disiapkan

Sebelum mulai, pastikan sudah terinstall di komputer:

- **Node.js** versi 18 ke atas → [download di sini](https://nodejs.org)
- **npm** (otomatis terinstall bersama Node.js)
- **Git** → [download di sini](https://git-scm.com)
- Akun gratis di [supabase.com](https://supabase.com) (untuk database)
- (Opsional) Akun di [vercel.com](https://vercel.com) jika ingin deploy online

Cek instalasi Node.js dan npm dengan menjalankan di terminal:

```bash
node -v
npm -v
```

---

## Langkah 1 — Clone Repository

Buka terminal, lalu jalankan:

```bash
git clone https://github.com/Michael-Anjaz/Allan-Music-Production.git
cd Allan-Music-Production
```

---

## Langkah 2 — Install Dependencies

```bash
npm install
```

Perintah ini akan mengunduh seluruh library yang dibutuhkan project (Next.js, React, Tailwind, Supabase client, dll).

---

## Langkah 3 — Setup Supabase

Supabase digunakan sebagai database, sistem login, dan tempat penyimpanan file (gambar produk & foto testimoni).

1. Buat akun dan **project baru** di [supabase.com](https://supabase.com)
2. Di dashboard project, buka menu **SQL Editor**
3. Buka file `supabase-schema.sql` yang ada di repository ini, **copy seluruh isinya**, lalu **paste dan jalankan (Run)** di SQL Editor tersebut
   - Ini akan otomatis membuat semua tabel yang dibutuhkan (produk, kategori, testimoni, dll)
4. Buka menu **Authentication → Users**, lalu klik **"Add user"**
   - Masukkan email dan password untuk akun admin
   - Akun inilah yang akan dipakai untuk login ke `/admin`

> 💡 Simpan email & password admin ini baik-baik, karena inilah kredensial login Admin Panel.

---

## Langkah 4 — Setup Environment Variables

File environment variable menyimpan kunci rahasia untuk menghubungkan project ke Supabase.

1. Duplikat file contoh menjadi `.env.local`:

```bash
cp .env.local.example .env.local
```

2. Buka dashboard Supabase → menu **Settings → API**, lalu salin:
   - **Project URL**
   - **anon public key**

3. Buka file `.env.local` yang baru dibuat, isi seperti berikut:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
NEXT_PUBLIC_WA=628xxxxxxxxxx
```

Keterangan:
- `NEXT_PUBLIC_SUPABASE_URL` → Project URL dari Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → anon public key dari Supabase
- `NEXT_PUBLIC_WA` → nomor WhatsApp admin/studio (format 628xxxx, tanpa tanda `+` atau spasi) yang akan menerima chat pembelian dari pelanggan

> ⚠️ Jangan pernah membagikan file `.env.local` atau meng-commit-nya ke GitHub, karena berisi kunci akses ke database.

---

## Langkah 5 — Jalankan Development Server

```bash
npm run dev
```

Setelah server berjalan, buka browser dan akses:

```
http://localhost:3000
```

Untuk mengakses Admin Panel:

```
http://localhost:3000/admin/login
```

Login menggunakan email & password admin yang sudah dibuat di **Langkah 3**.

---

## 📁 Struktur Project

```
src/
├── app/
│   ├── page.tsx              # Halaman Home
│   ├── products/page.tsx     # Halaman Products
│   ├── about/page.tsx        # Halaman About
│   └── admin/
│       ├── layout.tsx        # Layout sidebar admin
│       ├── login/page.tsx    # Halaman login admin
│       ├── dashboard/page.tsx
│       ├── products/page.tsx      # CRUD Produk
│       └── testimonials/page.tsx  # CRUD Testimoni
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   └── ui/
│       ├── ProductCard.tsx
│       └── ProductModal.tsx
├── lib/
│   ├── types.ts
│   └── supabase/
│       ├── client.ts
│       └── server.ts
└── middleware.ts             # Proteksi login untuk halaman /admin
```

Beberapa file penting lain di root project:
- `supabase-schema.sql` → skema database yang dijalankan di Langkah 3
- `.env.local.example` → contoh environment variable
- `package.json` → daftar dependencies dan script npm

---

## 🔑 Cara Pakai Admin Panel

1. Login di `http://localhost:3000/admin/login` menggunakan akun admin
2. Di **Dashboard**, lihat ringkasan jumlah produk dan testimoni
3. Di menu **Products**:
   - Klik **Tambah Produk** untuk menambah beat/sample pack baru
   - Isi judul, kategori, harga, deskripsi
   - Upload file audio preview dan gambar produk
   - Toggle status aktif/non-aktif untuk menampilkan/menyembunyikan produk dari katalog publik
4. Di menu **Testimonials**:
   - Tambah, ubah, atau hapus testimoni pelanggan beserta foto
5. Semua perubahan akan **langsung tampil di website publik** tanpa perlu deploy ulang

---

## 📞 Alur Pembelian Produk

1. Pengunjung membuka katalog produk → klik salah satu produk
2. Modal detail produk terbuka, pengunjung bisa mendengarkan audio preview
3. Pengunjung klik salah satu opsi:
   - **"Beli via WhatsApp"** → langsung diarahkan ke chat WhatsApp admin (nomor dari `NEXT_PUBLIC_WA`)
   - **"Konfirmasi Pembayaran"** → mengisi nama & nomor WA, lalu konfirmasi dikirim ke WhatsApp admin
4. Transaksi dan verifikasi pembayaran selanjutnya ditangani manual oleh admin melalui WhatsApp

---

## 🌐 Deploy ke Vercel

Jika ingin website bisa diakses publik secara online:

1. Push code ke repository GitHub kamu sendiri
2. Buka [vercel.com](https://vercel.com) → **Import Project** → pilih repository tersebut
3. Pada bagian **Environment Variables**, tambahkan variabel yang sama persis dengan isi `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_WA`
4. Klik **Deploy**
5. Setelah selesai, Vercel akan memberikan URL publik untuk website ini

---

## 🔧 Kustomisasi

- **Informasi studio** (nama, WhatsApp, email, Instagram) diedit di:
  `src/app/about/page.tsx`
- **Statistik di landing page** (jumlah produk, kategori, dll) diedit di bagian *stats-strip* pada:
  `src/app/page.tsx`
- **Warna, logo, dan gaya visual** dapat disesuaikan melalui Tailwind CSS di masing-masing komponen

---

## 🩹 Troubleshooting

| Masalah | Kemungkinan Penyebab & Solusi |
|---|---|
| `npm run dev` gagal / error module not found | Jalankan ulang `npm install`, pastikan koneksi internet stabil saat instalasi |
| Halaman blank / gagal ambil data produk | Cek kembali isi `.env.local`, pastikan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` sudah benar |
| Tidak bisa login ke `/admin` | Pastikan user admin sudah dibuat di Supabase (**Authentication → Users**) dan email/password sesuai |
| Tabel error saat menjalankan `supabase-schema.sql` | Pastikan seluruh isi file di-copy tanpa terpotong, lalu jalankan ulang di SQL Editor |
| Upload gambar/audio gagal | Cek pengaturan Storage bucket di Supabase, pastikan sudah dibuat sesuai skema |
| Tombol WhatsApp tidak mengarah ke nomor yang benar | Cek format `NEXT_PUBLIC_WA` di `.env.local`, harus diawali `628` tanpa spasi/simbol |

---

Jika masih menemui kendala, buka bagian **Issues** di repository GitHub untuk bertanya atau melaporkan bug.
