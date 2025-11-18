import React, { useState } from 'react'
import Link from 'next/link'
import { Star, Truck, Heart, Eye } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { useAuth } from '@/context/AuthContext'
import QuickViewModal from './QuickViewModal'

interface ProductCardProps {
  product: {
    _id: string
    name: string
    slug: string
    description: string
    basePrice: number
    images: string[]
    category: {
      name: string
      slug: string
    }
    variants: any[]
    deliveryType: string
  }
  view: 'grid' | 'list'
}

const ProductCard: React.FC<ProductCardProps> = ({ product, view }) => {
  const { addToCart } = useCart()

  // Quick View Modal State
  const [showQuickView, setShowQuickView] = useState(false)

  // Auth + Wishlist
  const { user } = useAuth()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()

  // Add to Cart Handler
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    addToCart({
      product: {
        _id: product._id,
        name: product.name,
        basePrice: product.basePrice,
        images: product.images
      },
      selectedVariant: product.variants[0]?.options[0]
        ? {
            name: product.variants[0].name,
            option: product.variants[0].options[0].value,
            price: product.variants[0].options[0].price
          }
        : undefined,
      selectedAddons: [],
      quantity: 1
    })
  }

  // Wishlist Handler
  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      console.log('User not logged in')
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

  // -----------------------------------------------------------
  // LIST VIEW
  // -----------------------------------------------------------
  if (view === 'list') {
    return (
      <div className="flex bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
        <Link href={`/products/${product.slug}`} className="flex-1">
          <div className="flex">
            {/* Image + Wishlist */}
            <div className="relative w-48 h-48 flex-shrink-0">
              <img
                src={product.images[0] || '/images/placeholder.jpg'}
                alt={product.name}
                className="w-full h-full object-cover rounded-l-lg"
              />

              {/* Wishlist Button */}
              <button
                onClick={handleWishlistToggle}
                className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${
                  isInWishlist(product._id)
                    ? 'bg-red-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Heart
                  size={16}
                  className={isInWishlist(product._id) ? 'fill-current' : ''}
                />
              </button>
            </div>

            <div className="flex-1 p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{product.basePrice}
                  </p>

                  {product.deliveryType === 'same_day' && (
                    <div className="flex items-center text-green-600 text-sm mt-1">
                      <Truck size={14} className="mr-1" />
                      Same Day Delivery
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 capitalize">
                  {product.category.name}
                </span>

                <Button onClick={handleAddToCart} size="sm">
                  Add to Cart
                </Button>
              </div>
            </div>
          </div>
        </Link>

        {/* Quick View Modal */}
        {showQuickView && (
          <QuickViewModal
            product={product}
            isOpen={showQuickView}
            onClose={() => setShowQuickView(false)}
          />
        )}
      </div>
    )
  }

  // -----------------------------------------------------------
  // GRID VIEW
  // -----------------------------------------------------------
  return (
    <>
      <Link href={`/products/${product.slug}`}>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden group">
          {/* Image Container */}
          <div className="relative h-48 overflow-hidden group">
            <img
              src={product.images[0] || '/images/placeholder.jpg'}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />

            {/* Wishlist Button */}
            <button
              onClick={handleWishlistToggle}
              className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${
                isInWishlist(product._id)
                  ? 'bg-red-500 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Heart
                size={16}
                className={isInWishlist(product._id) ? 'fill-current' : ''}
              />
            </button>

            {/* Quick View Button */}
            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setShowQuickView(true)
              }}
              className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100"
            >
              <div className="bg-white rounded-full p-3 shadow-lg">
                <Eye size={20} className="text-gray-700" />
              </div>
            </button>

            {/* Delivery Badge */}
            {product.deliveryType === 'same_day' && (
              <div className="absolute top-2 left-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center">
                <Truck size={12} className="mr-1" />
                Same Day
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-gray-900 line-clamp-2 flex-1">
                {product.name}
              </h3>
            </div>

            <p className="text-gray-600 text-sm mb-3 line-clamp-2">
              {product.description}
            </p>

            <div className="flex justify-between items-center">
              <p className="text-lg font-bold text-gray-900">
                ₹{product.basePrice}
              </p>

              <Button
                onClick={handleAddToCart}
                size="sm"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                Add to Cart
              </Button>
            </div>

            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-500 capitalize">
                {product.category.name}
              </span>

              <div className="flex items-center text-xs text-gray-500">
                <Star size={12} className="fill-yellow-400 text-yellow-400 mr-1" />
                <span>4.5</span>
              </div>
            </div>
          </div>
        </div>
      </Link>

      {/* Quick View Modal */}
      {showQuickView && (
        <QuickViewModal
          product={product}
          isOpen={showQuickView}
          onClose={() => setShowQuickView(false)}
        />
      )}
    </>
  )
}

export default ProductCard
