'use client'

import React, { useState, useEffect } from 'react'
import { Sparkles, Users } from 'lucide-react'
import ProductCard from './ProductCard'

interface ProductRecommendationsProps {
  productId: string
  currentProduct: any
}

export default function ProductRecommendations({ productId, currentProduct }: ProductRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [frequentlyBought, setFrequentlyBought] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecommendations()
  }, [productId])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      
      // Fetch similar products
      const recResponse = await fetch(`/api/recommendations/product/${productId}`)
      const recData = await recResponse.json()
      setRecommendations(recData.recommendations || [])

      // Fetch frequently bought together
      const freqResponse = await fetch(`/api/recommendations/frequently-bought/${productId}`)
      const freqData = await freqResponse.json()
      setFrequentlyBought(freqData.frequentlyBought || [])

    } catch (error) {
      console.error('Error fetching recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="mt-12">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-80 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (recommendations.length === 0 && frequentlyBought.length === 0) {
    return null
  }

  return (
    <div className="mt-12 space-y-12">
      {/* Similar Products */}
      {recommendations.length > 0 && (
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Sparkles size={24} className="text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">You Might Also Like</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendations.map((product) => (
              <ProductCard 
                key={product._id} 
                product={product} 
                view="grid"
              />
            ))}
          </div>
        </section>
      )}

      {/* Frequently Bought Together */}
      {frequentlyBought.length > 0 && (
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Users size={24} className="text-primary-600" />
            <h2 className="text-2xl font-bold text-gray-900">Frequently Bought Together</h2>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-6 lg:space-y-0 lg:space-x-6">
              {/* Current Product */}
              <div className="flex-1 max-w-sm">
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <img
                    src={currentProduct.images[0] || '/images/placeholder.jpg'}
                    alt={currentProduct.name}
                    className="w-full h-48 object-cover rounded mb-4"
                  />
                  <h3 className="font-semibold text-gray-900 mb-2">{currentProduct.name}</h3>
                  <p className="text-lg font-bold text-primary-600">₹{currentProduct.basePrice}</p>
                </div>
              </div>

              {/* Plus Sign */}
              <div className="flex items-center justify-center">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-600 font-bold">+</span>
                </div>
              </div>

              {/* Frequently Bought Products */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                {frequentlyBought.map((product) => (
                  <div key={product._id} className="bg-white rounded-lg border border-gray-200 p-4">
                    <img
                      src={product.images[0] || '/images/placeholder.jpg'}
                      alt={product.name}
                      className="w-full h-32 object-cover rounded mb-3"
                    />
                    <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">
                      {product.name}
                    </h3>
                    <p className="text-lg font-bold text-primary-600">₹{product.basePrice}</p>
                  </div>
                ))}
              </div>

              {/* Add All to Cart Button */}
              <div className="flex items-center justify-center">
                <button className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 font-semibold">
                  Add All to Cart
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}