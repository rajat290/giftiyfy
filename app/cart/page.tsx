'use client'

import React from 'react'
import Link from 'next/link'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, getCartCount } = useCart()
  const { user } = useAuth()

  if (cartItems.length === 0) {
    return (
      <div className="container-custom py-16">
        <div className="text-center max-w-md mx-auto">
          <ShoppingBag size={64} className="mx-auto text-gray-400 mb-6" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
          <p className="text-gray-600 mb-8">
            Looks like you haven't added any items to your cart yet.
          </p>
          <Link href="/products">
            <Button size="lg">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container-custom py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart ({getCartCount()} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Product Image */}
                <div className="flex-shrink-0 w-24 h-24">
                  <img
                    src={item.product.images[0] || '/images/placeholder.jpg'}
                    alt={item.product.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>

                {/* Product Info */}
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">
                        {item.product.name}
                      </h3>
                      
                      {/* Variant */}
                      {item.selectedVariant && (
                        <p className="text-sm text-gray-600 mt-1">
                          {item.selectedVariant.name}: {item.selectedVariant.option}
                          {item.selectedVariant.price > 0 && (
                            <span> (+₹{item.selectedVariant.price})</span>
                          )}
                        </p>
                      )}

                      {/* Addons */}
                      {item.selectedAddons.length > 0 && (
                        <div className="mt-1">
                          <p className="text-sm text-gray-600">Add-ons:</p>
                          <ul className="text-sm text-gray-600">
                            {item.selectedAddons.map((addon, index) => (
                              <li key={index}>
                                • {addon.name} (+₹{addon.price})
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">
                        ₹{(item.product.basePrice + 
                            (item.selectedVariant?.price || 0) + 
                            item.selectedAddons.reduce((sum, addon) => sum + addon.price, 0)) * 
                            item.quantity}
                      </p>
                      <p className="text-sm text-gray-600">
                        ₹{(item.product.basePrice + 
                            (item.selectedVariant?.price || 0) + 
                            item.selectedAddons.reduce((sum, addon) => sum + addon.price, 0))} each
                      </p>
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex justify-between items-center mt-4">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 border border-gray-300 rounded-full flex items-center justify-center hover:bg-gray-50"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 border border-gray-300 rounded-full flex items-center justify-center hover:bg-gray-50"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-600 hover:text-red-700 flex items-center space-x-1"
                    >
                      <Trash2 size={16} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span>Subtotal ({getCartCount()} items)</span>
                <span>₹{getCartTotal()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Delivery Charge</span>
                <span>₹{getCartTotal() > 999 ? 'Free' : '99'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Taxes (18% GST)</span>
                <span>₹{(getCartTotal() * 0.18).toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>
                    ₹{(getCartTotal() + (getCartTotal() > 999 ? 0 : 99) + (getCartTotal() * 0.18)).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {user ? (
              <Link href="/checkout" className="block w-full">
                <Button className="w-full" size="lg">
                  Proceed to Checkout
                  <ArrowRight size={20} className="ml-2" />
                </Button>
              </Link>
            ) : (
              <div className="space-y-3">
                <Link href="/login">
                  <Button className="w-full" size="lg">
                    Login to Checkout
                  </Button>
                </Link>
                <p className="text-sm text-gray-600 text-center">
                  Please login to proceed with your order
                </p>
              </div>
            )}

            <Link href="/products" className="block mt-4">
              <Button variant="outline" className="w-full">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}