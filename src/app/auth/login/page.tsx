'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function LoginContent() {
  const [form, setForm] = useState({ email: '', kata_sandi: '' })
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [successToast, setSuccessToast] = useState(false)
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.kata_sandi,
      })

      if (authError) {
        if (authError.message.includes('Email not confirmed')) {
          setError('❌ Email belum dikonfirmasi. Buka Supabase → Authentication → Providers → Email → matikan toggle "Confirm email" → Save.')
        } else if (authError.message.includes('Invalid') || authError.message.includes('invalid')) {
          setError('❌ Email atau kata sandi salah. Coba daftar ulang.')
        } else {
          setError('❌ ' + authError.message)
        }
        setLoading(false)
        return
      }

      if (data?.session) {
        setSuccessToast(true)
        setTimeout(() => { window.location.replace(redirect) }, 1500)
      } else {
        setError('Session tidak ditemukan. Coba lagi.')
        setLoading(false)
      }
    } catch (err: any) {
      setError('Terjadi kesalahan: ' + err.message)
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setGoogleLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirect)}`,
      },
    })
    if (error) {
      setError('Gagal login dengan Google: ' + error.message)
      setGoogleLoading(false)
    }
  }

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(16px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">Allan <span>Music</span></div>
            <div className="auth-tagline">Production — Masuk untuk melanjutkan</div>
          </div>

          <div className="auth-body">
            <div className="auth-title">Masuk</div>

            {error && <div className="error-msg" style={{ lineHeight: 1.6 }}>{error}</div>}

            <button className="btn-google" onClick={handleGoogle} disabled={googleLoading || loading}>
              {googleLoading ? (
                <span>Menghubungkan ke Google...</span>
              ) : (
                <>
                  <svg className="google-icon" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Lanjutkan dengan Google
                </>
              )}
            </button>

            <div className="divider-or"><span>atau masuk dengan email</span></div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="email@contoh.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required autoComplete="email" />
              </div>
              <div className="form-group">
                <label className="form-label">Kata Sandi</label>
                <input className="form-input" type="password" placeholder="••••••••"
                  value={form.kata_sandi} onChange={e => setForm(f => ({ ...f, kata_sandi: e.target.value }))}
                  required autoComplete="current-password" />
              </div>
              <button type="submit" className="btn-submit" disabled={loading || googleLoading}>
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div className="auth-footer">
              Belum punya akun?{' '}
              <Link href={`/auth/register?redirect=${encodeURIComponent(redirect)}`}>Daftar sekarang</Link>
            </div>
          </div>
        </div>
      </div>

      {successToast && (
        <div style={{
          position: 'fixed', bottom: 32, left: '50%',
          transform: 'translateX(-50%)',
          background: '#1a1a1a', color: '#fff',
          padding: '14px 28px', fontSize: 14,
          display: 'flex', alignItems: 'center', gap: 10,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          zIndex: 999, whiteSpace: 'nowrap',
          animation: 'slideUp 0.3s ease',
        }}>
          ✅ Login berhasil! Mengalihkan...
        </div>
      )}
    </>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-body">
            <div className="auth-title">Memuat...</div>
          </div>
        </div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  )
}