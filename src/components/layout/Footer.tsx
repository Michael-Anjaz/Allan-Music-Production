import Link from 'next/link'

export default function Footer() {
  return (
      <footer className="footer">
        <div className="footer-logo">Allan Music Production</div>
        <div className="footer-links">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/about">About Us</Link>
        </div>
        <div className="footer-copy">© {new Date().getFullYear()} Allan Music Production. All rights reserved.</div>
      </footer>
  )
}
