'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { TrendingUp } from 'lucide-react'
import ProductCard from '@/components/products/ProductCard'

export default function PersonalizedRecommendations() {
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchPersonalizedRecommendations()
    } else {
      setLoading(false)
    }
  }, [user])

  const fetchPersonalizedRecommendations = async () => {
    try {
      const response = await fetch(`/api/recommendations/personalized/${user?.id}`)
      const data = await response.json()
      setRecommendations(data.recommendations || [])
    } catch (error) {
      console.error('Error fetching personalized recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user || recommendations.length === 0) {
    return null
  }

  if (loading) {
    return (
      <section className="py-12 bg-gray-50">
        <div className="container-custom">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-80 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12 bg-gray-50">
      <div className="container-custom">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <TrendingUp size={28} className="text-primary-600" />
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Recommended For You</h2>
              <p className="text-gray-600">Based on your shopping preferences</p>
            </div>
          </div>
          
          <Link 
            href="/products?sort=recommended"
            className="text-primary-600 hover:text-primary-700 font-semibold"
          >
            View All
          </Link>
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
      </div>
    </section>
  )
}