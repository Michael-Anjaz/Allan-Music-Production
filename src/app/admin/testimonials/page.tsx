'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Testimonial } from '@/lib/types'

const EMPTY_FORM = { name: '', role: '', quote: '', is_active: true, sort_order: 0, photo_url: '' }

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [msg, setMsg] = useState('')
  const supabase = createClient()

  const load = async () => {
    const { data } = await supabase.from('testimonials').select('*').order('sort_order').order('created_at', { ascending: false })
    setTestimonials(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleEdit = (t: Testimonial) => {
    setEditingId(t.id)
    setForm({ name: t.name, role: t.role, quote: t.quote, is_active: t.is_active, sort_order: t.sort_order, photo_url: t.photo_url || '' })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPhoto(true)
    const ext = file.name.split('.').pop()
    const filename = `testimonials/${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('media').upload(filename, file, { upsert: true })
    if (error) { setMsg('Upload gagal: ' + error.message); setUploadingPhoto(false); return }
    const { data } = supabase.storage.from('media').getPublicUrl(filename)
    setForm(f => ({ ...f, photo_url: data.publicUrl }))
    setUploadingPhoto(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name,
      role: form.role,
      quote: form.quote,
      is_active: form.is_active,
      sort_order: Number(form.sort_order),
      photo_url: form.photo_url || null,
    }
    if (editingId) {
      await supabase.from('testimonials').update(payload as any).eq('id', editingId)
      setMsg('Testimoni berhasil diupdate!')
    } else {
      await supabase.from('testimonials').insert(payload as any)
      setMsg('Testimoni berhasil ditambahkan!')
    }
    setSaving(false)
    setShowForm(false)
    setEditingId(null)
    load()
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus testimoni dari "${name}"?`)) return
    await supabase.from('testimonials').delete().eq('id', id)
    setMsg('Testimoni dihapus.')
    load()
  }

  return (
    <>
      <style>{`
        .page-actions { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        .btn-add { display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px; background: var(--black); color: var(--white); font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; border: none; cursor: pointer; }
        .form-card { background: var(--white); border: 1px solid var(--gray-200); padding: 32px; margin-bottom: 32px; border-top: 3px solid var(--gold); }
        .form-title { font-family: var(--font-display); font-size: 24px; font-weight: 500; margin-bottom: 24px; }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .form-group { margin-bottom: 20px; }
        .form-group.full { grid-column: 1 / -1; }
        .form-label { display: block; font-size: 11px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gray-600); margin-bottom: 8px; }
        .form-input, .form-textarea { width: 100%; padding: 12px 16px; font-family: var(--font-body); font-size: 14px; border: 1px solid var(--gray-200); background: var(--white); color: var(--black); outline: none; transition: border-color 0.2s; }
        .form-input:focus, .form-textarea:focus { border-color: var(--black); }
        .form-textarea { min-height: 80px; resize: vertical; }
        .form-actions { display: flex; gap: 12px; margin-top: 8px; }
        .btn-save { padding: 12px 28px; background: var(--black); color: var(--white); font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; border: none; cursor: pointer; }
        .btn-cancel { padding: 12px 28px; background: transparent; color: var(--black); font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid var(--gray-400); cursor: pointer; }
        .msg-bar { background: #f0f9f0; border: 1px solid #c8e6c9; color: #2e7d32; padding: 12px 16px; font-size: 13px; margin-bottom: 20px; }

        .testimoni-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
        .testimoni-admin-card { background: var(--white); border: 1px solid var(--gray-200); overflow: hidden; position: relative; }
        .testimoni-admin-card.inactive { opacity: 0.5; }
        .card-photo { width: 100%; aspect-ratio: 3/2; background: linear-gradient(160deg, #C9A84C 0%, #3D2C08 100%); display: flex; align-items: center; justify-content: center; font-size: 48px; position: relative; overflow: hidden; }
        .card-photo img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
        .card-info { padding: 16px 20px; }
        .card-name { font-family: var(--font-display); font-size: 18px; font-weight: 600; margin-bottom: 2px; }
        .card-role { font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold); margin-bottom: 10px; }
        .card-quote { font-size: 13px; color: var(--gray-600); line-height: 1.6; font-style: italic; margin-bottom: 16px; }
        .card-actions { display: flex; gap: 8px; }
        .card-btn { padding: 6px 14px; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; font-family: var(--font-body); border: 1px solid var(--gray-200); background: var(--white); color: var(--gray-600); transition: all 0.2s; }
        .card-btn:hover { border-color: var(--black); color: var(--black); }
        .card-btn.delete:hover { border-color: #cc0000; color: #cc0000; }
        .status-badge { display: inline-block; padding: 3px 10px; font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; font-weight: 500; margin-bottom: 8px; }
        .status-active { background: #e8f5e9; color: #2e7d32; }
        .status-inactive { background: #fce4ec; color: #c62828; }
        .image-preview img { max-width: 120px; max-height: 120px; object-fit: cover; border: 1px solid var(--gray-200); margin-top: 8px; }
        @media (max-width: 768px) { .form-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div>
        {msg && <div className="msg-bar">{msg} <button onClick={() => setMsg('')} style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button></div>}

        <div className="page-actions">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--gray-600)' }}>{testimonials.length} testimoni</div>
          <button className="btn-add" onClick={() => { setEditingId(null); setForm({ ...EMPTY_FORM }); setShowForm(true) }}>+ Tambah Testimoni</button>
        </div>

        {showForm && (
          <div className="form-card">
            <div className="form-title">{editingId ? 'Edit Testimoni' : 'Tambah Testimoni Baru'}</div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Nama *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Nama klien" />
                </div>
                <div className="form-group">
                  <label className="form-label">Role / Profesi</label>
                  <input className="form-input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} placeholder="Singer & Songwriter" />
                </div>
                <div className="form-group full">
                  <label className="form-label">Kutipan / Quote *</label>
                  <textarea className="form-textarea" value={form.quote} onChange={e => setForm(f => ({ ...f, quote: e.target.value }))} required placeholder="Pendapat mereka tentang layanan kamu..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Urutan Tampil</label>
                  <input type="number" className="form-input" value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: Number(e.target.value) }))} min={0} />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14, marginTop: 4 }}>
                    <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
                    Aktif (tampil di website)
                  </label>
                </div>
                <div className="form-group full">
                  <label className="form-label">Upload Foto</label>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} />
                  {uploadingPhoto && <div style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 8 }}>Uploading...</div>}
                  {form.photo_url && (
                    <div className="image-preview">
                      <img src={form.photo_url} alt="preview" />
                    </div>
                  )}
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-save" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Testimoni' : 'Simpan Testimoni'}</button>
                <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); setEditingId(null) }}>Batal</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading...</div>
        ) : testimonials.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Belum ada testimoni.</div>
        ) : (
          <div className="testimoni-grid">
            {testimonials.map(t => (
              <div key={t.id} className={`testimoni-admin-card ${!t.is_active ? 'inactive' : ''}`}>
                <div className="card-photo">
                  {t.photo_url ? <img src={t.photo_url} alt={t.name} /> : <span>👤</span>}
                </div>
                <div className="card-info">
                  <span className={`status-badge ${t.is_active ? 'status-active' : 'status-inactive'}`}>{t.is_active ? 'Active' : 'Inactive'}</span>
                  <div className="card-name">{t.name}</div>
                  <div className="card-role">{t.role}</div>
                  <div className="card-quote">"{t.quote}"</div>
                  <div className="card-actions">
                    <button className="card-btn" onClick={() => handleEdit(t)}>Edit</button>
                    <button className="card-btn delete" onClick={() => handleDelete(t.id, t.name)}>Hapus</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
