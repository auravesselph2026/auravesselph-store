'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { MAX_QTY_PER_LINE } from '@/lib/catalog'
import type { CartItem } from '@/lib/types'

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  isOpen: boolean
  setOpen: (open: boolean) => void
  addItem: (item: CartItem) => void
  setQuantity: (key: string, quantity: number) => void
  removeItem: (key: string) => void
  replaceWith: (item: CartItem) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function cartKey(item: Pick<CartItem, 'productId' | 'color' | 'size'>) {
  return `${item.productId}|${item.color}|${item.size}`
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setOpen] = useState(false)

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => {
      const key = cartKey(item)
      const existing = prev.find((i) => cartKey(i) === key)
      if (!existing) return [...prev, item]
      return prev.map((i) =>
        cartKey(i) === key
          ? { ...i, quantity: Math.min(MAX_QTY_PER_LINE, i.quantity + item.quantity) }
          : i,
      )
    })
  }, [])

  const setQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) =>
        cartKey(i) === key
          ? { ...i, quantity: Math.max(1, Math.min(MAX_QTY_PER_LINE, quantity)) }
          : i,
      ),
    )
  }, [])

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => cartKey(i) !== key))
  }, [])

  const replaceWith = useCallback((item: CartItem) => setItems([item]), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.price * i.quantity, 0),
      isOpen,
      setOpen,
      addItem,
      setQuantity,
      removeItem,
      replaceWith,
      clear,
    }),
    [items, isOpen, addItem, setQuantity, removeItem, replaceWith, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
