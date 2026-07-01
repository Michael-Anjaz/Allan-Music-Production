'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Order {
  id_transaksi: number
  tanggal_pesan: string
  total_harga: number
  status_bayar: string
  transaction_detail?: { id_detail: number; product_id: string }[]
  payment_proof?: { id_bukti: number; jalur_file_bukti: string }[]
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  reject: 'Ditolak',
  verified: 'Terverifikasi',
}

const STATUS_COLOR: Record<string, { bg: string; text: string; dot: string }> = {
  pending:  { bg: '#fff8e1', text: '#e65100', dot: '#ffb300' },
  reject:   { bg: '#fce4ec', text: '#c62828', dot: '#e53935' },
  verified: { bg: '#e8f5e9', text: '#2e7d32', dot: '#43a047' },
}

const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')
const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

const ensureFullUrl = (supabase: ReturnType<typeof createClient>, bucket: string, pathOrUrl: string): string => {
  if (pathOrUrl.startsWith('http')) return pathOrUrl
  const { data } = supabase.storage.from(bucket).getPublicUrl(pathOrUrl)
  return data.publicUrl
}

export default function OrdersPage() {
  const [orders, setOrders]           = useState<Order[]>([])
  const [productNames, setProductNames] = useState<Record<string, string>>({})
  const [loading, setLoading]         = useState(true)
  const [expanded, setExpanded]       = useState<number | null>(null)
  const [uploadingId, setUploadingId] = useState<number | null>(null)
  const [uploadFile, setUploadFile]   = useState<File | null>(null)
  const [uploadMsg, setUploadMsg]     = useState('')
  const [uploadErr, setUploadErr]     = useState('')
  const router   = useRouter()
  const supabase = createClient()

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    // Query tanpa join ke tabel products (diambil terpisah di bawah)
    const { data, error } = await supabase
      .from('transaction')
      .select(`
        id_transaksi, tanggal_pesan, total_harga, status_bayar,
        transaction_detail ( id_detail, product_id ),
        payment_proof ( id_bukti, jalur_file_bukti )
      `)
      .eq('id_user', user.id)
      .order('tanggal_pesan', { ascending: false })

    if (error) { console.error('[ORDERS]', error); setLoading(false); return }

    setOrders(data || [])

    // Ambil nama produk dari tabel products secara terpisah
    const allIds = (data || [])
      .flatMap(o => (o.transaction_detail || []).map((d: { product_id: string }) => d.product_id))
      .filter((v, i, a) => a.indexOf(v) === i)  // unique

    if (allIds.length > 0) {
      const { data: products, error: prodErr } = await supabase
        .from('products')
        .select('id, name')
        .in('id', allIds)

      if (prodErr) { console.error('[ORDERS - products]', prodErr) }

      const map: Record<string, string> = {}
      ;(products || []).forEach(p => { map[p.id] = p.name })
      setProductNames(map)
    }

    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleReupload = async (id_transaksi: number) => {
    if (!uploadFile) return
    setUploadingId(id_transaksi)
    setUploadErr('')

    const ext      = uploadFile.name.split('.').pop()
    const fileName = `bukti_${Date.now()}_reupload.${ext}`

    const { error: upErr } = await supabase.storage
      .from('payment-proofs')
      .upload(fileName, uploadFile, { upsert: true })

    if (upErr) { setUploadErr(`Gagal upload: ${upErr.message}`); setUploadingId(null); return }

    const { data: { publicUrl } } = supabase.storage.from('payment-proofs').getPublicUrl(fileName)

    await supabase.from('payment_proof').delete().eq('id_transaksi', id_transaksi)
    await supabase.from('payment_proof').insert({ id_transaksi, jalur_file_bukti: publicUrl } as any)
    await supabase.from('transaction').update({ status_bayar: 'pending' }).eq('id_transaksi', id_transaksi)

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

          {orders.length === 0 ? (
            <div className="empty-orders">
              <div className="empty-icon">📦</div>
              <div className="empty-title">Belum Ada Pesanan</div>
              <div className="empty-sub">Mulai belanja dan temukan musik terbaik untuk proyek Anda.</div>
              <Link href="/products" className="btn-shop">Jelajahi Produk</Link>
            </div>
          ) : (
            orders.map(order => (
              <div key={order.id_transaksi} className="order-card">
                <div
                  className="order-card-header"
                  onClick={() => setExpanded(expanded === order.id_transaksi ? null : order.id_transaksi)}
                >
                  <div className="order-id">#{order.id_transaksi}</div>
                  <div className="order-date">{fmtDate(order.tanggal_pesan)}</div>
                  <StatusBadge status={order.status_bayar} />
                  <div className="order-total">{fmt(order.total_harga)}</div>
                  <div className={`order-expand ${expanded === order.id_transaksi ? 'open' : ''}`}>▾</div>
                </div>

                {expanded === order.id_transaksi && (
                  <div className="order-detail">
                    {/* Produk */}
                    <div className="detail-section">
                      <div className="detail-section-title">Produk yang Dibeli</div>
                      {(order.transaction_detail || []).length === 0 ? (
                        <div style={{ fontSize: 13, color: 'var(--gray-600)' }}>Detail produk tidak tersedia.</div>
                      ) : (
                        (order.transaction_detail || []).map((d: { id_detail: number; product_id: string }) => (
                          <div key={d.id_detail} className="product-row">
                            <div className="product-icon">🎵</div>
                            <div className="product-name">
                              {productNames[d.product_id] || `Produk #${d.product_id}`}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Bukti Bayar */}
                    <div className="detail-section">
                      <div className="detail-section-title">Bukti Pembayaran</div>
                      {(order.payment_proof || []).length > 0 ? (
                        order.payment_proof!.map(p => {
                          const proofUrl = ensureFullUrl(supabase, 'payment-proofs', p.jalur_file_bukti)
                          return (
                            <div key={p.id_bukti}>
                              <img src={proofUrl} alt="Bukti" className="proof-image" />
                              <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="proof-link">↗ Lihat full size</a>
                            </div>
                          )
                        })
                      ) : (
                        <div className="no-proof">Belum ada bukti pembayaran.</div>
                      )}

                      {(order.status_bayar === 'reject' || (order.payment_proof || []).length === 0) && (
                        <div className="reupload-area">
                          <div className="reupload-title">
                            {order.status_bayar === 'reject' ? '⚠️ Pembayaran ditolak — Upload ulang bukti' : '📎 Upload Bukti Pembayaran'}
                          </div>
                          <div className="file-input-row">
                            <input type="file" accept="image/*,.pdf" className="file-input"
                              onChange={e => { setUploadFile(e.target.files?.[0] || null); setUploadErr('') }} />
                            <button className="btn-reupload"
                              disabled={!uploadFile || uploadingId === order.id_transaksi}
                              onClick={() => handleReupload(order.id_transaksi)}>
                              {uploadingId === order.id_transaksi ? 'Mengupload...' : 'Upload'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Info status */}
                    <div className="detail-section" style={{ background: 'var(--gray-100)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                        <div>
                          <div className="detail-section-title" style={{ marginBottom: 4 }}>Status Pesanan</div>
                          <StatusBadge status={order.status_bayar} />
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="detail-section-title" style={{ marginBottom: 4 }}>Total Pembayaran</div>
                          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>{fmt(order.total_harga)}</div>
                        </div>
                      </div>
                      {order.status_bayar === 'verified' && (
                        <div style={{ marginTop: 12, padding: '10px 14px', background: '#e8f5e9', border: '1px solid #a5d6a7', color: '#2e7d32', fontSize: 13 }}>
                          ✅ Pembayaran telah dikonfirmasi. Terima kasih atas pembelian Anda!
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
        .orders-back-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; background: transparent; color: var(--gray-600); border: 1px solid var(--gray-200); font-family: var(--font-body); font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; margin-bottom: 24px; }
        .orders-back-btn:hover { border-color: var(--black); color: var(--black); }
      `}</style>
    </>
  )
}