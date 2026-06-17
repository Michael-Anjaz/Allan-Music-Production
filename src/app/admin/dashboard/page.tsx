'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function AdminDashboard() {
  const [totalProducts, setTotalProducts] = useState(0)
  const [activeProducts, setActiveProducts] = useState(0)
  const [totalTestimonials, setTotalTestimonials] = useState(0)
  const [recentProducts, setRecentProducts] = useState<any[]>([])
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const [
        { count: total },
        { count: active },
        { count: testimonials },
        { data: recent },
      ] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('testimonials').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('id, name, category, price, is_active, created_at').order('created_at', { ascending: false }).limit(5),
      ])
      setTotalProducts(total || 0)
      setActiveProducts(active || 0)
      setTotalTestimonials(testimonials || 0)
      setRecentProducts(recent || [])
    }
    load()
  }, [])

  const fmt = (n: number) => 'Rp ' + n.toLocaleString('id-ID')

  return (
    <div>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { num: totalProducts, label: 'Total Products', gold: true },
          { num: activeProducts, label: 'Active Products', gold: false },
          { num: totalTestimonials, label: 'Testimonials', gold: false },
        ].map((s) => (
          <div key={s.label} style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderTop: s.gold ? '3px solid var(--gold)' : '1px solid var(--gray-200)', padding: '28px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, fontWeight: 300, lineHeight: 1, marginBottom: 8 }}>{s.num}</div>
            <div style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--gray-600)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 32 }}>
        <Link href="/admin/products" style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', padding: 24, textDecoration: 'none', color: 'var(--black)', display: 'block', transition: 'all 0.2s' }}>
          <span style={{ fontSize: 28, marginBottom: 12, display: 'block' }}>🎵</span>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Kelola Products</div>
          <div style={{ fontSize: 12, color: 'var(--gray-600)' }}>Tambah, edit, dan hapus produk katalog</div>
        </Link>
        <Link href="/admin/testimonials" style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', padding: 24, textDecoration: 'none', color: 'var(--black)', display: 'block', transition: 'all 0.2s' }}>
          <span style={{ fontSize: 28, marginBottom: 12, display: 'block' }}>💬</span>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Kelola Testimoni</div>
          <div style={{ fontSize: 12, color: 'var(--gray-600)' }}>Tambah dan edit testimoni klien</div>
        </Link>
      </div>

      {/* Recent Products */}
      <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 500 }}>Produk Terbaru</div>
          <Link href="/admin/products" style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--gray-600)', textDecoration: 'none', border: '1px solid var(--gray-200)', padding: '8px 16px' }}>Lihat Semua →</Link>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Nama', 'Kategori', 'Harga', 'Status'].map(h => (
                <th key={h} style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gray-600)', fontWeight: 500, padding: '12px 24px', borderBottom: '1px solid var(--gray-200)', textAlign: 'left', background: 'var(--gray-100)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentProducts.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--gray-600)' }}>Belum ada produk</td></tr>
            ) : recentProducts.map(p => (
              <tr key={p.id}>
                <td style={{ padding: '14px 24px', borderBottom: '1px solid var(--gray-200)', fontSize: 14 }}>{p.name}</td>
                <td style={{ padding: '14px 24px', borderBottom: '1px solid var(--gray-200)', fontSize: 13, color: 'var(--gray-600)' }}>{p.category}</td>
                <td style={{ padding: '14px 24px', borderBottom: '1px solid var(--gray-200)', fontFamily: 'var(--font-display)', fontSize: 16 }}>{fmt(p.price)}</td>
                <td style={{ padding: '14px 24px', borderBottom: '1px solid var(--gray-200)' }}>
                  <span style={{ display: 'inline-block', padding: '3px 10px', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, background: p.is_active ? '#e8f5e9' : '#fce4ec', color: p.is_active ? '#2e7d32' : '#c62828' }}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}