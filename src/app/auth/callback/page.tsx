'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function CallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const [status, setStatus] = useState('Memproses login...')
  const supabase = createClient()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = new URLSearchParams(window.location.search).get('code')
        const hashParams = new URLSearchParams(window.location.hash.replace('#', ''))
        const accessToken = hashParams.get('access_token')

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) throw error
        } else if (accessToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: hashParams.get('refresh_token') || '',
          })
        }

        let session = null
        for (let i = 0; i < 5; i++) {
          const { data } = await supabase.auth.getSession()
          if (data.session) { session = data.session; break }
          await new Promise(r => setTimeout(r, 500))
        }

        if (!session) {
          setStatus('Sesi tidak ditemukan. Kembali ke login...')
          setTimeout(() => router.push('/auth/login'), 2000)
          return
        }

        const { data: existingUser } = await supabase
          .from('user')
          .select('id_user')
          .eq('id_user', session.user.id)
          .single()

        if (!existingUser) {
          await supabase.from('user').insert({
            id_user: session.user.id,
            nama: session.user.user_metadata?.full_name
              || session.user.email?.split('@')[0]
              || 'User',
            email: session.user.email,
            kata_sandi: '***',
            peran: 'user',
          } as any)
        }

        setStatus('Login berhasil! Mengarahkan...')
        router.push(redirect)
        router.refresh()

      } catch (err: any) {
        console.error('Callback error:', err)
        setStatus('Terjadi kesalahan. Kembali ke login...')
        setTimeout(() => router.push('/auth/login'), 2000)
      }
    }

    handleCallback()
  }, [])

  return (
    <div className="spinner-page">
      <div className="spinner" />
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>{status}</div>
      <div style={{ fontSize: 13, color: 'var(--gray-600)' }}>Mohon tunggu sebentar...</div>
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="spinner-page">
        <div className="spinner" />
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>Memproses login...</div>
        <div style={{ fontSize: 13, color: 'var(--gray-600)' }}>Mohon tunggu sebentar...</div>
      </div>
    }>
      <CallbackContent />
    </Suspense>
  )
}