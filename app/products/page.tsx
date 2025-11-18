'use client'

import React, { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Star, Truck, Shield, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import Button from '../../src/components/ui/Button'
import { useCart } from '../../src/context/CartContext'

// ⭐ Added Import
import ProductFilters from '../../src/components/products/ProductFilters'

interface Product {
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
  variants: Array<{
    name: string
    options: Array<{
      value: string
      price: number
      stock: number
    }>
  }>
  addons: Array<{
    name: string
    price: number
    stock: number
    isActive: boolean
  }>
  deliveryType: string
  availableCities: string[]
  tags: string[]
}

export default function ProductDetail() {
  const params = useParams()
  const { addToCart } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariants, setSelectedVariants] = useState<{ [key: string]: string }>({})
  const [selectedAddons, setSelectedAddons] = useState<string[]>([])
  const [quantity, setQuantity] = useState(1)

  // ⭐ Added Filters State
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    rating: '',
    occasion: '',
    flavor: '',
    color: '',
    deliveryType: '',
    inStock: '',
    sort: 'createdAt',
    page: 1,
    limit: 12
  })

  // ⭐ Added Filter Handlers
  const handleFilterChange = (newFilters: any) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      rating: '',
      occasion: '',
      flavor: '',
      color: '',
      deliveryType: '',
      inStock: '',
      sort: 'createdAt',
      page: 1,
      limit: 12
    })
  }

  useEffect(() => {
    if (params.slug) {
      fetchProduct()
    }
  }, [params.slug])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/products/${params.slug}`)
      const data = await response.json()
      setProduct(data)

      // Default Variants
      const defaultVariants: { [key: string]: string } = {}
      data.variants?.forEach((variant: any) => {
        if (variant.options.length > 0) {
          defaultVariants[variant.name] = variant.options[0].value
        }
      })
      setSelectedVariants(defaultVariants)
    } catch (error) {
      console.error('Error fetching product:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCurrentPrice = () => {
    if (!product) return 0

    let total = product.basePrice

    // Variant prices
    product.variants.forEach(variant => {
      const selectedOption = variant.options.find(
        opt => opt.value === selectedVariants[variant.name]
      )
      if (selectedOption) total += selectedOption.price
    })

    // Addon prices
    product.addons.forEach(addon => {
      if (selectedAddons.includes(addon.name) && addon.isActive) {
        total += addon.price
      }
    })

    return total * quantity
  }

  const handleAddToCart = () => {
    if (!product) return

    const variantData = Object.entries(selectedVariants).map(([name, value]) => {
      const variant = product.variants.find(v => v.name === name)
      const option = variant?.options.find(opt => opt.value === value)
      return {
        name,
        option: value,
        price: option?.price || 0
      }
    })

    const addonData = product.addons
      .filter(addon => selectedAddons.includes(addon.name) && addon.isActive)
      .map(addon => ({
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

    alert('Product added to cart!')
  }

  if (loading) {
    return (
      <div className="container-custom py-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-gray-200 h-96 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container-custom py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h1>
        <Link href="/products">
          <Button variant="outline">
            <ArrowLeft size={16} className="mr-2" />
            Back to Products
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container-custom py-8">

      {/* ⭐ Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
        <Link href="/" className="hover:text-primary-600">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-primary-600">Products</Link>
        <span>/</span>
        <Link href={`/categories/${product.category.slug}`} className="hover:text-primary-600">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      {/* ⭐ Main Layout (Filters + Product Details) */}
      <div className="flex flex-col lg:flex-row gap-8">

        {/* Filters Sidebar */}
        <div className="lg:w-80">
          <ProductFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={clearFilters}
          />
        </div>

        {/* Product Details Section */}
        <div className="flex-1">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Product Images */}
            <div>
              <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                <img
                  src={product.images[selectedImage] || '/images/placeholder.jpg'}
                  alt={product.name}
                  className="w-full h-96 object-cover rounded-lg"
                />
              </div>

              {product.images.length > 1 && (
                <div className="flex space-x-2 overflow-x-auto">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`flex-shrink-0 w-20 h-20 border-2 rounded-lg overflow-hidden ${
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
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

              {/* Rating */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="flex items-center text-yellow-400">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star key={i} className="fill-current" size={20} />
                  ))}
                  <span className="ml-2 text-gray-600">4.5 (128 reviews)</span>
                </div>
              </div>

              {/* Price */}
              <div className="mb-6">
                <span className="text-3xl font-bold text-gray-900">₹{getCurrentPrice()}</span>
                {product.basePrice !== getCurrentPrice() && (
                  <span className="ml-2 text-lg text-gray-500 line-through">
                    ₹{product.basePrice * quantity}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-gray-600 mb-8 leading-relaxed">{product.description}</p>

              {/* Variants */}
              {product.variants.map((variant, index) => (
                <div key={index} className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    {variant.name}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((option, optIndex) => (
                      <button
                        key={optIndex}
                        onClick={() =>
                          setSelectedVariants(prev => ({
                            ...prev,
                            [variant.name]: option.value
                          }))
                        }
                        className={`px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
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

              {/* Addons */}
              {product.addons.filter(a => a.isActive).length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Add-ons</label>
                  <div className="space-y-2">
                    {product.addons
                      .filter(a => a.isActive)
                      .map((addon, index) => (
                        <label key={index} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={selectedAddons.includes(addon.name)}
                            onChange={e => {
                              if (e.target.checked) {
                                setSelectedAddons(prev => [...prev, addon.name])
                              } else {
                                setSelectedAddons(prev =>
                                  prev.filter(name => name !== addon.name)
                                )
                              }
                            }}
                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                          />
                          <span className="ml-3 text-sm text-gray-700">
                            {addon.name} (+₹{addon.price})
                          </span>
                        </label>
                      ))}
                  </div>
                </div>
              )}

              {/* Quantity & Add to Cart */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-3">Quantity</label>
                <div className="flex items-center space-x-4">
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

                  <Button onClick={handleAddToCart} className="flex-1">
                    Add to Cart – ₹{getCurrentPrice()}
                  </Button>
                </div>
              </div>

              {/* Delivery Info */}
              <div className="border-t border-gray-200 pt-6 space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <Truck size={16} className="mr-2" />
                  {product.deliveryType === 'same_day'
                    ? 'Same Day Delivery Available'
                    : 'Standard Delivery'}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Shield size={16} className="mr-2" />
                  Secure Payment & Quality Guarantee
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
