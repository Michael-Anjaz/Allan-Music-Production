import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from '@/lib/CartContext'

export const metadata: Metadata = {
  title: 'Allan Music Production',
  description: 'Premium beats, sample packs, dan layanan produksi musik profesional.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  )
}
