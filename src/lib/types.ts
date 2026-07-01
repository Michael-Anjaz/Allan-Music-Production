// ── ERD-based types ──────────────────────────────────────────────────────────

export interface User {
  id_user: number | string
  nama: string
  email: string
  kata_sandi: string
  peran: 'admin' | 'user'
}

export interface Category {
  id_kategori: number
  nama_kategori: string
}

export interface License {
  id_lisensi: number
  jenis_lisensi: string
  harga_lisensi: number
}

export interface ProductLicense {
  id_prod_lisensi: number
  id_product: number
  id_lisensi: number
  license?: License
}

export interface Transaction {
  id_transaksi: number
  id_user: number | string
  tanggal_pesan: string
  total_harga: number
  status_bayar: 'pending' | 'menunggu_konfirmasi' | 'dikonfirmasi' | 'ditolak' | 'selesai'
  user?: User
  transaction_detail?: TransactionDetail[]
  payment_proof?: PaymentProof[]
}

export interface TransactionDetail {
  id_detail: number
  id_transaksi: number
  id_product: number
  product?: DBProduct
}

export interface PaymentProof {
  id_bukti: number
  id_transaksi: number
  jalur_file_bukti: string
}

// DB Product model (matches Supabase table)
export interface DBProduct {
  id_product: number
  id_kategori: number
  judul_musik: string
  jalur_pratinjau: string
  jalur_master: string
  harga_dasar: number
  category?: Category
  licenses?: ProductLicense[]
}

// ── Legacy types (for existing pages) ────────────────────────────────────────

export interface Product {
  id: string
  name: string
  category: string
  price: number
  description: string
  emoji: string
  image_url: string | null
  preview_audio_url: string | null
  bpm: number | null       
  audio_key: string | null 
  duration: string | null  
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Testimonial {
  id: string
  name: string
  role: string
  quote: string
  photo_url: string | null
  is_active: boolean
  sort_order: number
  created_at: string
}

// ── Licensing (lisensi per produk) ──────────────────────────────────────────

export interface LicenseOption {
  id: string
  name: string
  price: number
  description?: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  license_id: string | null
  product_name: string
  license_name: string | null
  price: number
}

export interface Order {
  id: string
  user_id: string
  total_price: number
  status: 'menunggu_konfirmasi' | 'dikonfirmasi' | 'ditolak' | 'selesai'
  payment_method: string | null
  proof_url: string | null
  created_at: string
  order_items?: OrderItem[]
}

export const PRODUCT_CATEGORIES = [
  'Beats / Instrumentals',
  'Sample Packs / Loops',
  'Mixing & Mastering',
  'Preset Packs',
  'Other',
] as const

export type ProductCategory = typeof PRODUCT_CATEGORIES[number]

// ── Licensing & Orders (tabel baru) ─────────────────────────────────────────

export interface LicenseOption {
  id: string
  name: string
  price: number
  description?: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  license_id: string | null
  product_name: string
  license_name: string | null
  price: number
}

export interface Order {
  id: string
  user_id: string
  total_price: number
  status: 'menunggu_konfirmasi' | 'dikonfirmasi' | 'ditolak' | 'selesai'
  payment_method: string | null
  proof_url: string | null
  created_at: string
  order_items?: OrderItem[]
}