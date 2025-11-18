'use client'

import React, { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { ArrowLeft, Mail, Phone, Calendar, Package, IndianRupee, Wallet, User, ShoppingBag } from 'lucide-react'
import Button from '@/components/ui/Button'
import Link from 'next/link'

interface CustomerDetail {
  customer: any
  orders: any[]
  stats: {
    totalOrders: number
    totalSpent: number
    walletBalance: number
    averageOrderValue: number
    joinedDate: string
  }
}

export default function CustomerDetailPage() {
  const params = useParams()
  const [data, setData] = useState<CustomerDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchCustomerDetail()
    }
  }, [params.id])

  const fetchCustomerDetail = async () => {
    try {
      const response = await fetch(`/api/admin/customers/${params.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      const customerData = await response.json()
      setData(customerData)
    } catch (error) {
      console.error('Error fetching customer details:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Customer not found</h1>
        <Link href="/admin/customers">
          <Button variant="outline">
            <ArrowLeft size={16} className="mr-2" />
            Back to Customers
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link href="/admin/customers">
            <Button variant="outline" size="sm">
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {data.customer.firstName} {data.customer.lastName}
            </h1>
            <p className="text-gray-600">Customer ID: {data.customer._id}</p>
          </div>
        </div>
        
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          data.customer.isActive 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {data.customer.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>

      {/* Customer Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{data.stats.totalOrders}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <ShoppingBag className="text-blue-600" size={24} />
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {data.stats.averageOrderValue > 0 
              ? `Avg. order: ${formatCurrency(data.stats.averageOrderValue)}`
              : 'No orders yet'
            }
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(data.stats.totalSpent)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <IndianRupee className="text-green-600" size={24} />
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">Lifetime value</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Wallet Balance</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(data.stats.walletBalance)}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Wallet className="text-purple-600" size={24} />
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">Available credit</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Customer Info */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h3>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 font-semibold text-lg">
                    {data.customer.firstName.charAt(0)}{data.customer.lastName.charAt(0)}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {data.customer.firstName} {data.customer.lastName}
                  </div>
                  <div className="text-sm text-gray-500">Customer</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Mail size={16} className="mr-3" />
                  {data.customer.email}
                </div>
                {data.customer.phone && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone size={16} className="mr-3" />
                    {data.customer.phone}
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar size={16} className="mr-3" />
                  Joined {formatDate(data.stats.joinedDate)}
                </div>
              </div>
            </div>
          </div>

          {/* Wishlist */}
          {data.customer.wishlist && data.customer.wishlist.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Wishlist</h3>
              <div className="space-y-3">
                {data.customer.wishlist.slice(0, 5).map((product: any) => (
                  <div key={product._id} className="flex items-center space-x-3">
                    <img
                      src={product.images[0] || '/images/placeholder.jpg'}
                      alt={product.name}
                      className="w-10 h-10 object-cover rounded"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 line-clamp-1">
                        {product.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        ₹{product.basePrice}
                      </div>
                    </div>
                  </div>
                ))}
                {data.customer.wishlist.length > 5 && (
                  <div className="text-sm text-gray-500 text-center">
                    +{data.customer.wishlist.length - 5} more items
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
            
            {data.orders.length > 0 ? (
              <div className="space-y-4">
                {data.orders.slice(0, 10).map((order) => (
                  <div key={order._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-semibold text-gray-900">
                          Order #{order.orderId}
                        </div>
                        <div className="text-sm text-gray-600">
                          {formatDate(order.createdAt)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">
                          {formatCurrency(order.total)}
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Package size={14} />
                      <span>
                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ShoppingBag size={48} className="mx-auto text-gray-400 mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h4>
                <p className="text-gray-600">This customer hasn't placed any orders</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}