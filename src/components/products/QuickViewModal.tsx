'use client'

import React, { useState } from 'react'
import { X, Star, Truck, Heart, ShoppingBag } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { useAuth } from '@/context/AuthContext'

interface QuickViewModalProps {
  product: any
  isOpen: boolean
  onClose: () => void
}

export default function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariants, setSelectedVariants] = useState<{[key: string]: string}>({})
  const [selectedAddons, setSelectedAddons] = useState<string[]>([])
  const [quantity, setQuantity] = useState(1)
  
  const { addToCart } = useCart()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const { user } = useAuth()

  if (!isOpen || !product) return null

  const handleAddToCart = () => {
    const variantData = Object.entries(selectedVariants).map(([name, value]) => {
      const variant = product.variants.find((v: any) => v.name === name)
      const option = variant?.options.find((opt: any) => opt.value === value)
      return {
        name,
        option: value,
        price: option?.price || 0
      }
    })

    const addonData = product.addons
      .filter((addon: any) => selectedAddons.includes(addon.name) && addon.isActive)
      .map((addon: any) => ({
        name: addon.name,
        price: addon.price
      }))

    addToCart({
      product: {
        _id: product._id,
        name: product.name,
        basePrice: product.basePrice,
        images: product.images
      },
      selectedVariant: variantData[0],
      selectedAddons: addonData,
      quantity
    })

    onClose()
  }

  const handleWishlistToggle = async () => {
    if (!user) {
      // Redirect to login or show login modal
      return
    }

    try {
      if (isInWishlist(product._id)) {
        await removeFromWishlist(product._id)
      } else {
        await addToWishlist(product._id)
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error)
    }
  }

  const getCurrentPrice = () => {
    let total = product.basePrice

    product.variants.forEach((variant: any) => {
      const selectedOption = variant.options.find(
        (opt: any) => opt.value === selectedVariants[variant.name]
      )
      if (selectedOption) {
        total += selectedOption.price
      }
    })

    product.addons.forEach((addon: any) => {
      if (selectedAddons.includes(addon.name) && addon.isActive) {
        total += addon.price
      }
    })

    return total * quantity
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex flex-col lg:flex-row">
          {/* Product Images */}
          <div className="lg:w-1/2 p-6">
            <div className="mb-4">
              <img
                src={product.images[selectedImage] || '/images/placeholder.jpg'}
                alt={product.name}
                className="w-full h-80 object-cover rounded-lg"
              />
            </div>
            
            {product.images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {product.images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-16 h-16 border-2 rounded-lg overflow-hidden ${
                      selectedImage === index ? 'border-primary-600' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="lg:w-1/2 p-6 border-l border-gray-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h2>
                <div className="flex items-center space-x-4 mb-2">
                  <div className="flex items-center text-yellow-400">
                    <Star className="fill-current" size={16} />
                    <Star className="fill-current" size={16} />
                    <Star className="fill-current" size={16} />
                    <Star className="fill-current" size={16} />
                    <Star className="fill-current" size={16} />
                    <span className="ml-2 text-gray-600 text-sm">4.5 (128)</span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-6">
              <span className="text-3xl font-bold text-gray-900">₹{getCurrentPrice()}</span>
            </div>

            <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>

            {/* Variants */}
            {product.variants.map((variant: any, index: number) => (
              <div key={index} className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {variant.name}
                </label>
                <div className="flex flex-wrap gap-2">
                  {variant.options.map((option: any, optIndex: number) => (
                    <button
                      key={optIndex}
                      onClick={() => setSelectedVariants(prev => ({
                        ...prev,
                        [variant.name]: option.value
                      }))}
                      className={`px-3 py-2 border rounded-lg text-sm font-medium transition-colors ${
                        selectedVariants[variant.name] === option.value
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-300 text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      {option.value} {option.price > 0 && `(+₹${option.price})`}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <div className="flex items-center space-x-3">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    className="px-4 py-2 text-gray-600 hover:text-gray-700"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 border-l border-r border-gray-300">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(prev => prev + 1)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-700"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 mb-4">
              <Button onClick={handleAddToCart} className="flex-1">
                <ShoppingBag size={20} className="mr-2" />
                Add to Cart
              </Button>
              
              <Button
                variant="outline"
                onClick={handleWishlistToggle}
                className={isInWishlist(product._id) ? 'text-red-600 border-red-600' : ''}
              >
                <Heart 
                  size={20} 
                  className={isInWishlist(product._id) ? 'fill-current' : ''} 
                />
              </Button>
            </div>

            {/* Delivery Info */}
            <div className="border-t border-gray-200 pt-4 space-y-2 text-sm text-gray-600">
              <div className="flex items-center">
                <Truck size={16} className="mr-2" />
                {product.deliveryType === 'same_day' ? 'Same Day Delivery Available' : 'Standard Delivery'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}