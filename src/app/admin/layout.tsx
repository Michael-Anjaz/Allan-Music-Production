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

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUserEmail(data.user.email || '')
    })
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  if (pathname === '/admin/login') return <>{children}</>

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