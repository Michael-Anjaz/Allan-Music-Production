'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Transaction {
  id_transaksi: number
  id_user: string
  tanggal_pesan: string
  total_harga: number
  status_bayar: string
  payment_proof?: { id_bukti: number; jalur_file_bukti: string }[]
  transaction_detail?: { id_detail: number; product_id: string }[]
}

const STATUS_OPTIONS = ['pending', 'reject', 'verified']

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending', reject: 'Ditolak', verified: 'Terverifikasi',
}

const STATUS_STYLE: Record<string, { bg: string; color: string; border: string }> = {
  pending:  { bg: '#fff3e0', color: '#e65100', border: '#ffcc80' },
  reject:   { bg: '#fce4ec', color: '#c62828', border: '#f48fb1' },
  verified: { bg: '#e8f5e9', color: '#2e7d32', border: '#a5d6a7' },
}

const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')
const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

type FilterStatus = 'all' | string

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [userNames, setUserNames]       = useState<Record<string, { nama: string; email: string }>>({})
  const [productNames, setProductNames] = useState<Record<string, string>>({})
  const [loading, setLoading]           = useState(true)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [search, setSearch]             = useState('')
  const [selectedTrx, setSelectedTrx]   = useState<Transaction | null>(null)
  const [updatingId, setUpdatingId]     = useState<number | null>(null)
  const [msg, setMsg]                   = useState('')
  const supabase = createClient()

  const load = async () => {
    setLoading(true)

    // Query tanpa join ke tabel products/user (diambil terpisah di bawah)
    const { data, error } = await supabase
      .from('transaction')
      .select(`
        id_transaksi, id_user, tanggal_pesan, total_harga, status_bayar,
        payment_proof ( id_bukti, jalur_file_bukti ),
        transaction_detail ( id_detail, product_id )
      `)
      .order('tanggal_pesan', { ascending: false })

    if (error) { console.error('[ADMIN TRX]', error); setLoading(false); return }

    setTransactions(data || [])

    // Ambil nama user secara terpisah
    const userIds = Array.from(new Set((data || []).map(t => t.id_user)))
    if (userIds.length > 0) {
      const { data: users, error: userErr } = await supabase
        .from('user')
        .select('id_user, nama, email')
        .in('id_user', userIds)

      if (userErr) { console.error('[ADMIN TRX - users]', userErr) }

      const umap: Record<string, { nama: string; email: string }> = {}
      ;(users || []).forEach(u => { umap[u.id_user] = { nama: u.nama, email: u.email } })
      setUserNames(umap)
    }

    // Ambil nama produk secara terpisah (tabel products, PK = id, UUID)
    const productIds = Array.from(new Set((data || [])
      .flatMap(t => (t.transaction_detail || []).map((d: { product_id: string }) => d.product_id))))

    if (productIds.length > 0) {
      const { data: products, error: prodErr } = await supabase
        .from('products')
        .select('id, name')
        .in('id', productIds)

      if (prodErr) { console.error('[ADMIN TRX - products]', prodErr) }

      const pmap: Record<string, string> = {}
      ;(products || []).forEach(p => { pmap[p.id] = p.name })
      setProductNames(pmap)
    }

    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleStatusChange = async (id_transaksi: number, newStatus: string) => {
    setUpdatingId(id_transaksi)
    const { error } = await supabase
      .from('transaction').update({ status_bayar: newStatus }).eq('id_transaksi', id_transaksi)

    if (!error) {
      setTransactions(prev => prev.map(t => t.id_transaksi === id_transaksi ? { ...t, status_bayar: newStatus } : t))
      if (selectedTrx?.id_transaksi === id_transaksi)
        setSelectedTrx(prev => prev ? { ...prev, status_bayar: newStatus } : prev)
      setMsg('Status berhasil diupdate!')
      setTimeout(() => setMsg(''), 3000)
    }
    setUpdatingId(null)
  }

  const visible = transactions.filter(t => {
    const matchStatus = filterStatus === 'all' || t.status_bayar === filterStatus
    const q = search.toLowerCase()
    const user = userNames[t.id_user]
    const matchSearch = !q ||
      String(t.id_transaksi).includes(q) ||
      user?.nama?.toLowerCase().includes(q) ||
      user?.email?.toLowerCase().includes(q) ||
      (t.transaction_detail || []).some((d: { product_id: string }) =>
        productNames[d.product_id]?.toLowerCase().includes(q)
      )
    return matchStatus && matchSearch
  })

  const countOf = (s: FilterStatus) =>
    s === 'all' ? transactions.length : transactions.filter(t => t.status_bayar === s).length

  const StatusBadge = ({ status }: { status: string }) => {
    const st = STATUS_STYLE[status] ?? { bg: '#f5f5f5', color: '#333', border: '#ddd' }
    return (
      <span style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}`, padding: '3px 10px', fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', borderRadius: 20, whiteSpace: 'nowrap' }}>
        {STATUS_LABEL[status] ?? status}
      </span>
    )
  }

  return (
    <>
      {msg && <div className="at-toast">{msg}</div>}

      {/* Stats */}
      <div className="at-stats">
        <div className="at-stat"><div className="at-stat-num">{transactions.length}</div><div className="at-stat-lbl">Total Transaksi</div></div>
        <div className="at-stat" style={{ borderLeft: '3px solid #1565c0' }}>
          <div className="at-stat-num" style={{ color: '#1565c0' }}>{countOf('pending')}</div>
          <div className="at-stat-lbl">Menunggu Konfirmasi</div>
        </div>
        <div className="at-stat" style={{ borderLeft: '3px solid #2e7d32' }}>
          <div className="at-stat-num" style={{ color: '#2e7d32' }}>{countOf('verified')}</div>
          <div className="at-stat-lbl">Terverifikasi</div>
        </div>
        <div className="at-stat" style={{ borderLeft: '3px solid #e65100' }}>
          <div className="at-stat-num at-stat-num--sm">
            {fmt(transactions.filter(t => t.status_bayar === 'verified').reduce((s, t) => s + Number(t.total_harga), 0))}
          </div>
          <div className="at-stat-lbl">Total Revenue</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="at-toolbar">
        <div className="at-tabs">
          {(['all', ...STATUS_OPTIONS] as FilterStatus[]).map(s => (
            <button key={s} className={`at-tab${filterStatus === s ? ' active' : ''}`} onClick={() => setFilterStatus(s)}>
              {s === 'all' ? 'Semua' : STATUS_LABEL[s]}
              <span className="at-tab-count">{countOf(s)}</span>
            </button>
          ))}
        </div>
        <div className="at-toolbar-right">
          <div className="at-search-wrap">
            <svg className="at-search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input className="at-search" placeholder="Cari ID, nama, email, produk…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="at-btn-refresh" onClick={load}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="at-table-wrap">
        {loading ? (
          <div className="at-center"><span className="at-spinner" /> Memuat data…</div>
        ) : visible.length === 0 ? (
          <div className="at-center">Tidak ada transaksi ditemukan.</div>
        ) : (
          <table className="at-table">
            <thead>
              <tr><th>#ID</th><th>Pembeli</th><th>Produk</th><th>Total</th><th>Bukti Bayar</th><th>Status</th><th>Ubah Status</th><th>Detail</th></tr>
            </thead>
            <tbody>
              {visible.map(t => {
                const user = userNames[t.id_user]
                return (
                  <tr key={t.id_transaksi}>
                    <td>
                      <span className="at-id">#{t.id_transaksi}</span>
                      <span className="at-date">{fmtDate(t.tanggal_pesan)}</span>
                    </td>
                    <td>
                      <span className="at-nama">{user?.nama || '—'}</span>
                      <span className="at-email">{user?.email || ''}</span>
                    </td>
                    <td>
                      <div className="at-products">
                        {(t.transaction_detail || []).map((d: { id_detail: number; product_id: string }) => (
                          <span key={d.id_detail} className="at-product">
                            {productNames[d.product_id] || `#${d.product_id}`}
                          </span>
                        ))}
                        {(t.transaction_detail || []).length === 0 && <span className="at-product" style={{ color: '#bbb' }}>—</span>}
                      </div>
                    </td>
                    <td><span className="at-amount">{fmt(t.total_harga)}</span></td>
                    <td>
                      {(t.payment_proof || []).length === 0 ? (
                        <span className="at-no-proof">Belum ada</span>
                      ) : (
                        t.payment_proof!.map(p => (
                          <a key={p.id_bukti} href={p.jalur_file_bukti} target="_blank" rel="noreferrer" className="at-proof-link">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            Lihat
                          </a>
                        ))
                      )}
                    </td>
                    <td><StatusBadge status={t.status_bayar} /></td>
                    <td>
                      <select className="at-select" value={t.status_bayar} disabled={updatingId === t.id_transaksi}
                        onChange={e => handleStatusChange(t.id_transaksi, e.target.value)}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                    </td>
                    <td><button className="at-btn-detail" onClick={() => setSelectedTrx(t)}>Lihat</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Detail */}
      {selectedTrx && (
        <div className="at-overlay" onClick={() => setSelectedTrx(null)}>
          <div className="at-modal" onClick={e => e.stopPropagation()}>
            <div className="at-modal-head">
              <span className="at-modal-title">Detail Transaksi #{selectedTrx.id_transaksi}</span>
              <button className="at-modal-close" onClick={() => setSelectedTrx(null)}>×</button>
            </div>
            <div className="at-modal-body">
              <div className="at-section">
                <div className="at-section-title">Informasi Pembeli</div>
                <div className="at-info-row"><span className="at-info-lbl">Nama</span><span>{userNames[selectedTrx.id_user]?.nama || '—'}</span></div>
                <div className="at-info-row"><span className="at-info-lbl">Email</span><span>{userNames[selectedTrx.id_user]?.email || '—'}</span></div>
                <div className="at-info-row"><span className="at-info-lbl">Tanggal</span><span>{fmtDate(selectedTrx.tanggal_pesan)}</span></div>
                <div className="at-info-row"><span className="at-info-lbl">Total</span><strong>{fmt(selectedTrx.total_harga)}</strong></div>
                <div className="at-info-row"><span className="at-info-lbl">Status</span><StatusBadge status={selectedTrx.status_bayar} /></div>
              </div>

              <div className="at-section">
                <div className="at-section-title">Produk yang Dibeli</div>
                {(selectedTrx.transaction_detail || []).length === 0 ? (
                  <p className="at-empty-note">Tidak ada detail produk.</p>
                ) : (
                  (selectedTrx.transaction_detail || []).map((d: { id_detail: number; product_id: string }) => (
                    <div key={d.id_detail} className="at-product-row">
                      <span>{productNames[d.product_id] || `Produk #${d.product_id}`}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="at-section">
                <div className="at-section-title">Bukti Pembayaran</div>
                {(selectedTrx.payment_proof || []).length === 0 ? (
                  <div className="at-no-proof-box">Belum ada bukti pembayaran yang diupload.</div>
                ) : (
                  selectedTrx.payment_proof!.map(p => (
                    <div key={p.id_bukti}>
                      <img src={p.jalur_file_bukti} alt="Bukti Bayar" className="at-proof-img" />
                      <a href={p.jalur_file_bukti} target="_blank" rel="noreferrer" className="at-proof-open">↗ Buka di tab baru / Download</a>
                    </div>
                  ))
                )}
              </div>

              <div className="at-status-form">
                <label className="at-status-lbl">Ubah Status:</label>
                <div className="at-status-row">
                  <select className="at-select at-select--lg" value={selectedTrx.status_bayar}
                    onChange={e => setSelectedTrx(prev => prev ? { ...prev, status_bayar: e.target.value } : prev)}>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                  </select>
                  <button className="at-btn-save" disabled={updatingId === selectedTrx.id_transaksi}
                    onClick={() => handleStatusChange(selectedTrx.id_transaksi, selectedTrx.status_bayar)}>
                    {updatingId === selectedTrx.id_transaksi ? 'Menyimpan…' : 'Simpan'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .at-toast { position:fixed; top:20px; right:20px; background:#16a34a; color:#fff; padding:10px 20px; border-radius:6px; font-size:0.82rem; z-index:999; box-shadow:0 4px 12px rgba(0,0,0,0.15); }
        .at-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:24px; }
        .at-stat { background:#fff; border-radius:6px; padding:16px 20px; box-shadow:0 1px 3px rgba(0,0,0,0.06); border-left:3px solid #e5e7eb; }
        .at-stat-num { font-size:1.6rem; font-weight:700; color:#0D0D0D; }
        .at-stat-num--sm { font-size:1.1rem; }
        .at-stat-lbl { font-size:0.72rem; color:#888; margin-top:2px; text-transform:uppercase; letter-spacing:0.04em; }
        .at-toolbar { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; flex-wrap:wrap; }
        .at-tabs { display:flex; gap:6px; flex-wrap:wrap; }
        .at-tab { padding:6px 14px; border:1px solid #e5e7eb; border-radius:20px; background:#fff; font-size:0.75rem; color:#666; cursor:pointer; transition:all 0.15s; font-family:inherit; display:flex; align-items:center; gap:5px; }
        .at-tab.active { background:#0D0D0D; color:#fff; border-color:#0D0D0D; }
        .at-tab-count { background:rgba(0,0,0,0.1); border-radius:20px; padding:0 6px; font-size:0.68rem; }
        .at-tab.active .at-tab-count { background:rgba(255,255,255,0.25); }
        .at-toolbar-right { display:flex; align-items:center; gap:8px; }
        .at-search-wrap { position:relative; }
        .at-search-ico { position:absolute; left:10px; top:50%; transform:translateY(-50%); color:#aaa; }
        .at-search { padding:8px 12px 8px 30px; border:1px solid #e5e7eb; border-radius:4px; font-size:0.8rem; outline:none; font-family:inherit; width:220px; transition:border-color 0.15s; }
        .at-search:focus { border-color:#0D0D0D; }
        .at-btn-refresh { display:flex; align-items:center; gap:5px; padding:8px 14px; background:#fff; border:1px solid #e5e7eb; border-radius:4px; font-size:0.77rem; color:#555; cursor:pointer; transition:all 0.15s; font-family:inherit; }
        .at-btn-refresh:hover { border-color:#0D0D0D; color:#0D0D0D; }
        .at-table-wrap { background:#fff; border-radius:6px; overflow-x:auto; box-shadow:0 1px 3px rgba(0,0,0,0.06); }
        .at-table { width:100%; border-collapse:collapse; font-size:0.8rem; }
        .at-table th { text-align:left; padding:11px 14px; font-size:0.69rem; font-weight:600; color:#888; text-transform:uppercase; letter-spacing:0.05em; border-bottom:1px solid #f0f0f0; background:#fafafa; white-space:nowrap; }
        .at-table td { padding:13px 14px; border-bottom:1px solid #f7f7f7; vertical-align:top; }
        .at-table tr:last-child td { border-bottom:none; }
        .at-table tr:hover td { background:#fafafa; }
        .at-id { display:block; font-family:monospace; font-weight:600; color:#0D0D0D; font-size:0.78rem; }
        .at-date { display:block; font-size:0.69rem; color:#bbb; margin-top:1px; }
        .at-nama { display:block; font-weight:500; color:#0D0D0D; }
        .at-email { display:block; font-size:0.71rem; color:#888; }
        .at-products { display:flex; flex-direction:column; gap:3px; }
        .at-product { font-size:0.78rem; color:#444; }
        .at-amount { font-weight:600; color:#0D0D0D; white-space:nowrap; }
        .at-proof-link { display:flex; align-items:center; gap:4px; color:#2563eb; font-size:0.75rem; text-decoration:underline; text-underline-offset:2px; }
        .at-no-proof { font-size:0.73rem; color:#bbb; }
        .at-select { padding:5px 8px; border:1px solid #e5e7eb; border-radius:4px; font-size:0.77rem; color:#0D0D0D; background:#fff; cursor:pointer; font-family:inherit; }
        .at-select:disabled { opacity:0.5; }
        .at-select--lg { flex:1; padding:8px 10px; font-size:0.84rem; }
        .at-btn-detail { padding:5px 12px; background:#f3f4f6; border:1px solid #e5e7eb; border-radius:4px; font-size:0.74rem; color:#555; cursor:pointer; transition:all 0.15s; font-family:inherit; white-space:nowrap; }
        .at-btn-detail:hover { background:#e5e7eb; color:#0D0D0D; }
        .at-center { padding:50px 0; text-align:center; color:#888; font-size:0.85rem; display:flex; align-items:center; justify-content:center; gap:8px; }
        .at-spinner { width:16px; height:16px; border:2px solid #e5e7eb; border-top-color:#0D0D0D; border-radius:50%; animation:spin 0.7s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .at-overlay { position:fixed; inset:0; background:rgba(13,13,13,0.65); z-index:500; display:flex; align-items:center; justify-content:center; padding:24px; backdrop-filter:blur(3px); }
        .at-modal { background:#fff; border-radius:8px; width:100%; max-width:560px; max-height:88vh; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 20px 60px rgba(0,0,0,0.25); }
        .at-modal-head { display:flex; justify-content:space-between; align-items:center; padding:16px 22px; border-bottom:1px solid #f0f0f0; }
        .at-modal-title { font-size:0.92rem; font-weight:600; color:#0D0D0D; }
        .at-modal-close { background:none; border:none; font-size:20px; color:#aaa; cursor:pointer; line-height:1; padding:2px 6px; border-radius:4px; transition:background 0.15s; }
        .at-modal-close:hover { background:#f3f4f6; color:#0D0D0D; }
        .at-modal-body { overflow-y:auto; padding:22px; display:flex; flex-direction:column; gap:22px; }
        .at-section { display:flex; flex-direction:column; gap:0; }
        .at-section-title { font-size:0.72rem; font-weight:600; color:#888; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:12px; }
        .at-info-row { display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #f5f5f5; font-size:0.83rem; }
        .at-info-row:last-child { border-bottom:none; }
        .at-info-lbl { color:#888; }
        .at-product-row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #f5f5f5; font-size:0.83rem; }
        .at-product-row:last-child { border-bottom:none; }
        .at-empty-note { font-size:0.8rem; color:#bbb; }
        .at-proof-img { width:100%; max-height:280px; object-fit:contain; border-radius:4px; background:#f3f4f6; }
        .at-proof-open { display:block; margin-top:8px; font-size:0.77rem; color:#2563eb; text-decoration:underline; text-underline-offset:2px; }
        .at-no-proof-box { padding:16px; background:#f9f9f9; border-radius:4px; font-size:0.8rem; color:#aaa; text-align:center; }
        .at-status-form { border-top:1px solid #f0f0f0; padding-top:18px; }
        .at-status-lbl { display:block; font-size:0.75rem; font-weight:600; color:#888; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:10px; }
        .at-status-row { display:flex; gap:8px; }
        .at-btn-save { padding:8px 20px; background:#0D0D0D; color:#fff; border:none; border-radius:4px; font-size:0.82rem; font-weight:500; cursor:pointer; transition:background 0.15s; font-family:inherit; white-space:nowrap; }
        .at-btn-save:hover:not(:disabled) { background:#333; }
        .at-btn-save:disabled { opacity:0.5; cursor:not-allowed; }
        @media (max-width:900px) { .at-stats { grid-template-columns:repeat(2,1fr); } }
        @media (max-width:600px) { .at-stats { grid-template-columns:1fr 1fr; } .at-search { width:160px; } }
      `}</style>
    </>
  )
}