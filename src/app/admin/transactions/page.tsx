'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Transaction {
  id_transaksi: number
  id_user: number
  tanggal_pesan: string
  total_harga: number
  status_bayar: string
  user?: { nama: string; email: string }
  payment_proof?: { id_bukti: number; jalur_file_bukti: string }[]
  transaction_detail?: { id_detail: number; id_product: number; product?: { judul_musik: string; harga_dasar: number } }[]
}

const STATUS_OPTIONS = ['pending', 'menunggu_konfirmasi', 'dikonfirmasi', 'ditolak', 'selesai']

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  menunggu_konfirmasi: 'Menunggu Konfirmasi',
  dikonfirmasi: 'Dikonfirmasi',
  ditolak: 'Ditolak',
  selesai: 'Selesai',
}

const STATUS_COLOR: Record<string, string> = {
  pending: '#fff3e0|#e65100',
  menunggu_konfirmasi: '#e3f2fd|#1565c0',
  dikonfirmasi: '#e8f5e9|#2e7d32',
  ditolak: '#fce4ec|#c62828',
  selesai: '#f3e5f5|#6a1b9a',
}

const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')
const fmtDate = (s: string) => new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTrx, setSelectedTrx] = useState<Transaction | null>(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [msg, setMsg] = useState('')
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const supabase = createClient()

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('transaction')
      .select(`
        *,
        user:id_user (nama, email),
        payment_proof (id_bukti, jalur_file_bukti),
        transaction_detail (
          id_detail,
          id_product,
          product:id_product (judul_musik, harga_dasar)
        )
      `)
      .order('tanggal_pesan', { ascending: false })

    setTransactions(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleStatusChange = async (id_transaksi: number, newStatus: string) => {
    setUpdatingId(id_transaksi)
    const { error } = await supabase
      .from('transaction')
      .update({ status_bayar: newStatus })
      .eq('id_transaksi', id_transaksi)

    if (!error) {
      setMsg('Status berhasil diupdate!')
      setTransactions(prev => prev.map(t =>
        t.id_transaksi === id_transaksi ? { ...t, status_bayar: newStatus } : t
      ))
      if (selectedTrx?.id_transaksi === id_transaksi) {
        setSelectedTrx(prev => prev ? { ...prev, status_bayar: newStatus } : prev)
      }
      setTimeout(() => setMsg(''), 3000)
    }
    setUpdatingId(null)
  }

  const filtered = filterStatus === 'all' ? transactions : transactions.filter(t => t.status_bayar === filterStatus)

  const StatusBadge = ({ status }: { status: string }) => {
    const colors = (STATUS_COLOR[status] || '#f5f5f5|#333').split('|')
    return (
      <span style={{ background: colors[0], color: colors[1], padding: '3px 10px', fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 600, display: 'inline-block' }}>
        {STATUS_LABEL[status] || status}
      </span>
    )
  }

  return (
    <>

      {msg && <div className="msg-banner">{msg}</div>}

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="stat-mini">
          <div className="stat-mini-num">{transactions.length}</div>
          <div className="stat-mini-label">Total Transaksi</div>
        </div>
        <div className="stat-mini">
          <div className="stat-mini-num">{transactions.filter(t => t.status_bayar === 'menunggu_konfirmasi').length}</div>
          <div className="stat-mini-label">Menunggu Konfirmasi</div>
        </div>
        <div className="stat-mini">
          <div className="stat-mini-num">{transactions.filter(t => t.status_bayar === 'selesai').length}</div>
          <div className="stat-mini-label">Selesai</div>
        </div>
        <div className="stat-mini">
          <div className="stat-mini-num" style={{ fontSize: 18 }}>
            {fmt(transactions.filter(t => t.status_bayar === 'selesai').reduce((s, t) => s + Number(t.total_harga), 0))}
          </div>
          <div className="stat-mini-label">Total Revenue</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="trx-toolbar">
        <select
          className="filter-select"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="all">Semua Status</option>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
        <span style={{ fontSize: 13, color: 'var(--gray-600)' }}>{filtered.length} transaksi</span>
      </div>

      {/* Table */}
      <div className="table-wrap">
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--gray-600)' }}>Memuat...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--gray-600)' }}>Belum ada transaksi.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#ID</th>
                <th>Pembeli</th>
                <th>Tanggal</th>
                <th>Total</th>
                <th>Status</th>
                <th>Ubah Status</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id_transaksi}>
                  <td style={{ fontFamily: 'monospace', color: 'var(--gray-600)' }}>#{t.id_transaksi}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{t.user?.nama || '—'}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-600)' }}>{t.user?.email}</div>
                  </td>
                  <td style={{ color: 'var(--gray-600)', fontSize: 12 }}>{fmtDate(t.tanggal_pesan)}</td>
                  <td style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>{fmt(t.total_harga)}</td>
                  <td><StatusBadge status={t.status_bayar} /></td>
                  <td>
                    <select
                      className="status-select"
                      value={t.status_bayar}
                      onChange={e => handleStatusChange(t.id_transaksi, e.target.value)}
                      disabled={updatingId === t.id_transaksi}
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button className="btn-detail" onClick={() => setSelectedTrx(t)}>Lihat</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {selectedTrx && (
        <div className="modal-overlay" onClick={() => setSelectedTrx(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Detail Transaksi #{selectedTrx.id_transaksi}</div>
              <button className="modal-close" onClick={() => setSelectedTrx(null)}>×</button>
            </div>
            <div className="modal-body">
              {/* Info Pembeli */}
              <div className="modal-section">
                <div className="modal-section-title">Informasi Pembeli</div>
                <div className="info-row"><span className="info-label">Nama</span><span>{selectedTrx.user?.nama || '—'}</span></div>
                <div className="info-row"><span className="info-label">Email</span><span>{selectedTrx.user?.email || '—'}</span></div>
                <div className="info-row"><span className="info-label">Tanggal Pesan</span><span>{fmtDate(selectedTrx.tanggal_pesan)}</span></div>
                <div className="info-row"><span className="info-label">Total Harga</span><span style={{ fontFamily: 'var(--font-display)', fontWeight: 500 }}>{fmt(selectedTrx.total_harga)}</span></div>
                <div className="info-row"><span className="info-label">Status</span><StatusBadge status={selectedTrx.status_bayar} /></div>
              </div>

              {/* Produk */}
              <div className="modal-section">
                <div className="modal-section-title">Produk yang Dibeli</div>
                {(selectedTrx.transaction_detail || []).length === 0 ? (
                  <div style={{ color: 'var(--gray-600)', fontSize: 13 }}>Tidak ada detail produk.</div>
                ) : (
                  selectedTrx.transaction_detail!.map(d => (
                    <div key={d.id_detail} className="product-item">
                      <span>{d.product?.judul_musik || `Produk #${d.id_product}`}</span>
                      <span style={{ fontFamily: 'var(--font-display)' }}>{fmt(d.product?.harga_dasar || 0)}</span>
                    </div>
                  ))
                )}
              </div>

              {/* Bukti Bayar */}
              <div className="modal-section">
                <div className="modal-section-title">Bukti Pembayaran</div>
                {(selectedTrx.payment_proof || []).length === 0 ? (
                  <div className="no-proof">Belum ada bukti pembayaran yang diupload.</div>
                ) : (
                  selectedTrx.payment_proof!.map(p => (
                    <div key={p.id_bukti}>
                      <img src={p.jalur_file_bukti} alt="Bukti Bayar" className="proof-img" />
                      <a href={p.jalur_file_bukti} target="_blank" rel="noopener noreferrer"
                        style={{ fontSize: 12, color: 'var(--gold)', display: 'block', marginTop: 8 }}>
                        ↗ Buka di tab baru
                      </a>
                    </div>
                  ))
                )}
              </div>

              {/* Update Status */}
              <div className="status-form">
                <label>Ubah Status:</label>
                <select
                  className="status-select"
                  value={selectedTrx.status_bayar}
                  onChange={e => {
                    const val = e.target.value
                    setSelectedTrx(prev => prev ? { ...prev, status_bayar: val } : prev)
                  }}
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                  ))}
                </select>
                <button
                  className="btn-update"
                  disabled={updatingId === selectedTrx.id_transaksi}
                  onClick={() => handleStatusChange(selectedTrx.id_transaksi, selectedTrx.status_bayar)}
                >
                  {updatingId === selectedTrx.id_transaksi ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
