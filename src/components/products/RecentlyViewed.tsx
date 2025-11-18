'use client'

import React from 'react'
import Link from 'next/link'
import { Eye, X } from 'lucide-react'
import { useRecentlyViewed } from '@/context/RecentlyViewedContext'

export default function RecentlyViewed() {
  const { recentlyViewed, clearRecentlyViewed } = useRecentlyViewed()

  if (recentlyViewed.length === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <Eye size={20} className="text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900">Recently Viewed</h2>
        </div>
        
        <button
          onClick={clearRecentlyViewed}
          className="text-gray-400 hover:text-gray-600 text-sm flex items-center"
        >
          <X size={16} className="mr-1" />
          Clear
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {recentlyViewed.map((product) => (
          <Link
            key={product._id}
            href={`/products/${product.slug}`}
            className="group"
          >
            <div className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow">
              <div className="aspect-square mb-2 overflow-hidden rounded">
                <img
                  src={product.images[0] || '/images/placeholder.jpg'}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              
              <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
                {product.name}
              </h3>
              
              <p className="text-sm font-semibold text-primary-600">
                ₹{product.basePrice}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}