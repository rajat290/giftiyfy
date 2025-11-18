'use client'

import React, { useState } from 'react'
import { Star, ThumbsUp, ThumbsDown, CheckCircle } from 'lucide-react'

interface Review {
  _id: string
  user: {
    firstName: string
    lastName: string
  }
  rating: number
  title?: string
  comment: string
  images: string[]
  isVerified: boolean
  helpful: number
  notHelpful: number
  createdAt: string
}

interface ReviewListProps {
  reviews: Review[]
  productId: string
}

export default function ReviewList({ reviews, productId }: ReviewListProps) {
  const [helpfulVotes, setHelpfulVotes] = useState<Set<string>>(new Set())

  const handleHelpful = async (reviewId: string, action: 'helpful' | 'not_helpful') => {
    if (helpfulVotes.has(`${reviewId}-${action}`)) return

    try {
      await fetch(`/api/reviews/${reviewId}/helpful`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action })
      })

      setHelpfulVotes(prev => new Set(prev).add(`${reviewId}-${action}`))
    } catch (error) {
      console.error('Error updating helpfulness:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8">
        <Star size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
        <p className="text-gray-600">Be the first to review this product</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {reviews.map((review) => (
        <div key={review._id} className="border-b border-gray-200 pb-6 last:border-b-0">
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={`${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                {review.isVerified && (
                  <div className="flex items-center text-green-600 text-sm">
                    <CheckCircle size={14} className="mr-1" />
                    Verified Purchase
                  </div>
                )}
              </div>
              
              {review.title && (
                <h4 className="font-semibold text-gray-900">{review.title}</h4>
              )}
              
              <p className="text-gray-600 text-sm">
                By {review.user.firstName} {review.user.lastName} • {formatDate(review.createdAt)}
              </p>
            </div>
          </div>

          <p className="text-gray-700 mb-4">{review.comment}</p>

          {/* Review Images */}
          {review.images.length > 0 && (
            <div className="flex space-x-2 mb-4">
              {review.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt="Review image"
                  className="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80"
                  onClick={() => window.open(image, '_blank')}
                />
              ))}
            </div>
          )}

          {/* Helpful Actions */}
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>Was this helpful?</span>
            <button
              onClick={() => handleHelpful(review._id, 'helpful')}
              disabled={helpfulVotes.has(`${review._id}-helpful`)}
              className={`flex items-center space-x-1 ${
                helpfulVotes.has(`${review._id}-helpful`) 
                  ? 'text-primary-600' 
                  : 'hover:text-gray-700'
              }`}
            >
              <ThumbsUp size={14} />
              <span>({review.helpful})</span>
            </button>
            <button
              onClick={() => handleHelpful(review._id, 'not_helpful')}
              disabled={helpfulVotes.has(`${review._id}-not_helpful`)}
              className={`flex items-center space-x-1 ${
                helpfulVotes.has(`${review._id}-not_helpful`)
                  ? 'text-primary-600'
                  : 'hover:text-gray-700'
              }`}
            >
              <ThumbsDown size={14} />
              <span>({review.notHelpful})</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}