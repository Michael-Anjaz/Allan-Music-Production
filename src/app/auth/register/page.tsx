'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function RegisterPage() {
  const [form, setForm] = useState({ nama: '', email: '', kata_sandi: '', konfirmasi: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (form.kata_sandi.length < 6) {
      setError('Kata sandi minimal 6 karakter.')
      return
    }
    if (form.kata_sandi !== form.konfirmasi) {
      setError('Konfirmasi kata sandi tidak cocok.')
      return
    }

    setLoading(true)

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.kata_sandi,
      options: { data: { full_name: form.nama } },
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (authData.user) {
      await supabase.from('user').insert({
        id_user: authData.user.id,
        nama: form.nama,
        email: form.email,
        kata_sandi: '***',
        peran: 'user',
      } as any)
    }

    setLoading(false)
    setSuccess(true)
  }

  if (success) {
    return (
      <div className="auth-page">
        <div className="success-box-auth">
          <div className="success-icon-auth">✅</div>
          <div className="success-title-auth">Pendaftaran Berhasil!</div>
          <div className="success-msg-auth">
            Akun Anda telah berhasil dibuat. Silakan cek email untuk konfirmasi,
            lalu masuk ke akun Anda.
          </div>
          <Link href="/auth/login" className="btn-login-link">Masuk Sekarang</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">Allan <span>Music</span></div>
          <div className="auth-tagline">Production — Buat akun baru</div>
        </div>

        <div className="auth-body">
          <div className="auth-title">Daftar Akun</div>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Nama Lengkap</label>
              <input
                className="form-input"
                type="text"
                placeholder="Nama Anda"
                value={form.nama}
                onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="email@contoh.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
                autoComplete="email"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Kata Sandi</label>
              <input
                className="form-input"
                type="password"
                placeholder="Min. 6 karakter"
                value={form.kata_sandi}
                onChange={e => setForm(f => ({ ...f, kata_sandi: e.target.value }))}
                required
                minLength={6}
                autoComplete="new-password"
              />
              <div className="hint">Minimal 6 karakter</div>
            </div>
            <div className="form-group">
              <label className="form-label">Konfirmasi Kata Sandi</label>
              <input
                className="form-input"
                type="password"
                placeholder="Ulangi kata sandi"
                value={form.konfirmasi}
                onChange={e => setForm(f => ({ ...f, konfirmasi: e.target.value }))}
                required
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Mendaftarkan...' : 'Buat Akun'}
            </button>
          </form>

          <div className="auth-footer">
            Sudah punya akun?{' '}
            <Link href={`/auth/login?redirect=${encodeURIComponent(redirect)}`}>Masuk</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
