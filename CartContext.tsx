'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import type { Product } from '@/lib/types'

export interface CartItem {
  product: Product
}

interface CartContextType {
  items: CartItem[]
  addToCart: (product: Product) => boolean
  removeFromCart: (productId: string) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const addToCart = useCallback((product: Product) => {
    let added = false

    setItems(prev => {
      const exists = prev.some(i => i.product.id === product.id)

      if (exists) {
        return prev
      }

      added = true
      return [...prev, { product }]
    })

    return added
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.product.id !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totalItems = items.length
  const totalPrice = items.reduce((sum, i) => sum + i.product.price, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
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