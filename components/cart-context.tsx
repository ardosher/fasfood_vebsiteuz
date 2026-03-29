"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { CartItem, Food } from '@/lib/types'
import { getCart, addToCart, removeFromCart, clearCart as clearCartStorage, getCartTotal, getCartItemCount } from '@/lib/cart-store'

interface CartContextType {
  cart: CartItem[]
  addItem: (food: Food) => void
  removeItem: (foodId: string) => void
  clearCart: () => void
  total: number
  itemCount: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setCart(getCart())
    setMounted(true)
  }, [])

  const addItem = useCallback((food: Food) => {
    const newCart = addToCart(food)
    setCart([...newCart])
  }, [])

  const removeItem = useCallback((foodId: string) => {
    const newCart = removeFromCart(foodId)
    setCart([...newCart])
  }, [])

  const clearCartHandler = useCallback(() => {
    clearCartStorage()
    setCart([])
  }, [])

  const total = getCartTotal(cart)
  const itemCount = mounted ? getCartItemCount(cart) : 0

  return (
    <CartContext.Provider value={{
      cart,
      addItem,
      removeItem,
      clearCart: clearCartHandler,
      total,
      itemCount
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
