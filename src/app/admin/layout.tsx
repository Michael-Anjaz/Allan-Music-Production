'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [userEmail, setUserEmail] = useState('')
  const [checking, setChecking] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (pathname === '/admin/login') { setChecking(false); return }

    const checkAccess = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) { router.replace('/admin/login'); return }

      const { data: profile, error } = await supabase
        .from('user')
        .select('peran')
        .eq('id_user', user.id)
        .single()

      if (error || profile?.peran !== 'admin') {
        await supabase.auth.signOut()
        router.replace('/admin/login')
        return
      }

      setUserEmail(user.email || '')
      setIsAdmin(true)
      setChecking(false)
    }

    checkAccess()
  }, [pathname])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  if (pathname === '/admin/login') return <>{children}</>

  // Tampilkan loading polos selagi role diverifikasi — jangan render
  // konten admin sebelum yakin user ini benar-benar admin.
  if (checking || !isAdmin) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gray-600)' }}>
        Memeriksa akses...
      </div>
    )
  }

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/admin/products', label: 'Products', icon: '🎵' },
    { href: '/admin/categories', label: 'Categories', icon: '🏷️' },
    { href: '/admin/licenses', label: 'Licenses', icon: '🔑' },
    { href: '/admin/transactions', label: 'Transactions', icon: '💳' },
    { href: '/admin/testimonials', label: 'Testimonials', icon: '💬' },
  ]

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-name">Allan Music</div>
          <div className="sidebar-logo-sub">Admin Panel</div>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Menu</div>
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${pathname.startsWith(item.href) ? 'active' : ''}`}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">{userEmail}</div>
          <button className="btn-logout" onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div className="admin-topbar-title">
            {navItems.find(n => pathname.startsWith(n.href))?.label || 'Admin'}
          </div>
          <Link href="/" target="_blank" className="visit-site">↗ Visit Site</Link>
        </div>
        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  )
}