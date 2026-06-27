'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface License {
  id_lisensi: number
  jenis_lisensi: string
  harga_lisensi: number
}

interface ProductLicense {
  id_prod_lisensi: number
  id_product: number
  id_lisensi: number
  product?: { judul_musik: string }
  license?: { jenis_lisensi: string; harga_lisensi: number }
}

const EMPTY_FORM = { jenis_lisensi: '', harga_lisensi: 0 }
const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')

export default function AdminLicensesPage() {
  const [licenses, setLicenses] = useState<License[]>([])
  const [productLicenses, setProductLicenses] = useState<ProductLicense[]>([])
  const [products, setProducts] = useState<{ id_product: number; judul_musik: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'licenses' | 'assignments'>('licenses')

  // License form
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  // Assignment form
  const [assignForm, setAssignForm] = useState({ id_product: '', id_lisensi: '' })
  const [showAssignForm, setShowAssignForm] = useState(false)
  const [savingAssign, setSavingAssign] = useState(false)

  const supabase = createClient()

  const load = async () => {
    setLoading(true)
    const [{ data: lic }, { data: pl }, { data: prod }] = await Promise.all([
      supabase.from('license').select('*').order('id_lisensi'),
      supabase.from('product_license').select('*, product:id_product(judul_musik), license:id_lisensi(jenis_lisensi, harga_lisensi)').order('id_prod_lisensi'),
      supabase.from('product').select('id_product, judul_musik').order('judul_musik'),
    ])
    setLicenses(lic || [])
    setProductLicenses(pl || [])
    setProducts(prod || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = { jenis_lisensi: form.jenis_lisensi, harga_lisensi: Number(form.harga_lisensi) }
    if (editingId) {
      await supabase.from('license').update(payload).eq('id_lisensi', editingId)
      setMsg('Lisensi berhasil diupdate!')
    } else {
      await supabase.from('license').insert(payload as any)
      setMsg('Lisensi berhasil ditambahkan!')
    }
    setSaving(false)
    setShowForm(false)
    setEditingId(null)
    setForm({ ...EMPTY_FORM })
    load()
    setTimeout(() => setMsg(''), 3000)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus lisensi ini?')) return
    await supabase.from('license').delete().eq('id_lisensi', id)
    setMsg('Lisensi dihapus.')
    load()
    setTimeout(() => setMsg(''), 3000)
  }

  const handleEdit = (l: License) => {
    setEditingId(l.id_lisensi)
    setForm({ jenis_lisensi: l.jenis_lisensi, harga_lisensi: l.harga_lisensi })
    setShowForm(true)
  }

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingAssign(true)
    await supabase.from('product_license').insert({
      id_product: Number(assignForm.id_product),
      id_lisensi: Number(assignForm.id_lisensi),
    } as any)
    setMsg('Lisensi berhasil ditambahkan ke produk!')
    setSavingAssign(false)
    setShowAssignForm(false)
    setAssignForm({ id_product: '', id_lisensi: '' })
    load()
    setTimeout(() => setMsg(''), 3000)
  }

  const handleRemoveAssign = async (id: number) => {
    if (!confirm('Hapus penugasan lisensi ini?')) return
    await supabase.from('product_license').delete().eq('id_prod_lisensi', id)
    load()
  }

  return (
    <>

      {msg && <div className="msg-banner">{msg}</div>}

      <div className="tab-bar">
        <button className={`tab-btn ${tab === 'licenses' ? 'active' : ''}`} onClick={() => setTab('licenses')}>
          🏷️ Jenis Lisensi
        </button>
        <button className={`tab-btn ${tab === 'assignments' ? 'active' : ''}`} onClick={() => setTab('assignments')}>
          🔗 Penugasan ke Produk
        </button>
      </div>

      {/* ── TAB: LICENSES ── */}
      {tab === 'licenses' && (
        <div className="card">
          {showForm && (
            <div className="card-form">
              <form onSubmit={handleSave}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Jenis Lisensi *</label>
                    <input
                      className="form-input"
                      placeholder="Contoh: Basic, Premium, Exclusive..."
                      value={form.jenis_lisensi}
                      onChange={e => setForm(f => ({ ...f, jenis_lisensi: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Harga Lisensi (Rp) *</label>
                    <input
                      className="form-input"
                      type="number"
                      min={0}
                      placeholder="0"
                      value={form.harga_lisensi}
                      onChange={e => setForm(f => ({ ...f, harga_lisensi: Number(e.target.value) }))}
                      required
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-save" disabled={saving}>
                    {saving ? 'Menyimpan...' : editingId ? 'Update Lisensi' : 'Tambah Lisensi'}
                  </button>
                  <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); setEditingId(null); setForm({ ...EMPTY_FORM }) }}>
                    Batal
                  </button>
                </div>
              </form>
            </div>
          )}

          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--gray-600)' }}>{licenses.length} jenis lisensi</span>
            {!showForm && (
              <button className="btn-add" onClick={() => { setShowForm(true); setEditingId(null); setForm({ ...EMPTY_FORM }) }}>
                + Tambah Lisensi
              </button>
            )}
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--gray-600)' }}>Memuat...</div>
          ) : licenses.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--gray-600)' }}>Belum ada lisensi. Tambahkan jenis lisensi pertama Anda.</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Jenis Lisensi</th>
                  <th>Harga</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {licenses.map(l => (
                  <tr key={l.id_lisensi}>
                    <td style={{ color: 'var(--gray-600)', fontSize: 12 }}>{l.id_lisensi}</td>
                    <td style={{ fontWeight: 500 }}>{l.jenis_lisensi}</td>
                    <td style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>{fmt(l.harga_lisensi)}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-edit" onClick={() => handleEdit(l)}>Edit</button>
                        <button className="btn-del" onClick={() => handleDelete(l.id_lisensi)}>Hapus</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── TAB: ASSIGNMENTS ── */}
      {tab === 'assignments' && (
        <div className="card">
          {showAssignForm && (
            <div className="card-form">
              <form onSubmit={handleAssign}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Produk *</label>
                    <select
                      className="form-input"
                      value={assignForm.id_product}
                      onChange={e => setAssignForm(f => ({ ...f, id_product: e.target.value }))}
                      required
                    >
                      <option value="">-- Pilih Produk --</option>
                      {products.map(p => (
                        <option key={p.id_product} value={p.id_product}>{p.judul_musik}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Jenis Lisensi *</label>
                    <select
                      className="form-input"
                      value={assignForm.id_lisensi}
                      onChange={e => setAssignForm(f => ({ ...f, id_lisensi: e.target.value }))}
                      required
                    >
                      <option value="">-- Pilih Lisensi --</option>
                      {licenses.map(l => (
                        <option key={l.id_lisensi} value={l.id_lisensi}>{l.jenis_lisensi} — {fmt(l.harga_lisensi)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-save" disabled={savingAssign}>
                    {savingAssign ? 'Menyimpan...' : 'Tambah Penugasan'}
                  </button>
                  <button type="button" className="btn-cancel" onClick={() => setShowAssignForm(false)}>Batal</button>
                </div>
              </form>
            </div>
          )}

          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--gray-600)' }}>{productLicenses.length} penugasan</span>
            {!showAssignForm && (
              <button className="btn-add" onClick={() => setShowAssignForm(true)}>+ Tambah Penugasan</button>
            )}
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--gray-600)' }}>Memuat...</div>
          ) : productLicenses.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--gray-600)' }}>Belum ada penugasan lisensi ke produk.</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Jenis Lisensi</th>
                  <th>Harga Lisensi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {productLicenses.map(pl => (
                  <tr key={pl.id_prod_lisensi}>
                    <td style={{ fontWeight: 500 }}>{pl.product?.judul_musik || `#${pl.id_product}`}</td>
                    <td>{pl.license?.jenis_lisensi || `#${pl.id_lisensi}`}</td>
                    <td style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>{fmt(pl.license?.harga_lisensi || 0)}</td>
                    <td>
                      <button className="btn-del" onClick={() => handleRemoveAssign(pl.id_prod_lisensi)}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  )
}
