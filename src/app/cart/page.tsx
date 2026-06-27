'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface CartItem {
  id_product: number
  judul_musik: string
  harga_dasar: number
  jalur_pratinjau?: string
  selectedLicense?: { id_lisensi: number; jenis_lisensi: string; harga_lisensi: number }
  licenses?: { id_lisensi: number; jenis_lisensi: string; harga_lisensi: number }[]
}

const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')

// Cart uses localStorage for simplicity; in production use server-side cart
const CART_KEY = 'allan_music_cart'

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Load user
    supabase.auth.getUser().then(({ data }) => setUser(data.user))

    // Load cart from localStorage
    try {
      const saved = localStorage.getItem(CART_KEY)
      if (saved) {
        const items: CartItem[] = JSON.parse(saved)
        // Load license options for each product
        Promise.all(items.map(async item => {
          const { data: lics } = await supabase
            .from('product_license')
            .select('license:id_lisensi(id_lisensi, jenis_lisensi, harga_lisensi)')
            .eq('id_product', item.id_product)
          return { ...item, licenses: (lics || []).map((l: any) => l.license) }
        })).then(enriched => {
          setCart(enriched)
          setLoading(false)
        })
      } else {
        setLoading(false)
      }
    } catch {
      setLoading(false)
    }
  }, [])

  const removeItem = (id: number) => {
    const newCart = cart.filter(c => c.id_product !== id)
    setCart(newCart)
    localStorage.setItem(CART_KEY, JSON.stringify(newCart))
  }

  const setLicense = (id_product: number, license: CartItem['selectedLicense']) => {
    setCart(prev => prev.map(c => c.id_product === id_product ? { ...c, selectedLicense: license } : c))
  }

  const getItemTotal = (item: CartItem) =>
    item.harga_dasar + (item.selectedLicense?.harga_lisensi || 0)

  const totalHarga = cart.reduce((s, c) => s + getItemTotal(c), 0)

  const handleCheckout = () => {
    if (!user) {
      router.push('/auth/login?redirect=/cart')
      return
    }
    router.push('/checkout')
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 64 }}>
        <div style={{ color: 'var(--gray-600)' }}>Memuat keranjang...</div>
      </div>
    )
  }

  return (
    <>

      <div className="cart-page">
        <div className="cart-container">
          <div className="page-title">Keranjang</div>
          <div className="page-subtitle">{cart.length} item dalam keranjang Anda</div>

          {cart.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-icon">🛒</div>
              <div className="empty-title">Keranjang Kosong</div>
              <div className="empty-sub">Tambahkan produk musik untuk mulai checkout.</div>
              <Link href="/products" className="btn-browse">Jelajahi Produk</Link>
            </div>
          ) : (
            <div className="cart-layout">
              {/* Items */}
              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.id_product} className="cart-item">
                    <div className="item-icon">🎵</div>
                    <div className="item-info">
                      <div className="item-name">{item.judul_musik}</div>
                      <div className="item-base-price">Harga dasar: {fmt(item.harga_dasar)}</div>
                      {(item.licenses || []).length > 0 && (
                        <select
                          className="license-select"
                          value={item.selectedLicense?.id_lisensi || ''}
                          onChange={e => {
                            const lic = (item.licenses || []).find(l => l.id_lisensi === Number(e.target.value))
                            setLicense(item.id_product, lic)
                          }}
                        >
                          <option value="">Tanpa lisensi tambahan</option>
                          {(item.licenses || []).map(l => (
                            <option key={l.id_lisensi} value={l.id_lisensi}>
                              {l.jenis_lisensi} (+{fmt(l.harga_lisensi)})
                            </option>
                          ))}
                        </select>
                      )}
                      <button className="btn-remove" onClick={() => removeItem(item.id_product)}>
                        Hapus
                      </button>
                    </div>
                    <div className="item-total">{fmt(getItemTotal(item))}</div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="cart-summary">
                <div className="summary-title">Ringkasan</div>
                {cart.map(item => (
                  <div key={item.id_product} className="summary-row">
                    <span style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.judul_musik}</span>
                    <span>{fmt(getItemTotal(item))}</span>
                  </div>
                ))}
                <div className="summary-total">
                  <span>Total</span>
                  <span>{fmt(totalHarga)}</span>
                </div>
                <button className="btn-checkout" onClick={handleCheckout}>
                  {user ? 'Lanjut ke Pembayaran' : 'Masuk & Checkout'}
                </button>
                {!user && (
                  <div className="login-note">
                    Sudah punya akun? <Link href="/auth/login">Masuk</Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
