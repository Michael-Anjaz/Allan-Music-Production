'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function CallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const [status, setStatus] = useState('Memproses login...')
  const supabase = createClient()
  const hasRun = useRef(false) // cegah exchangeCodeForSession dipanggil 2x (StrictMode/remount)

  useEffect(() => {
    if (hasRun.current) return
    hasRun.current = true

    const handleCallback = async () => {
      try {
        const code = new URLSearchParams(window.location.search).get('code')
        const hashParams = new URLSearchParams(window.location.hash.replace('#', ''))
        const accessToken = hashParams.get('access_token')

        // Kalau session sudah ada (misal effect ini sempat jalan sebelumnya,
        // atau kode sudah pernah ditukar), jangan tukar kode lagi
        const { data: existingSessionData } = await supabase.auth.getSession()

        if (existingSessionData.session) {
          // sudah login, lewati proses exchange
        } else if (code) {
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

        // Kalau ternyata session sudah berhasil terbentuk (mis. exchange
        // pertama sukses tapi ada error susulan), jangan tampilkan error,
        // langsung arahkan user masuk seperti biasa
        const { data: fallbackSession } = await supabase.auth.getSession()
        if (fallbackSession.session) {
          setStatus('Login berhasil! Mengarahkan...')
          router.push(redirect)
          router.refresh()
          return
        }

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