'use client'

import React, { useState, useEffect } from 'react'
import { Filter, X, Star } from 'lucide-react'
import Button from '@/components/ui/Button'

interface FilterOptions {
  occasions: string[]
  flavors: string[] 
  colors: string[]
}

interface ProductFiltersProps {
  filters: any
  onFilterChange: (key: string, value: any) => void
  onClearFilters: () => void
}

export default function ProductFilters({ filters, onFilterChange, onClearFilters }: ProductFiltersProps) {
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    occasions: [],
    flavors: [],
    colors: []
  })
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  useEffect(() => {
    fetchFilterOptions()
  }, [])

  const fetchFilterOptions = async () => {
    try {
      // Get filter options from products API
      const response = await fetch('/api/products?limit=1')
      const data = await response.json()
      setFilterOptions(data.filterOptions || { occasions: [], flavors: [], colors: [] })
    } catch (error) {
      console.error('Error fetching filter options:', error)
    }
  }

  const hasActiveFilters = Object.values(filters).some((value: any) => 
    value !== '' && value !== undefined && value !== null
  )

  const FilterSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="border-b border-gray-200 pb-6">
      <h3 className="font-semibold text-gray-900 mb-4">{title}</h3>
      {children}
    </div>
  )

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Price Range */}
      <FilterSection title="Price Range">
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice || ''}
              onChange={(e) => onFilterChange('minPrice', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <span className="text-gray-500">to</span>
            <input
              type="number"
              placeholder="Max" 
              value={filters.maxPrice || ''}
              onChange={(e) => onFilterChange('maxPrice', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection title="Customer Rating">
        <div className="space-y-2">
          {[4, 3, 2, 1].map((rating) => (
            <label key={rating} className="flex items-center">
              <input
                type="radio"
                name="rating"
                checked={filters.rating === rating.toString()}
                onChange={() => onFilterChange('rating', rating.toString())}
                className="text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-2 flex items-center text-sm text-gray-700">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={`${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                  />
                ))}
                <span className="ml-1">& Up</span>
              </span>
            </label>
          ))}
          <button
            onClick={() => onFilterChange('rating', '')}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Clear rating
          </button>
        </div>
      </FilterSection>

      {/* Occasion */}
      {filterOptions.occasions.length > 0 && (
        <FilterSection title="Occasion">
          <div className="space-y-2">
            {filterOptions.occasions.map((occasion) => (
              <label key={occasion} className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.occasion === occasion}
                  onChange={(e) => onFilterChange('occasion', e.target.checked ? occasion : '')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700 capitalize">{occasion}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Flavor */}
      {filterOptions.flavors.length > 0 && (
        <FilterSection title="Flavor">
          <div className="space-y-2">
            {filterOptions.flavors.map((flavor) => (
              <label key={flavor} className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.flavor === flavor}
                  onChange={(e) => onFilterChange('flavor', e.target.checked ? flavor : '')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700 capitalize">{flavor}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Color */}
      {filterOptions.colors.length > 0 && (
        <FilterSection title="Color">
          <div className="space-y-2">
            {filterOptions.colors.map((color) => (
              <label key={color} className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.color === color}
                  onChange={(e) => onFilterChange('color', e.target.checked ? color : '')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700 capitalize">{color}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Delivery Type */}
      <FilterSection title="Delivery">
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.deliveryType === 'same_day'}
              onChange={(e) => onFilterChange('deliveryType', e.target.checked ? 'same_day' : '')}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="ml-2 text-sm text-gray-700">Same Day Delivery</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.inStock === 'true'}
              onChange={(e) => onFilterChange('inStock', e.target.checked ? 'true' : '')}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="ml-2 text-sm text-gray-700">In Stock Only</span>
          </label>
        </div>
      </FilterSection>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button variant="outline" onClick={onClearFilters} className="w-full">
          <X size={16} className="mr-2" />
          Clear All Filters
        </Button>
      )}
    </div>
  )

  return (
    <>
      {/* Mobile Filter Button */}
      <div className="lg:hidden mb-4">
        <Button
          variant="outline"
          onClick={() => setShowMobileFilters(true)}
          className="w-full"
        >
          <Filter size={16} className="mr-2" />
          Filters
          {hasActiveFilters && (
            <span className="ml-2 bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {Object.values(filters).filter(v => v !== '' && v !== undefined && v !== null).length}
            </span>
          )}
        </Button>
      </div>

      {/* Mobile Filter Overlay */}
      {showMobileFilters && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden">
          <div className="absolute right-0 top-0 h-full w-80 bg-white p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold">Filters</h2>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>
            <FilterContent />
          </div>
        </div>
      )}

      {/* Desktop Filters */}
      <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-fit">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Filters</h2>
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              Clear All
            </button>
          )}
        </div>
        <FilterContent />
      </div>
    </>
  )
}