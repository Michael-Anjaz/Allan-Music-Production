# Allan Music Production — Next.js + Supabase

Website musik production dengan admin panel untuk mengelola produk dan testimoni langsung dari browser.

---

## ✨ Fitur

**Public Website:**
- Halaman Home dengan hero, keunggulan, featured products, dan testimoni
- Halaman Products dengan filter kategori dan search
- Halaman About Us
- Modal produk dengan sistem pembelian via WhatsApp

**Admin Panel (`/admin`):**
- 🔐 Login aman dengan Supabase Auth
- 📊 Dashboard dengan statistik
- 🎵 CRUD Products (tambah, edit, hapus, toggle aktif/non-aktif)
- 💬 CRUD Testimonials
- 🖼️ Upload gambar produk dan foto testimoni
- 🔄 Perubahan langsung tampil di website tanpa deploy ulang

---

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Supabase

1. Buat akun dan project baru di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** di dashboard Supabase
3. Copy seluruh isi file `supabase-schema.sql` dan jalankan
4. Pergi ke **Authentication > Users** dan klik **"Add user"**
   - Masukkan email dan password admin kamu
   - Ini adalah login untuk admin panel

### 3. Setup Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` dan isi dengan nilai dari Supabase:
- Buka **Settings > API** di dashboard Supabase
- Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- Copy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
NEXT_PUBLIC_WA=628xxxxxxxxxx
```

### 4. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

---

## 📁 Struktur Project

```
src/
├── app/
│   ├── page.tsx              # Halaman Home
│   ├── products/page.tsx     # Halaman Products
│   ├── about/page.tsx        # Halaman About
│   └── admin/
│       ├── layout.tsx        # Admin sidebar layout
│       ├── login/page.tsx    # Halaman login
│       ├── dashboard/page.tsx
│       ├── products/page.tsx # CRUD Products
│       └── testimonials/page.tsx # CRUD Testimonials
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
└── middleware.ts             # Auth protection untuk /admin
```

---

## 🌐 Deploy ke Vercel

1. Push code ke GitHub
2. Import project di [vercel.com](https://vercel.com)
3. Tambahkan Environment Variables yang sama dengan `.env.local`
4. Deploy!

---

## 🔧 Kustomisasi

Edit konten studio di `src/app/about/page.tsx`:
- Nama, WA, email, Instagram

Edit stats di `src/app/page.tsx` (stats-strip section).

---

## 📞 Flow Beli Produk

1. Pengunjung buka website → klik produk → modal terbuka
2. Klik **"Beli via WhatsApp"** → redirect ke WA admin
3. Atau klik **"Konfirmasi Pembayaran"** → isi nama & WA → kirim konfirmasi ke WA admin
