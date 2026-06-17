'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const toggleDark = () => {
    setDark(!dark)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>

      {/* KIRI: Logo */}
     <Link href="/" className="nav-logo">
        <img 
  src="/logo.png" 
  alt="Logo" 
  style={{ 
    height: 40, 
    width: 40, 
    borderRadius: '50%',
    objectFit: 'cover'
  }} 
/>
        <span style={{ color: dark ? '#FAFAF8' : '#000000' }}>Allan Music Production</span>
      </Link>

      {/* KANAN: Dark toggle + hamburger */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 'auto' }}>
        <ul className={`nav-links ${menuOpen ? 'open' : ''}`} style={{ color: dark ? '#FAFAF8' : '' }}>
          <li><Link href="/" onClick={() => setMenuOpen(false)} style={{ color: dark ? '#FAFAF8' : '' }}>Home</Link></li>
          <li><Link href="/products" onClick={() => setMenuOpen(false)} style={{ color: dark ? '#FAFAF8' : '' }}>Products</Link></li>
          <li><Link href="/about" onClick={() => setMenuOpen(false)} style={{ color: dark ? '#FAFAF8' : '' }}>About Us</Link></li>
        </ul>
        <button
          onClick={toggleDark}
          style={{
            width: 48,
            height: 26,
            borderRadius: 999,
            border: 'none',
            cursor: 'pointer',
            background: dark ? 'var(--gold)' : 'var(--gray-200)',
            position: 'relative',
            transition: 'background 0.3s',
            flexShrink: 0,
          }}
          aria-label="Toggle dark mode"
        >
          <span style={{
            position: 'absolute',
            top: 3,
            left: dark ? 25 : 3,
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: dark ? '#0D0D0D' : '#fff',
            transition: 'left 0.3s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 11,
            boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
          }}>
            {dark ? '🌙' : '☀️'}
          </span>
        </button>

        <button className="nav-hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>
      </div>

    </nav>
  )
}