'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface OrderItem {
  id: string
  product_id: string | null
  product_name: string
  price: number
}

interface Order {
  id: string
  created_at: string
  total_amount: number
  status: string
  payment_proof_url: string | null
  order_items?: OrderItem[]
}

const STATUS_LABEL: Record<string, string> = {
  pending:   'Menunggu Konfirmasi',
  verified:  'Terkonfirmasi',
  rejected:  'Ditolak',
  completed: 'Selesai',
}

const STATUS_COLOR: Record<string, { bg: string; text: string; dot: string }> = {
  pending:   { bg: '#fff8e1', text: '#e65100', dot: '#ffb300' },
  verified:  { bg: '#e3f2fd', text: '#1565c0', dot: '#2196f3' },
  rejected:  { bg: '#fce4ec', text: '#c62828', dot: '#e53935' },
  completed: { bg: '#e8f5e9', text: '#2e7d32', dot: '#43a047' },
}

const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')
const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

export default function OrdersPage() {
  const [orders, setOrders]           = useState<Order[]>([])
  const [loading, setLoading]         = useState(true)
  const [expanded, setExpanded]       = useState<string | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [uploadFile, setUploadFile]   = useState<File | null>(null)
  const [uploadMsg, setUploadMsg]     = useState('')
  const [uploadErr, setUploadErr]     = useState('')
  
  // ⬇️ TAMBAHAN: state untuk download
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [downloadErr, setDownloadErr]     = useState('')

  const router   = useRouter()
  const supabase = createClient()

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, created_at, total_amount, status, payment_proof_url,
        order_items ( id, product_id, product_name, price )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) { console.error('[ORDERS]', error); setLoading(false); return }

    setOrders(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // ⬇️ TAMBAHAN: handler download master file
  const handleDownload = async (orderId: string) => {
    setDownloadingId(orderId)
    setDownloadErr('')

    try {
      const response = await fetch(`/api/orders/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId })
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Download failed')
      }

      // Buat link dengan download attribute
      const link = document.createElement('a')
      link.href = data.downloadUrl
      link.download = `master-file-${orderId.slice(0, 8)}.mp3`  // ⬅️ TAMBAH INI
      link.target = '_blank'  // ⬅️ TAMBAH INI
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

    } catch (err) {
      setDownloadErr(err instanceof Error ? err.message : 'Gagal mengunduh file')
      setTimeout(() => setDownloadErr(''), 4000)
    } finally {
      setDownloadingId(null)
    }
  }

  const handleReupload = async (orderId: string) => {
    if (!uploadFile) return
    setUploadingId(orderId)
    setUploadErr('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setUploadErr('Sesi berakhir, silakan login ulang.'); setUploadingId(null); return }

    const ext      = uploadFile.name.split('.').pop()
    const fileName = `bukti_${user.id}_${Date.now()}_reupload.${ext}`

    const { error: upErr } = await supabase.storage
      .from('payment-proofs')
      .upload(fileName, uploadFile, { upsert: true })

    if (upErr) { setUploadErr(`Gagal upload: ${upErr.message}`); setUploadingId(null); return }

    const { data: { publicUrl } } = supabase.storage.from('payment-proofs').getPublicUrl(fileName)

    const { error: updateErr } = await supabase
      .from('orders')
      .update({ payment_proof_url: publicUrl, status: 'pending' })
      .eq('id', orderId)
      .eq('user_id', user.id)

    if (updateErr) { setUploadErr(`Gagal simpan bukti: ${updateErr.message}`); setUploadingId(null); return }

    setUploadFile(null)
    setUploadingId(null)
    setUploadMsg('Bukti pembayaran berhasil diupload ulang!')
    setTimeout(() => setUploadMsg(''), 4000)
    load()
  }

  const StatusBadge = ({ status }: { status: string }) => {
    const c = STATUS_COLOR[status] || { bg: '#f5f5f5', text: '#333', dot: '#999' }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: c.bg, color: c.text, padding: '4px 10px', fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, display: 'inline-block', flexShrink: 0 }} />
        {STATUS_LABEL[status] || status}
      </span>
    )
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', paddingTop: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--gray-600)' }}>Memuat pesanan...</div>
      </div>
    )
  }

  return (
    <>
      <div className="orders-page">
        <div className="orders-container">
          <button className="orders-back-btn" onClick={() => router.back()}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Kembali
          </button>

          <div className="page-title">Pesanan Saya</div>
          <div className="page-sub">{orders.length} transaksi ditemukan</div>

          {uploadMsg && <div className="msg-banner">✅ {uploadMsg}</div>}
          {uploadErr && <div className="msg-banner" style={{ background: '#fce4ec', color: '#c62828', borderColor: '#e53935' }}>❌ {uploadErr}</div>}
          {downloadErr && <div className="msg-banner" style={{ background: '#fce4ec', color: '#c62828', borderColor: '#e53935' }}>❌ {downloadErr}</div>}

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
                <div
                  className="order-card-header"
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                >
                  <div className="order-id">#{order.id.slice(0, 8)}</div>
                  <div className="order-date">{fmtDate(order.created_at)}</div>
                  <StatusBadge status={order.status} />
                  <div className="order-total">{fmt(order.total_amount)}</div>
                  <div className={`order-expand ${expanded === order.id ? 'open' : ''}`}>▾</div>
                </div>

                {expanded === order.id && (
                  <div className="order-detail">
                    {/* Produk */}
                    <div className="detail-section">
                      <div className="detail-section-title">Produk yang Dibeli</div>
                      {(order.order_items || []).length === 0 ? (
                        <div style={{ fontSize: 13, color: 'var(--gray-600)' }}>Detail produk tidak tersedia.</div>
                      ) : (
                        (order.order_items || []).map(item => (
                          <div key={item.id} className="product-row">
                            <div className="product-icon">🎵</div>
                            <div className="product-row-name">
                              {item.product_name}
                            </div>
                            <div className="product-row-price">{fmt(item.price)}</div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Bukti Bayar */}
                    <div className="detail-section">
                      <div className="detail-section-title">Bukti Pembayaran</div>
                      {order.payment_proof_url ? (
                        <div>
                          <img src={order.payment_proof_url} alt="Bukti" className="proof-image" />
                          <a href={order.payment_proof_url} target="_blank" rel="noopener noreferrer" className="proof-link">↗ Lihat full size</a>
                        </div>
                      ) : (
                        <div className="no-proof">Belum ada bukti pembayaran.</div>
                      )}

                      {(order.status === 'rejected' || !order.payment_proof_url) && (
                        <div className="reupload-area">
                          <div className="reupload-title">
                            {order.status === 'rejected' ? '⚠️ Pembayaran ditolak — Upload ulang bukti' : '📎 Upload Bukti Pembayaran'}
                          </div>
                          <div className="file-input-row">
                            <input type="file" accept="image/*,.pdf" className="file-input"
                              onChange={e => { setUploadFile(e.target.files?.[0] || null); setUploadErr('') }} />
                            <button className="btn-reupload"
                              disabled={!uploadFile || uploadingId === order.id}
                              onClick={() => handleReupload(order.id)}>
                              {uploadingId === order.id ? 'Mengupload...' : 'Upload'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Info status + Download */}
                    <div className="detail-section" style={{ background: 'var(--gray-100)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                        <div>
                          <div className="detail-section-title" style={{ marginBottom: 4 }}>Status Pesanan</div>
                          <StatusBadge status={order.status} />
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="detail-section-title" style={{ marginBottom: 4 }}>Total Pembayaran</div>
                          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>{fmt(order.total_amount)}</div>
                        </div>
                      </div>

                      {/* ⬇️ TAMBAHAN: Tombol Download — hanya muncul kalau status = completed */}
                      {order.status === 'completed' && (
                        <div style={{ marginTop: 16 }}>
                          <button
                            onClick={() => handleDownload(order.id)}
                            disabled={downloadingId === order.id}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 8,
                              padding: '10px 20px',
                              background: downloadingId === order.id ? '#9e9e9e' : '#2e7d32',
                              color: '#fff',
                              border: 'none',
                              borderRadius: 6,
                              fontSize: 13,
                              fontWeight: 600,
                              cursor: downloadingId === order.id ? 'not-allowed' : 'pointer',
                              transition: 'background 0.2s',
                            }}
                            onMouseEnter={e => {
                              if (downloadingId !== order.id) e.currentTarget.style.background = '#1b5e20'
                            }}
                            onMouseLeave={e => {
                              if (downloadingId !== order.id) e.currentTarget.style.background = '#2e7d32'
                            }}
                          >
                            {downloadingId === order.id ? (
                              <>
                                <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                                Memuat...
                              </>
                            ) : (
                              <>
                                ⬇️ Download Master File
                              </>
                            )}
                          </button>
                          <p style={{ marginTop: 8, fontSize: 12, color: 'var(--gray-600)' }}>
                            Link download berlaku selama 5 menit.
                          </p>
                        </div>
                      )}

                      {order.status === 'completed' && (
                        <div style={{ marginTop: 12, padding: '10px 14px', background: '#e8f5e9', border: '1px solid #a5d6a7', color: '#2e7d32', fontSize: 13 }}>
                          ✅ Pesanan telah selesai. File master siap diunduh!
                        </div>
                      )}
                      {order.status === 'verified' && (
                        <div style={{ marginTop: 12, padding: '10px 14px', background: '#e3f2fd', border: '1px solid #90caf9', color: '#1565c0', fontSize: 13 }}>
                          ✅ Pembayaran telah dikonfirmasi. Pesanan Anda sedang diproses.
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
        @keyframes spin { to { transform: rotate(360deg); } }
        .orders-back-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; background: transparent; color: var(--gray-600); border: 1px solid var(--gray-200); font-family: var(--font-body); font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; margin-bottom: 24px; }
        .orders-back-btn:hover { border-color: var(--black); color: var(--black); }
        .page-title { font-family: var(--font-display); font-size: 28px; font-weight: 500; color: var(--black); margin-bottom: 4px; }
        .page-sub { font-size: 13px; color: var(--gray-600); margin-bottom: 24px; }
        .order-id { font-family: monospace; font-weight: 600; color: var(--black); font-size: 14px; }
        .order-date { font-size: 13px; color: var(--gray-600); }
        .order-total { font-family: var(--font-display); font-size: 16px; font-weight: 600; color: var(--black); margin-left: auto; }
        .product-row-name { flex: 1; font-size: 14px; color: var(--black); }
        .product-row-license { color: #d97706; font-size: 12px; }
        .product-row-price { font-size: 13px; font-weight: 600; color: var(--black); white-space: nowrap; }
        .product-icon { font-size: 16px; flex-shrink: 0; }
        .proof-link { display: block; margin-top: 8px; font-size: 12px; color: #2563eb; text-decoration: underline; text-underline-offset: 2px; }
        .reupload-title { font-size: 13px; font-weight: 500; color: var(--black); margin-bottom: 10px; }
        .file-input { font-size: 12px; }
        .empty-orders { max-width: 320px; margin: 60px auto; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .empty-icon { font-size: 40px; }
        .empty-title { font-family: var(--font-display); font-size: 18px; color: var(--black); }
        .empty-sub { font-size: 13px; color: var(--gray-600); margin-bottom: 6px; }
        .btn-shop { padding: 10px 24px; background: var(--black); color: var(--white); font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; text-decoration: none; transition: background 0.2s; }
        .btn-shop:hover { background: var(--gold); }
      `}</style>
    </>
  )
}