'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Category {
  id: string
  name: string
  is_active: boolean
  sort_order: number
}

const EMPTY_FORM = { name: '', is_active: true, sort_order: 0 }

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const supabase = createClient()

  const load = async () => {
    const { data } = await supabase.from('categories').select('*').order('sort_order')
    setCategories(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = { name: form.name, is_active: form.is_active, sort_order: Number(form.sort_order) }
    if (editingId) {
      await supabase.from('categories').update(payload as any).eq('id', editingId)
      setMsg('Kategori berhasil diupdate!')
    } else {
      await supabase.from('categories').insert(payload as any)
      setMsg('Kategori berhasil ditambahkan!')
    }
    setSaving(false)
    setShowForm(false)
    setEditingId(null)
    setForm({ ...EMPTY_FORM })
    load()
  }

  const handleEdit = (c: Category) => {
    setEditingId(c.id)
    setForm({ name: c.name, is_active: c.is_active, sort_order: c.sort_order })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus kategori "${name}"?`)) return
    await supabase.from('categories').delete().eq('id', id)
    setMsg('Kategori dihapus.')
    load()
  }

  return (
    <div>
      {msg && (
        <div style={{ background: '#f0f9f0', border: '1px solid #c8e6c9', color: '#2e7d32', padding: '12px 16px', fontSize: 13, marginBottom: 20 }}>
          {msg} <button onClick={() => setMsg('')} style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--gray-600)' }}>{categories.length} kategori</div>
        <button onClick={() => { setEditingId(null); setForm({ ...EMPTY_FORM }); setShowForm(true) }}
          style={{ padding: '12px 24px', background: 'var(--black)', color: 'var(--white)', fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', border: 'none', cursor: 'pointer' }}>
          + Tambah Kategori
        </button>
      </div>

      {showForm && (
        <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderTop: '3px solid var(--gold)', padding: 32, marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 500, marginBottom: 24 }}>
            {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
          </div>
          <form onSubmit={handleSave}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gray-600)', marginBottom: 8 }}>Nama Kategori *</label>
              <input
                style={{ width: '100%', maxWidth: 400, padding: '12px 16px', fontFamily: 'var(--font-body)', fontSize: 14, border: '1px solid var(--gray-200)', outline: 'none' }}
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
                placeholder="Contoh: Beats / Instrumentals"
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gray-600)', marginBottom: 8 }}>Urutan Tampil</label>
              <input
                type="number"
                style={{ width: 120, padding: '12px 16px', fontFamily: 'var(--font-body)', fontSize: 14, border: '1px solid var(--gray-200)', outline: 'none' }}
                value={form.sort_order}
                onChange={e => setForm(f => ({ ...f, sort_order: Number(e.target.value) }))}
                min={0}
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
                Aktif (tampil di filter produk)
              </label>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" disabled={saving}
                style={{ padding: '12px 28px', background: 'var(--black)', color: 'var(--white)', fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', border: 'none', cursor: 'pointer' }}>
                {saving ? 'Saving...' : editingId ? 'Update' : 'Simpan'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null) }}
                style={{ padding: '12px 28px', background: 'transparent', color: 'var(--black)', fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', border: '1px solid var(--gray-400)', cursor: 'pointer' }}>
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gray-600)', fontWeight: 500, padding: '12px 20px', borderBottom: '1px solid var(--gray-200)', textAlign: 'left', background: 'var(--gray-100)' }}>Nama</th>
              <th style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gray-600)', fontWeight: 500, padding: '12px 20px', borderBottom: '1px solid var(--gray-200)', textAlign: 'left', background: 'var(--gray-100)' }}>Urutan</th>
              <th style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gray-600)', fontWeight: 500, padding: '12px 20px', borderBottom: '1px solid var(--gray-200)', textAlign: 'left', background: 'var(--gray-100)' }}>Status</th>
              <th style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gray-600)', fontWeight: 500, padding: '12px 20px', borderBottom: '1px solid var(--gray-200)', textAlign: 'left', background: 'var(--gray-100)' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading...</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Belum ada kategori.</td></tr>
            ) : categories.map(c => (
              <tr key={c.id}>
                <td style={{ padding: '14px 20px', borderBottom: '1px solid var(--gray-200)', fontWeight: 500 }}>{c.name}</td>
                <td style={{ padding: '14px 20px', borderBottom: '1px solid var(--gray-200)', color: 'var(--gray-600)' }}>{c.sort_order}</td>
                <td style={{ padding: '14px 20px', borderBottom: '1px solid var(--gray-200)' }}>
                  <span style={{ display: 'inline-block', padding: '3px 10px', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500, background: c.is_active ? '#e8f5e9' : '#fce4ec', color: c.is_active ? '#2e7d32' : '#c62828' }}>
                    {c.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ padding: '14px 20px', borderBottom: '1px solid var(--gray-200)' }}>
                  <button onClick={() => handleEdit(c)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '6px 12px', color: 'var(--gray-600)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Edit</button>
                  <button onClick={() => handleDelete(c.id, c.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '6px 12px', color: 'var(--gray-600)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}