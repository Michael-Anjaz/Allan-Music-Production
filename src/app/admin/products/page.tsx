'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Product } from '@/lib/types'
import { PRODUCT_CATEGORIES } from '@/lib/types'

const EMPTY_FORM = {
  name: '',
  category: 'Beats / Instrumentals',
  price: 0,
  description: '',
  emoji: '🎵',
  is_active: true,
  image_url: '',
  preview_audio_url: '',
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<{id: string, name: string}[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingAudio, setUploadingAudio] = useState(false)
  const [msg, setMsg] = useState('')
  const supabase = createClient()

  const load = async () => {
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    setProducts(data || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order').then(({ data }) => {
      setCategories(data || [])
    })
  }, [])

  const handleEdit = (p: Product) => {
  setEditingId(p.id)

  setForm({
    name: p.name,
    category: p.category,
    price: p.price,
    description: p.description,
    emoji: p.emoji,
    is_active: p.is_active,
    image_url: p.image_url || '',
    preview_audio_url: p.preview_audio_url || '',
  })

  setShowForm(true)

  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

  const handleNew = () => {
    setEditingId(null)
    setForm({ ...EMPTY_FORM })
    setShowForm(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    const ext = file.name.split('.').pop()
    const filename = `products/${Date.now()}.${ext}`
    const { data, error } = await supabase.storage.from('media').upload(filename, file, { upsert: true })
    if (error) { setMsg('Upload gagal: ' + error.message); setUploadingImage(false); return }
    const { data: urlData } = supabase.storage.from('media').getPublicUrl(filename)
    setForm(f => ({ ...f, image_url: urlData.publicUrl }))
    setUploadingImage(false)
    setMsg('Gambar berhasil diupload!')
  }

  const handleAudioUpload = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0]

  if (!file) return

  setUploadingAudio(true)

  const ext = file.name.split('.').pop()

  const filename = `previews/${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from('media')
    .upload(filename, file, {
      upsert: true,
    })

  if (error) {
    setMsg('Upload audio gagal: ' + error.message)
    setUploadingAudio(false)
    return
  }

  const { data } = supabase.storage
    .from('media')
    .getPublicUrl(filename)

  setForm((f) => ({
    ...f,
    preview_audio_url: data.publicUrl,
  }))

  setUploadingAudio(false)
  setMsg('Audio preview berhasil diupload!')
}

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
    name: form.name,
    category: form.category,
    price: Number(form.price),
    description: form.description,
    emoji: form.emoji,
    is_active: form.is_active,

    image_url: form.image_url || null,
    preview_audio_url: form.preview_audio_url || null,

    updated_at: new Date().toISOString(),
  }
    if (editingId) {
      await supabase.from('products').update(payload as any).eq('id', editingId)
      setMsg('Produk berhasil diupdate!')
    } else {
      await supabase.from('products').insert(payload as any)
      setMsg('Produk berhasil ditambahkan!')
    }
    setSaving(false)
    setShowForm(false)
    setEditingId(null)
    load()
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus produk "${name}"?`)) return
    await supabase.from('products').delete().eq('id', id)
    setMsg('Produk dihapus.')
    load()
  }

  const handleToggleActive = async (p: Product) => {
    await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id)
    load()
  }

  const fmt = (n: number) => 'Rp ' + n.toLocaleString('id-ID')

  return (
    <>
      <style>{`
        .page-actions { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        .btn-add { display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px; background: var(--black); color: var(--white); font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; border: none; cursor: pointer; transition: background 0.2s; }
        .btn-add:hover { background: #333; }
        .form-card { background: var(--white); border: 1px solid var(--gray-200); padding: 32px; margin-bottom: 32px; border-top: 3px solid var(--gold); }
        .form-title { font-family: var(--font-display); font-size: 24px; font-weight: 500; margin-bottom: 24px; }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .form-group { margin-bottom: 20px; }
        .form-group.full { grid-column: 1 / -1; }
        .form-label { display: block; font-size: 11px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gray-600); margin-bottom: 8px; }
        .form-input, .form-select, .form-textarea { width: 100%; padding: 12px 16px; font-family: var(--font-body); font-size: 14px; border: 1px solid var(--gray-200); background: var(--white); color: var(--black); outline: none; transition: border-color 0.2s; }
        .form-input:focus, .form-select:focus, .form-textarea:focus { border-color: var(--black); }
        .form-textarea { min-height: 100px; resize: vertical; }
        .form-actions { display: flex; gap: 12px; margin-top: 8px; }
        .btn-save { padding: 12px 28px; background: var(--black); color: var(--white); font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; border: none; cursor: pointer; }
        .btn-save:disabled { opacity: 0.5; }
        .btn-cancel { padding: 12px 28px; background: transparent; color: var(--black); font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid var(--gray-400); cursor: pointer; }
        .image-preview { margin-top: 12px; }
        .image-preview img { max-width: 200px; max-height: 140px; object-fit: cover; border: 1px solid var(--gray-200); }
        .msg-bar { background: #f0f9f0; border: 1px solid #c8e6c9; color: #2e7d32; padding: 12px 16px; font-size: 13px; margin-bottom: 20px; }

        /* TABLE */
        .products-table-wrap { background: var(--white); border: 1px solid var(--gray-200); }
        .table { width: 100%; border-collapse: collapse; }
        .table th { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--gray-600); font-weight: 500; padding: 12px 20px; border-bottom: 1px solid var(--gray-200); text-align: left; background: var(--gray-100); }
        .table td { padding: 14px 20px; border-bottom: 1px solid var(--gray-200); font-size: 14px; vertical-align: middle; }
        .table tr:last-child td { border-bottom: none; }
        .status-badge { display: inline-block; padding: 3px 10px; font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; font-weight: 500; cursor: pointer; border: none; font-family: var(--font-body); }
        .status-active { background: #e8f5e9; color: #2e7d32; }
        .status-inactive { background: #fce4ec; color: #c62828; }
        .action-btn { background: none; border: none; cursor: pointer; font-size: 13px; padding: 6px 12px; color: var(--gray-600); transition: color 0.2s; letter-spacing: 0.05em; text-transform: uppercase; }
        .action-btn:hover { color: var(--black); }
        .action-btn.delete:hover { color: #cc0000; }
        .product-emoji { font-size: 24px; width: 40px; height: 40px; background: var(--gray-100); display: flex; align-items: center; justify-content: center; }
        .product-img-thumb { width: 40px; height: 40px; object-fit: cover; }
        @media (max-width: 768px) { .form-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div>
        {msg && <div className="msg-bar">{msg} <button onClick={() => setMsg('')} style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button></div>}

        <div className="page-actions">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--gray-600)' }}>
            {products.length} produk
          </div>
          <button className="btn-add" onClick={handleNew}>+ Tambah Produk</button>
        </div>

        {showForm && (
          <div className="form-card">
            <div className="form-title">{editingId ? 'Edit Produk' : 'Tambah Produk Baru'}</div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Nama Produk *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Dark Trap Vol. 1" />
                </div>
                <div className="form-group">
                  <label className="form-label">Kategori *</label>
                  <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Harga (Rp) *</label>
                  <input type="number" className="form-input" value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} required min={0} />
                </div>
                <div className="form-group">
                  <label className="form-label">Emoji / Icon</label>
                  <input className="form-input" value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} placeholder="🎵" maxLength={4} />
                </div>
                <div className="form-group full">
                  <label className="form-label">Deskripsi</label>
                  <textarea className="form-textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Deskripsi produk..." />
                </div>
                  <div className="form-group full">
                    <label className="form-label">Upload Audio Preview</label>

                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      style={{ marginBottom: 8 }}
                    />

                    {uploadingAudio && (
                      <div
                        style={{
                          fontSize: 13,
                          color: 'var(--gray-600)',
                        }}
                      >
                        Uploading audio...
                      </div>
                    )}

                    {form.preview_audio_url && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: 16,
                          border: '1px solid var(--gray-200)',
                          background: 'var(--gray-100)',
                        }}
                      >
                        <audio
                          controls
                          style={{
                            width: '100%',
                          }}
                        >
                          <source
                            src={form.preview_audio_url}
                            type="audio/mpeg"
                          />
                        </audio>

                        <div
                          style={{
                            fontSize: 12,
                            color: 'var(--gray-600)',
                            marginTop: 8,
                          }}
                        >
                          Audio preview terpilih ✓
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="form-group full">
                    <label className="form-label">Upload Gambar</label>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ marginBottom: 8 }}
                    />

                    {uploadingImage && (
                      <div
                        style={{
                          fontSize: 13,
                          color: 'var(--gray-600)',
                        }}
                      >
                        Uploading gambar...
                      </div>
                    )}

                    {form.image_url && (
                      <div className="image-preview">
                        <img
                          src={form.image_url}
                          alt="preview"
                        />

                        <div
                          style={{
                            fontSize: 12,
                            color: 'var(--gray-600)',
                            marginTop: 4,
                          }}
                        >
                          Gambar terpilih ✓
                        </div>
                      </div>
                    )}
                  </div>
                  
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
                    Aktif (tampil di website)
                  </label>
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-save" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Produk' : 'Simpan Produk'}</button>
                <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); setEditingId(null) }}>Batal</button>
              </div>
            </form>
          </div>
        )}

        <div className="products-table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Belum ada produk. Tambahkan sekarang!</td></tr>
              ) : products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {p.image_url ? (
                        <img src={p.image_url} className="product-img-thumb" alt={p.name} />
                      ) : (
                        <div className="product-emoji">{p.emoji}</div>
                      )}
                      <span style={{ fontWeight: 500 }}>{p.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--gray-600)', fontSize: 13 }}>{p.category}</td>
                  <td style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>Rp {p.price.toLocaleString('id-ID')}</td>
                  <td>
                    <button
                      className={`status-badge ${p.is_active ? 'status-active' : 'status-inactive'}`}
                      onClick={() => handleToggleActive(p)}
                      title="Klik untuk toggle status"
                    >
                      {p.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td>
                    <button className="action-btn" onClick={() => handleEdit(p)}>Edit</button>
                    <Link 
                      href={`/admin/products/${p.id}`}
                      className="action-btn"
                      style={{ textDecoration: 'none', display: 'inline-block' }}
                    >
                      Edit Detail
                    </Link>
                    <button className="action-btn delete" onClick={() => handleDelete(p.id, p.name)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}