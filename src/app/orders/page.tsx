'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'

interface OrderItem {
  id: string
  product_id: string | null
  product_name: string
  license_name: string | null
  price: number
  master_url?: string | null  // di-join dari tabel products
}

interface Order {
  id: string
  total_price: number
  status: string
  payment_method: string | null
  proof_url: string | null
  created_at: string
  order_items?: OrderItem[]
}

const STATUS_LABEL: Record<string, string> = {
  menunggu_konfirmasi: 'Menunggu Konfirmasi',
  dikonfirmasi:        'Dikonfirmasi',
  ditolak:             'Ditolak',
  selesai:             'Selesai',
}

const STATUS_COLOR: Record<string, { bg: string; text: string; dot: string }> = {
  menunggu_konfirmasi: { bg: '#e3f2fd', text: '#1565c0', dot: '#1e88e5' },
  dikonfirmasi:        { bg: '#fff8e1', text: '#e65100', dot: '#ffb300' },
  ditolak:             { bg: '#fce4ec', text: '#c62828', dot: '#e53935' },
  selesai:             { bg: '#e8f5e9', text: '#2e7d32', dot: '#43a047' },
}

const fmt     = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')
const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

export default function OrdersPage() {
  const [orders, setOrders]     = useState<Order[]>([])
  const [loading, setLoading]   = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [downloading, setDownloading] = useState<string | null>(null) // item id yang sedang didownload
  const router   = useRouter()
  const supabase = createClient()

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    // Ambil orders milik user, beserta order_items + master_url dari tabel products
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, total_price, status, payment_method, proof_url, created_at,
        order_items (
          id, product_id, product_name, license_name, price,
          products:product_id ( master_url )
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) { console.error('[ORDERS]', error); setLoading(false); return }

    // Flatten master_url dari join products ke dalam order_items
    const normalized = (data || []).map(order => ({
      ...order,
      order_items: (order.order_items || []).map((item: any) => ({
        ...item,
        master_url: item.products?.master_url ?? null,
      })),
    }))

    setOrders(normalized)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // Generate signed URL (berlaku 1 jam) lalu langsung trigger download
  const handleDownload = async (item: OrderItem) => {
    if (!item.master_url) return
    setDownloading(item.id)

    try {
      // master_url bisa berupa path di storage (contoh: "master-files/namafile.wav")
      // atau URL eksternal langsung. Cek apakah itu path storage atau URL penuh.
      const isStoragePath = !item.master_url.startsWith('http')

      if (isStoragePath) {
        // Generate signed URL supaya file private bisa didownload sementara
        const { data, error } = await supabase.storage
          .from('master-files')
          .createSignedUrl(item.master_url, 3600) // valid 1 jam

        if (error || !data?.signedUrl) {
          alert('Gagal membuat link download. Coba lagi atau hubungi admin.')
          return
        }
        triggerDownload(data.signedUrl, item.product_name)
      } else {
        // URL eksternal langsung (Google Drive, dsb)
        triggerDownload(item.master_url, item.product_name)
      }
    } finally {
      setDownloading(null)
    }
  }

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.target = '_blank'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const StatusBadge = ({ status }: { status: string }) => {
    const c = STATUS_COLOR[status] || { bg: '#f5f5f5', text: '#333', dot: '#999' }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: c.bg, color: c.text, padding: '4px 10px', fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, flexShrink: 0 }} />
        {STATUS_LABEL[status] || status}
      </span>
    )
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ minHeight: '100vh', paddingTop: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ color: 'var(--gray-600)' }}>Memuat pesanan...</div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="orders-page">
        <div className="orders-container">
          <div className="page-title">Pesanan Saya</div>
          <div className="page-sub">{orders.length} transaksi ditemukan</div>

          {orders.length === 0 ? (
            <div className="empty-orders">
              <div className="empty-icon">📦</div>
              <div className="empty-title">Belum Ada Pesanan</div>
              <div className="empty-sub">Mulai belanja dan temukan musik terbaik untuk proyek Anda.</div>
              <Link href="/products" className="btn-shop">Jelajahi Produk</Link>
            </div>
          ) : (
            orders.map(order => (
              <div key={order.id} className="order-card">
                {/* Header */}
                <div
                  className="order-card-header"
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                >
                  <div className="order-id">#{order.id.slice(0, 8).toUpperCase()}</div>
                  <div className="order-date">{fmtDate(order.created_at)}</div>
                  <StatusBadge status={order.status} />
                  <div className="order-total">{fmt(order.total_price)}</div>
                  <div className={`order-expand ${expanded === order.id ? 'open' : ''}`}>▾</div>
                </div>

                {/* Detail (collapsible) */}
                {expanded === order.id && (
                  <div className="order-detail">

                    {/* Produk + Download */}
                    <div className="detail-section">
                      <div className="detail-section-title">Produk yang Dibeli</div>
                      {(order.order_items || []).map(item => (
                        <div key={item.id} className="product-row">
                          <div className="product-icon">🎵</div>
                          <div className="product-info">
                            <div className="product-name">{item.product_name}</div>
                            {item.license_name && (
                              <div className="product-license">Lisensi: {item.license_name}</div>
                            )}
                          </div>
                          <div className="product-price">{fmt(item.price)}</div>

                          {/* Tombol download — hanya muncul kalau status selesai & master_url ada */}
                          {order.status === 'selesai' && item.master_url && (
                            <button
                              className="btn-download"
                              onClick={() => handleDownload(item)}
                              disabled={downloading === item.id}
                            >
                              {downloading === item.id ? (
                                <>⏳ Menyiapkan...</>
                              ) : (
                                <>⬇ Download Master</>
                              )}
                            </button>
                          )}

                          {/* Info kalau selesai tapi master_url belum diisi admin */}
                          {order.status === 'selesai' && !item.master_url && (
                            <span className="download-pending">
                              File sedang disiapkan admin
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Bukti bayar */}
                    {order.proof_url && (
                      <div className="detail-section">
                        <div className="detail-section-title">Bukti Pembayaran</div>
                        <img src={order.proof_url} alt="Bukti" className="proof-image" />
                        <a href={order.proof_url} target="_blank" rel="noopener noreferrer" className="proof-link">
                          ↗ Lihat full size
                        </a>
                      </div>
                    )}

                    {/* Status & total */}
                    <div className="detail-section" style={{ background: 'var(--gray-100)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                        <div>
                          <div className="detail-section-title" style={{ marginBottom: 4 }}>Status Pesanan</div>
                          <StatusBadge status={order.status} />
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="detail-section-title" style={{ marginBottom: 4 }}>Total Pembayaran</div>
                          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>{fmt(order.total_price)}</div>
                        </div>
                      </div>

                      {order.status === 'selesai' && (
                        <div style={{ marginTop: 12, padding: '10px 14px', background: '#e8f5e9', border: '1px solid #a5d6a7', color: '#2e7d32', fontSize: 13 }}>
                          ✅ Pembayaran telah dikonfirmasi. Silakan download file master di atas.
                        </div>
                      )}
                      {order.status === 'ditolak' && (
                        <div style={{ marginTop: 12, padding: '10px 14px', background: '#fce4ec', border: '1px solid #f48fb1', color: '#c62828', fontSize: 13 }}>
                          ❌ Pembayaran ditolak. Hubungi admin untuk informasi lebih lanjut.
                        </div>
                      )}
                      {order.status === 'menunggu_konfirmasi' && (
                        <div style={{ marginTop: 12, padding: '10px 14px', background: '#e3f2fd', border: '1px solid #90caf9', color: '#1565c0', fontSize: 13 }}>
                          🕐 Bukti pembayaran sedang diverifikasi oleh admin.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <style jsx>{`
        .orders-page { min-height: 100vh; padding: 80px 24px 60px; background: var(--gray-100, #f9f9f9); }
        .orders-container { max-width: 720px; margin: 0 auto; }
        .page-title { font-family: var(--font-display); font-size: 2rem; font-weight: 500; margin-bottom: 4px; }
        .page-sub { font-size: 13px; color: var(--gray-600, #666); margin-bottom: 28px; }
        .empty-orders { text-align: center; padding: 80px 0; }
        .empty-icon { font-size: 48px; margin-bottom: 16px; }
        .empty-title { font-family: var(--font-display); font-size: 22px; margin-bottom: 8px; }
        .empty-sub { font-size: 13px; color: var(--gray-600, #666); margin-bottom: 20px; }
        .btn-shop { display: inline-block; padding: 12px 28px; background: var(--black, #0D0D0D); color: #fff; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; text-decoration: none; }

        .order-card { background: #fff; margin-bottom: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
        .order-card-header { display: flex; align-items: center; gap: 16px; padding: 18px 24px; cursor: pointer; flex-wrap: wrap; }
        .order-card-header:hover { background: #fafafa; }
        .order-id { font-family: monospace; font-weight: 700; font-size: 14px; min-width: 100px; }
        .order-date { font-size: 12px; color: var(--gray-600, #666); flex: 1; }
        .order-total { font-family: var(--font-display); font-size: 18px; font-weight: 500; }
        .order-expand { font-size: 18px; color: var(--gray-400, #aaa); transition: transform 0.2s; }
        .order-expand.open { transform: rotate(180deg); }

        .order-detail { border-top: 1px solid var(--gray-200, #eee); }
        .detail-section { padding: 20px 24px; border-bottom: 1px solid var(--gray-200, #eee); }
        .detail-section:last-child { border-bottom: none; }
        .detail-section-title { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--gray-600, #888); font-weight: 600; margin-bottom: 14px; }

        .product-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--gray-100, #f5f5f5); flex-wrap: wrap; }
        .product-row:last-child { border-bottom: none; }
        .product-icon { font-size: 20px; flex-shrink: 0; }
        .product-info { flex: 1; min-width: 0; }
        .product-name { font-size: 14px; font-weight: 500; }
        .product-license { font-size: 11px; color: var(--gray-600, #888); margin-top: 2px; }
        .product-price { font-size: 14px; font-weight: 600; white-space: nowrap; }

        .btn-download {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 16px;
          background: var(--black, #0D0D0D); color: #fff;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.06em; text-transform: uppercase;
          border: none; cursor: pointer;
          transition: background 0.2s;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .btn-download:hover:not(:disabled) { background: #333; }
        .btn-download:disabled { opacity: 0.6; cursor: not-allowed; }

        .download-pending {
          font-size: 11px; color: var(--gray-600, #888);
          font-style: italic; white-space: nowrap;
        }

        .proof-image { width: 100%; max-height: 240px; object-fit: contain; background: var(--gray-100, #f5f5f5); margin-bottom: 8px; }
        .proof-link { font-size: 12px; color: #2563eb; text-decoration: underline; }

        @media (max-width: 600px) {
          .orders-page { padding: 72px 16px 40px; }
          .order-card-header { padding: 14px 16px; gap: 10px; }
          .detail-section { padding: 16px; }
          .product-row { gap: 8px; }
          .btn-download { width: 100%; justify-content: center; }
        }
      `}</style>
    </>
  )
}