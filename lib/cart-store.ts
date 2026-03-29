"use client"

import { Food, CartItem } from './types'

const CART_KEY = 'food-order-cart'

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return []
  const stored = localStorage.getItem(CART_KEY)
  return stored ? JSON.parse(stored) : []
}

export function saveCart(cart: CartItem[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(CART_KEY, JSON.stringify(cart))
}

export function addToCart(food: Food): CartItem[] {
  const cart = getCart()
  const existingIndex = cart.findIndex(item => item.food.id === food.id)
  
  if (existingIndex >= 0) {
    cart[existingIndex].quantity += 1
  } else {
    cart.push({ food, quantity: 1 })
  }
  
  saveCart(cart)
  return cart
}

export function removeFromCart(foodId: string): CartItem[] {
  const cart = getCart()
  const existingIndex = cart.findIndex(item => item.food.id === foodId)
  
  if (existingIndex >= 0) {
    if (cart[existingIndex].quantity > 1) {
      cart[existingIndex].quantity -= 1
    } else {
      cart.splice(existingIndex, 1)
    }
  }
  
  saveCart(cart)
  return cart
}

export function clearCart(): CartItem[] {
  saveCart([])
  return []
}

export function getCartTotal(cart: CartItem[]): number {
  return cart.reduce((total, item) => total + (item.food.price * item.quantity), 0)
}

export function getCartItemCount(cart: CartItem[]): number {
  return cart.reduce((count, item) => count + item.quantity, 0)
}
