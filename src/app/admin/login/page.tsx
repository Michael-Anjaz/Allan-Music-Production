'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault()
  setLoading(true)
  setError('')
  
  console.log('Trying login with:', email)
  console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
  console.log('Has key:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  console.log('Result:', { data, error })


    if (error) {
      setError('Email atau password salah.')
      setLoading(false)
    } else {
      console.log('Login berhasil, redirecting...')
      setTimeout(() => {
        window.location.replace('/admin/dashboard')
      }, 500)
    }
  }

  return (
    <>
      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--black);
          padding: 24px;
        }
        .login-box {
          background: var(--white);
          width: 100%;
          max-width: 420px;
          padding: 48px 40px;
        }
        .login-logo {
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .login-subtitle {
          font-size: 13px;
          color: var(--gray-600);
          margin-bottom: 40px;
          letter-spacing: 0.05em;
        }
        .form-group { margin-bottom: 20px; }
        .form-label { display: block; font-size: 11px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gray-600); margin-bottom: 8px; }
        .form-input { width: 100%; padding: 12px 16px; font-family: var(--font-body); font-size: 14px; border: 1px solid var(--gray-200); background: var(--white); color: var(--black); outline: none; transition: border-color 0.2s; }
        .form-input:focus { border-color: var(--black); }
        .btn-submit { width: 100%; padding: 14px; background: var(--black); color: var(--white); font-family: var(--font-body); font-size: 13px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; border: none; cursor: pointer; transition: background 0.2s; margin-top: 8px; }
        .btn-submit:hover { background: #333; }
        .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }
        .error-msg { background: #fff0f0; border: 1px solid #ffcccc; color: #cc0000; padding: 12px 16px; font-size: 13px; margin-bottom: 16px; }
        .back-link { display: block; text-align: center; margin-top: 20px; font-size: 12px; color: var(--gray-600); text-decoration: none; letter-spacing: 0.05em; }
        .back-link:hover { color: var(--black); }
      `}</style>

      <div className="login-page">
        <div className="login-box">
          <div className="login-logo">Allan Music</div>
          <div className="login-subtitle">Admin Dashboard — Sign In</div>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <a href="/" className="back-link">← Kembali ke Website</a>
        </div>
      </div>
    </>
  )
}
