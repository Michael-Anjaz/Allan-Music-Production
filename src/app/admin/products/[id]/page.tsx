'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import ProductMasterUpload from '@/components/admin/ProductMasterUpload'

interface Product {
  id: string
  name: string
  description: string | null
  price: number
  master_url: string | null
  image_url: string | null
  created_at: string
}

export default function EditProductPage() {
  const params = useParams()
  const id = params.id as string

  const supabase = createClient()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch data produk dari Supabase
  useEffect(() => {
    if (!id) return

    const fetchProduct = async () => {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Error fetching product:', error)
        setError('Gagal memuat data produk')
        setLoading(false)
        return
      }

      setProduct(data)
      setLoading(false)
    }

    fetchProduct()
  }, [id])

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        Memuat data produk...
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#c62828' }}>
        {error}
      </div>
    )
  }

  if (!product) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        Produk tidak ditemukan
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <h1 style={{ 
        fontSize: 24, 
        fontWeight: 600, 
        marginBottom: 24,
        color: '#111827'
      }}>
        Edit Produk
      </h1>

      {/* Info Produk (read-only dulu, bisa kamu tambah form edit nanti) */}
      <div style={{
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 8,
        padding: 20,
        marginBottom: 24
      }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>
          {product.name}
        </h2>
        
        <div style={{ display: 'grid', gap: 12 }}>
          <div>
            <span style={{ color: '#6b7280', fontSize: 13 }}>ID Produk</span>
            <p style={{ fontFamily: 'monospace', fontSize: 13 }}>{product.id}</p>
          </div>
          
          <div>
            <span style={{ color: '#6b7280', fontSize: 13 }}>Harga</span>
            <p style={{ fontSize: 16, fontWeight: 500 }}>
              Rp {product.price?.toLocaleString('id-ID') || 0}
            </p>
          </div>

          {product.description && (
            <div>
              <span style={{ color: '#6b7280', fontSize: 13 }}>Deskripsi</span>
              <p style={{ fontSize: 14 }}>{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* ⬇️ KOMPONEN UPLOAD MASTER FILE */}
      <ProductMasterUpload 
        productId={product.id}
        currentMasterUrl={product.master_url}
        onUploadSuccess={(url) => {
          setProduct(prev => prev ? { ...prev, master_url: url } : null)
        }}
      />
    </div>
  )
}