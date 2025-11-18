'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

interface RecentlyViewedContextType {
  recentlyViewed: any[]
  addToRecentlyViewed: (product: any) => void
  clearRecentlyViewed: () => void
}

const RecentlyViewedContext = createContext<RecentlyViewedContextType | undefined>(undefined)

export const RecentlyViewedProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([])

  useEffect(() => {
    // Load from localStorage on mount
    const saved = localStorage.getItem('recentlyViewed')
    if (saved) {
      try {
        setRecentlyViewed(JSON.parse(saved))
      } catch (error) {
        console.error('Error loading recently viewed:', error)
      }
    }
  }, [])

  const addToRecentlyViewed = (product: any) => {
    setRecentlyViewed(prev => {
      // Remove if already exists (to avoid duplicates)
      const filtered = prev.filter(p => p._id !== product._id)
      // Add to beginning and limit to 10 items
      const updated = [product, ...filtered].slice(0, 10)
      
      // Save to localStorage
      localStorage.setItem('recentlyViewed', JSON.stringify(updated))
      
      return updated
    })
  }

  const clearRecentlyViewed = () => {
    setRecentlyViewed([])
    localStorage.removeItem('recentlyViewed')
  }

  return (
    <RecentlyViewedContext.Provider value={{
      recentlyViewed,
      addToRecentlyViewed,
      clearRecentlyViewed
    }}>
      {children}
    </RecentlyViewedContext.Provider>
  )
}

export const useRecentlyViewed = () => {
  const context = useContext(RecentlyViewedContext)
  if (context === undefined) {
    throw new Error('useRecentlyViewed must be used within a RecentlyViewedProvider')
  }
  return context
}