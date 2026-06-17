-- =====================================================
-- SCHEMA UNTUK ALLAN MUSIC PRODUCTION
-- Jalankan file ini di Supabase SQL Editor
-- Dashboard Supabase > SQL Editor > New Query
-- =====================================================

-- ─── TABEL PRODUCTS ───────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  price integer NOT NULL DEFAULT 0,
  description text DEFAULT '',
  emoji text DEFAULT '🎵',
  image_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ─── TABEL TESTIMONIALS ───────────────────────────
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  role text DEFAULT '',
  quote text NOT NULL,
  photo_url text,
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- ─── ROW LEVEL SECURITY ───────────────────────────
-- Aktifkan RLS untuk semua tabel
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- Semua orang bisa READ produk dan testimoni yang aktif (untuk halaman publik)
CREATE POLICY "Public can read active products"
  ON products FOR SELECT
  USING (is_active = true);

CREATE POLICY "Public can read active testimonials"
  ON testimonials FOR SELECT
  USING (is_active = true);

-- Hanya user yang sudah login (admin) yang bisa INSERT, UPDATE, DELETE
CREATE POLICY "Admin full access products"
  ON products FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access testimonials"
  ON testimonials FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- ─── STORAGE BUCKET ───────────────────────────────
-- Buat bucket untuk upload gambar
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT DO NOTHING;

-- Policy storage: semua orang bisa melihat gambar
CREATE POLICY "Public media access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

-- Policy storage: hanya admin (authenticated) yang bisa upload/delete
CREATE POLICY "Admin can upload media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media' AND auth.role() = 'authenticated');

CREATE POLICY "Admin can delete media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'media' AND auth.role() = 'authenticated');

-- ─── DATA AWAL (SEED) ─────────────────────────────
-- Contoh produk awal, bisa dihapus nanti dari admin panel

INSERT INTO products (name, category, price, description, emoji) VALUES
  ('Dark Trap Vol. 1', 'Beats / Instrumentals', 150000, 'Beat trap dengan vibes gelap dan sinister. BPM 140, key Am. Cocok untuk artis Hip-Hop dan Rap. Tersedia dalam format WAV & MP3.', '🎸'),
  ('Afrobeats Summer Pack', 'Sample Packs / Loops', 250000, '60+ samples afrobeats siap pakai — drums, percussion, melodies, dan one-shots. Format 24-bit WAV, 120BPM.', '🥁'),
  ('Mixing & Mastering — Single', 'Mixing & Mastering', 500000, 'Layanan mixing dan mastering profesional untuk 1 lagu. Turnaround 3-5 hari kerja. Termasuk 2 revisi.', '🎛️'),
  ('Lo-fi Chill Beats Vol. 2', 'Beats / Instrumentals', 120000, 'Beats lo-fi santai dengan nuansa vintage dan jazzy. Perfect untuk background musik konten atau rileks.', '🎹'),
  ('808 Bass Kit — Essentials', 'Sample Packs / Loops', 100000, '30 808 bass samples premium yang sudah di-tune dan siap di-pitch. Format WAV, berbagai karakter tone.', '💣'),
  ('R&B Melodic — Prod. Bundle', 'Beats / Instrumentals', 200000, '3 beat R&B/Soul dalam satu bundle. Moody, melodic, dan soulful. Lisensi non-eksklusif termasuk.', '🎵');

INSERT INTO testimonials (name, role, quote, sort_order) VALUES
  ('Sessilia Agnes', 'Singer & Songwriter', 'Produksinya luar biasa, hasilnya melebihi ekspektasi saya!', 1),
  ('Windah Basudara', 'Content Creator & Musician', 'Timnya profesional, responsif, dan hasilnya keren banget!', 2),
  ('Dzaky Fauzan', 'Rapper & Producer', 'Beats dari Allan Music selalu fire! Kolaborasi yang luar biasa.', 3);
