'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCart } from '@/lib/CartContext'
import CartDrawer from '@/components/ui/CartDrawer'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const { totalItems } = useCart()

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
    <>
      <style>{`
        .cart-icon-btn {
          position: relative;
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: inherit;
          transition: opacity 0.2s;
          flex-shrink: 0;
        }
        .cart-icon-btn:hover { opacity: 0.7; }
        .cart-icon-svg {
          width: 22px;
          height: 22px;
          stroke: currentColor;
          fill: none;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .cart-badge {
          position: absolute;
          top: 0px;
          right: 0px;
          background: var(--gold);
          color: #0D0D0D;
          font-size: 10px;
          font-weight: 700;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          pointer-events: none;
        }
      `}</style>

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

        {/* KANAN */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 'auto' }}>
          <ul className={`nav-links ${menuOpen ? 'open' : ''}`} style={{ color: dark ? '#FAFAF8' : '' }}>
            <li><Link href="/" onClick={() => setMenuOpen(false)} style={{ color: dark ? '#FAFAF8' : '' }}>Home</Link></li>
            <li><Link href="/products" onClick={() => setMenuOpen(false)} style={{ color: dark ? '#FAFAF8' : '' }}>Products</Link></li>
            <li><Link href="/about" onClick={() => setMenuOpen(false)} style={{ color: dark ? '#FAFAF8' : '' }}>About Us</Link></li>
          </ul>

          {/* Cart Icon */}
          <button
            className="cart-icon-btn"
            onClick={() => setCartOpen(true)}
            aria-label="Buka keranjang belanja"
            style={{ color: dark ? '#FAFAF8' : '#0D0D0D' }}
          >
            <svg className="cart-icon-svg" viewBox="0 0 24 24">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {totalItems > 0 && (
              <span className="cart-badge">{totalItems > 9 ? '9+' : totalItems}</span>
            )}
          </button>

          {/* Dark Mode Toggle */}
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

      {/* Cart Drawer */}
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  )
}
