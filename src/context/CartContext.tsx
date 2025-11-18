'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

interface CartItem {
  id: string
  product: any
  selectedVariant?: {
    name: string
    option: string
    price: number
  }
  selectedAddons: Array<{
    name: string
    price: number
  }>
  quantity: number
}

interface CartContextType {
  cartItems: CartItem[]
  addToCart: (item: Omit<CartItem, 'id'>) => void
  removeFromCart: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  getCartTotal: () => number
  getCartCount: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      setCartItems(JSON.parse(savedCart))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems))
  }, [cartItems])

 const addToCart = (item: Omit<CartItem, 'id'>) => {
  setCartItems(prev => {
    // Check if item already exists with same product, variant, and addons
    const existingItemIndex = prev.findIndex(prevItem => 
      prevItem.product._id === item.product._id &&
      JSON.stringify(prevItem.selectedVariant) === JSON.stringify(item.selectedVariant) &&
      JSON.stringify(prevItem.selectedAddons) === JSON.stringify(item.selectedAddons)
    )

    if (existingItemIndex > -1) {
      // Update quantity if item exists
      const updatedItems = [...prev]
      updatedItems[existingItemIndex].quantity += item.quantity
      return updatedItems
    } else {
      // Add new item
      const newItem: CartItem = {
        ...item,
        id: Math.random().toString(36).substr(2, 9)
      }
      return [...prev, newItem]
    }
  })
}

  const removeFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }
    setCartItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, quantity } : item
      )
    )
  }

  const clearCart = () => {
    setCartItems([])
  }

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const variantPrice = item.selectedVariant?.price || 0
      const addonsPrice = item.selectedAddons.reduce((sum, addon) => sum + addon.price, 0)
      const itemPrice = (item.product.basePrice + variantPrice + addonsPrice) * item.quantity
      return total + itemPrice
    }, 0)
  }

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0)
  }

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartTotal,
      getCartCount
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}