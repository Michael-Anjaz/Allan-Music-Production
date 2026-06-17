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
    { href: '/admin/testimonials', label: 'Testimonials', icon: '💬' },
  ]

  return (
    <>
      <style>{`
        .admin-layout { display: flex; min-height: 100vh; }
        .admin-sidebar {
          width: 240px;
          flex-shrink: 0;
          background: var(--black);
          color: var(--white);
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0; bottom: 0; left: 0;
          overflow-y: auto;
          z-index: 50;
        }
        .sidebar-logo { padding: 28px 24px; border-bottom: 1px solid rgba(255,255,255,0.08); }
        .sidebar-logo-name { font-family: var(--font-display); font-size: 18px; font-weight: 600; color: var(--white); }
        .sidebar-logo-sub { font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase; color: rgba(255,255,255,0.4); margin-top: 4px; }
        .sidebar-nav { padding: 16px 0; flex: 1; }
        .sidebar-section-label { font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase; color: rgba(255,255,255,0.3); padding: 8px 24px; margin-top: 8px; }
        .sidebar-link { display: flex; align-items: center; gap: 12px; padding: 12px 24px; font-size: 14px; color: rgba(255,255,255,0.6); text-decoration: none; transition: all 0.15s; border-left: 2px solid transparent; }
        .sidebar-link:hover { color: var(--white); background: rgba(255,255,255,0.05); }
        .sidebar-link.active { color: var(--white); border-left-color: var(--gold); background: rgba(201,168,76,0.08); }
        .sidebar-link .icon { font-size: 16px; }
        .sidebar-footer { padding: 20px 24px; border-top: 1px solid rgba(255,255,255,0.08); }
        .sidebar-user { font-size: 12px; color: rgba(255,255,255,0.4); margin-bottom: 12px; word-break: break-all; }
        .btn-logout { width: 100%; padding: 10px; background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.6); font-family: var(--font-body); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid rgba(255,255,255,0.12); cursor: pointer; transition: all 0.2s; }
        .btn-logout:hover { background: rgba(255,255,255,0.16); color: var(--white); }
        .admin-main { margin-left: 240px; flex: 1; min-height: 100vh; background: var(--gray-100); }
        .admin-topbar { background: var(--white); border-bottom: 1px solid var(--gray-200); padding: 0 32px; height: 64px; display: flex; align-items: center; justify-content: space-between; }
        .admin-topbar-title { font-family: var(--font-display); font-size: 22px; font-weight: 500; }
        .admin-content { padding: 32px; }
        .visit-site { font-size: 12px; color: var(--gray-600); text-decoration: none; letter-spacing: 0.05em; border: 1px solid var(--gray-200); padding: 8px 16px; transition: all 0.2s; }
        .visit-site:hover { border-color: var(--black); color: var(--black); }
        @media (max-width: 768px) {
          .admin-sidebar { display: none; }
          .admin-main { margin-left: 0; }
        }
      `}</style>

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
                className={`sidebar-link ${pathname === item.href ? 'active' : ''}`}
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
              {navItems.find(n => n.href === pathname)?.label || 'Admin'}
            </div>
            <Link href="/" target="_blank" className="visit-site">↗ Visit Site</Link>
          </div>
          <div className="admin-content">
            {children}
          </div>
        </main>
      </div>
    </>
  )
}
