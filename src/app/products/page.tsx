'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Product } from '@/lib/types'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ProductCard from '@/components/ui/ProductCard'

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const supabase = createClient()

  useEffect(() => {
    // Load categories dari database
    supabase
      .from('categories')
      .select('name')
      .eq('is_active', true)
      .order('sort_order')
      .then(({ data }) => {
        setCategories(data?.map(c => c.name) || [])
      })
  }, [])

  useEffect(() => {
    async function load() {
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (filter !== 'all') query = query.eq('category', filter)

      const { data } = await query
      setProducts(data || [])
      setLoading(false)
    }
    load()
  }, [filter])

  const filtered = products.filter(p =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page">
      <Navbar />

      <div className="page-header" style={{ padding: '56px 48px 40px', borderBottom: '1px solid var(--gray-200)' }}>
        <div className="section-label">Katalog</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 300, lineHeight: 1.1, letterSpacing: '-0.01em' }}>All Products</h1>
      </div>

      {/* FILTER BAR — dari database */}
      <div className="filter-bar">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            className={`filter-btn ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* SEARCH */}
      <div style={{ padding: '20px 48px', borderBottom: '1px solid var(--gray-200)' }}>
        <div style={{ position: 'relative', maxWidth: 480 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', fontSize: 16 }}>🔍</span>
          <input
            style={{ width: '100%', padding: '12px 16px 12px 44px', fontFamily: 'var(--font-body)', fontSize: 14, border: '1px solid var(--gray-200)', background: 'var(--gray-100)', color: 'var(--black)', outline: 'none' }}
            placeholder="Cari produk..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--gray-400)' }}>Memuat produk...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--gray-400)' }}>Tidak ada produk ditemukan.</div>
      ) : (
        <div className="product-grid" style={{ margin: '32px 48px 48px' }}>
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      <Footer />
    </div>
  )
}