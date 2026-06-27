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
  transaction_detail?: {
    id_detail: number
    id_product: number
    product?: { judul_musik: string; harga_dasar: number; jalur_pratinjau?: string }
  }[]
  payment_proof?: { id_bukti: number; jalur_file_bukti: string }[]
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  menunggu_konfirmasi: 'Menunggu Konfirmasi',
  dikonfirmasi: 'Dikonfirmasi',
  ditolak: 'Ditolak',
  selesai: 'Selesai',
}

const STATUS_COLOR: Record<string, { bg: string; text: string; dot: string }> = {
  pending:              { bg: '#fff8e1', text: '#e65100', dot: '#ffb300' },
  menunggu_konfirmasi:  { bg: '#e3f2fd', text: '#1565c0', dot: '#1e88e5' },
  dikonfirmasi:         { bg: '#e8f5e9', text: '#2e7d32', dot: '#43a047' },
  ditolak:              { bg: '#fce4ec', text: '#c62828', dot: '#e53935' },
  selesai:              { bg: '#f3e5f5', text: '#6a1b9a', dot: '#8e24aa' },
}

const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')
const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [uploadingId, setUploadingId] = useState<number | null>(null)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadMsg, setUploadMsg] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth/login'); return }

    // Get user id_user from DB
    const { data: userData } = await supabase.from('user').select('id_user').eq('id_user', user.id).single()
    const userId = userData?.id_user || user.id

    const { data } = await supabase
      .from('transaction')
      .select(`
        *,
        transaction_detail (
          id_detail, id_product,
          product:id_product (judul_musik, harga_dasar, jalur_pratinjau)
        ),
        payment_proof (id_bukti, jalur_file_bukti)
      `)
      .eq('id_user', userId)
      .order('tanggal_pesan', { ascending: false })

    setOrders(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleReupload = async (id_transaksi: number) => {
    if (!uploadFile) return
    setUploadingId(id_transaksi)

    const ext = uploadFile.name.split('.').pop()
    const fileName = `bukti_${id_transaksi}_reupload_${Date.now()}.${ext}`

    const { error: upErr } = await supabase.storage
      .from('payment-proofs')
      .upload(fileName, uploadFile, { upsert: true })

    let fileUrl = fileName
    if (!upErr) {
      const { data: urlData } = supabase.storage.from('payment-proofs').getPublicUrl(fileName)
      fileUrl = urlData.publicUrl
    }

    // Delete old proof if exists, then insert new
    await supabase.from('payment_proof').delete().eq('id_transaksi', id_transaksi)
    await supabase.from('payment_proof').insert({ id_transaksi, jalur_file_bukti: fileUrl } as any)

    // Update status back to menunggu_konfirmasi
    await supabase.from('transaction').update({ status_bayar: 'menunggu_konfirmasi' }).eq('id_transaksi', id_transaksi)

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
          <div className="page-title">Pesanan Saya</div>
          <div className="page-sub">{orders.length} transaksi ditemukan</div>

          {uploadMsg && <div className="msg-banner">✅ {uploadMsg}</div>}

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
                {/* Header */}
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

                {/* Detail (collapsible) */}
                {expanded === order.id_transaksi && (
                  <div className="order-detail">
                    {/* Produk */}
                    <div className="detail-section">
                      <div className="detail-section-title">Produk yang Dibeli</div>
                      {(order.transaction_detail || []).map(d => (
                        <div key={d.id_detail} className="product-row">
                          <div className="product-icon">🎵</div>
                          <div className="product-name">{d.product?.judul_musik || `Produk #${d.id_product}`}</div>
                          <div className="product-price">{fmt(d.product?.harga_dasar || 0)}</div>
                        </div>
                      ))}
                    </div>

                    {/* Bukti Bayar */}
                    <div className="detail-section">
                      <div className="detail-section-title">Bukti Pembayaran</div>
                      {(order.payment_proof || []).length > 0 ? (
                        order.payment_proof!.map(p => (
                          <div key={p.id_bukti}>
                            <img src={p.jalur_file_bukti} alt="Bukti" className="proof-image" />
                            <a href={p.jalur_file_bukti} target="_blank" rel="noopener noreferrer" className="proof-link">
                              ↗ Lihat full size
                            </a>
                          </div>
                        ))
                      ) : (
                        <div className="no-proof">Belum ada bukti pembayaran.</div>
                      )}

                      {/* Re-upload jika ditolak atau belum ada */}
                      {(order.status_bayar === 'ditolak' || (order.payment_proof || []).length === 0) && (
                        <div className="reupload-area">
                          <div className="reupload-title">
                            {order.status_bayar === 'ditolak'
                              ? '⚠️ Pembayaran ditolak — Upload ulang bukti'
                              : '📎 Upload Bukti Pembayaran'}
                          </div>
                          <div className="file-input-row">
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              className="file-input"
                              onChange={e => setUploadFile(e.target.files?.[0] || null)}
                            />
                            <button
                              className="btn-reupload"
                              disabled={!uploadFile || uploadingId === order.id_transaksi}
                              onClick={() => handleReupload(order.id_transaksi)}
                            >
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
                      {order.status_bayar === 'selesai' && (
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
    </>
  )
}
