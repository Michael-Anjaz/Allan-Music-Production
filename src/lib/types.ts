export interface Product {
  id: string
  name: string
  category: string
  price: number
  description: string
  emoji: string
  image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  preview_audio_url?: string | null
  bpm?: number | null
  duration?: string | null
  audio_key?: string | null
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

export const PRODUCT_CATEGORIES = [
  'Beats / Instrumentals',
  'Sample Packs / Loops',
  'Mixing & Mastering',
  'Preset Packs',
  'Other',
] as const

export type ProductCategory = typeof PRODUCT_CATEGORIES[number]


