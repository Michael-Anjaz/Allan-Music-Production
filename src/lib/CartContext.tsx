'use client'

import { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react'
import type { Product, LicenseOption } from '@/lib/types'

export interface CartItem {
  product: Product
  license: LicenseOption | null
}

interface CartContextType {
  items: CartItem[]
  addToCart: (product: Product, license?: LicenseOption | null) => boolean
  setItemLicense: (productId: string, license: LicenseOption | null) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
}

const CartContext = createContext<CartContextType | null>(null)

// Satu-satunya tempat cart disimpan: state di sini (sumber kebenaran),
// di-mirror ke localStorage supaya isi cart nggak hilang saat refresh.
const CART_STORAGE_KEY = 'allan_music_cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const hydrated = useRef(false)

  // Load dari localStorage sekali saat pertama mount (client only)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY)
      if (saved) setItems(JSON.parse(saved))
    } catch {
      // localStorage tidak tersedia / data korup — mulai dari cart kosong
    } finally {
      hydrated.current = true
    }
  }, [])

  // Simpan ke localStorage setiap kali items berubah (setelah hydration awal)
  useEffect(() => {
    if (!hydrated.current) return
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // abaikan kalau localStorage penuh/diblokir
    }
  }, [items])

  const addToCart = useCallback((product: Product, license: LicenseOption | null = null) => {
    let added = false

    setItems(prev => {
      const exists = prev.some(i => i.product.id === product.id)
      if (exists) return prev
      added = true
      return [...prev, { product, license }]
    })

    return added
  }, [])

  const setItemLicense = useCallback((productId: string, license: LicenseOption | null) => {
    setItems(prev => prev.map(i => i.product.id === productId ? { ...i, license } : i))
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.product.id !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totalItems = items.length
  const totalPrice = items.reduce((sum, i) => sum + i.product.price + (i.license?.price || 0), 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        setItemLicense,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)

  if (!ctx) {
    throw new Error('useCart must be used within CartProvider')
  }

  return ctx
}