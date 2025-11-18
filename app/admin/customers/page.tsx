'use client'

import React, { useState, useEffect } from 'react'
import { Users, Search, Filter, Eye, Mail, Phone, Calendar, IndianRupee, Package, Wallet, TrendingUp } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Link from 'next/link'

interface Customer {
  _id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  isActive: boolean
  createdAt: string
  stats: {
    totalOrders: number
    totalSpent: number
    walletBalance: number
    lastOrder: string | null
  }
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState<any>(null)

  useEffect(() => {
    fetchCustomers()
    fetchAnalytics()
  }, [])

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/admin/customers', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      const data = await response.json()
      setCustomers(data.customers || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/customers/analytics/overview', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      const data = await response.json()
      setAnalytics(data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN')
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
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-gray-600">Manage and analyze your customer base</p>
        </div>
      </div>

      {/* Analytics Overview */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalCustomers}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="text-blue-600" size={24} />
              </div>
            </div>
            <div className="mt-2 flex items-center text-sm text-green-600">
              <TrendingUp size={16} className="mr-1" />
              +{analytics.overview.newCustomersThisMonth} this month
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Customers</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.overview.activeCustomers}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="text-green-600" size={24} />
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {Math.round((analytics.overview.activeCustomers / analytics.overview.totalCustomers) * 100)}% active rate
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg. Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analytics.topSpenders.length > 0 
                    ? Math.round(analytics.topSpenders.reduce((acc: number, customer: any) => acc + customer.orderCount, 0) / analytics.topSpenders.length)
                    : 0
                  }
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Package className="text-purple-600" size={24} />
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">Per customer</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Top Spender</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analytics.topSpenders.length > 0 
                    ? formatCurrency(analytics.topSpenders[0].totalSpent)
                    : '₹0'
                  }
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <IndianRupee className="text-yellow-600" size={24} />
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2 truncate">
              {analytics.topSpenders.length > 0 
                ? `${analytics.topSpenders[0].user.firstName} ${analytics.topSpenders[0].user.lastName}`
                : 'No data'
              }
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <Input
            placeholder="Search customers..."
            className="flex-1"
          />
          <select className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="">All Customers</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive</option>
            <option value="high-value">High Value</option>
          </select>
          <select className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="most-orders">Most Orders</option>
            <option value="highest-spent">Highest Spent</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left p-4 font-medium text-gray-600">Customer</th>
                <th className="text-left p-4 font-medium text-gray-600">Contact</th>
                <th className="text-left p-4 font-medium text-gray-600">Orders</th>
                <th className="text-left p-4 font-medium text-gray-600">Total Spent</th>
                <th className="text-left p-4 font-medium text-gray-600">Wallet</th>
                <th className="text-left p-4 font-medium text-gray-600">Joined</th>
                <th className="text-left p-4 font-medium text-gray-600">Status</th>
                <th className="text-left p-4 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer._id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-primary-600 font-semibold text-sm">
                          {customer.firstName.charAt(0)}{customer.lastName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">
                          {customer.firstName} {customer.lastName}
                        </div>
                        <div className="text-sm text-gray-500">ID: {customer._id.slice(-8)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail size={14} className="mr-2" />
                        {customer.email}
                      </div>
                      {customer.phone && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone size={14} className="mr-2" />
                          {customer.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center">
                      <Package size={16} className="mr-2 text-gray-400" />
                      <span className="font-semibold">{customer.stats.totalOrders}</span>
                    </div>
                    {customer.stats.lastOrder && (
                      <div className="text-xs text-gray-500 mt-1">
                        Last: {formatDate(customer.stats.lastOrder)}
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center">
                      <IndianRupee size={16} className="mr-1 text-gray-400" />
                      <span className="font-semibold">
                        {formatCurrency(customer.stats.totalSpent)}
                      </span>
                    </div>
                    {customer.stats.totalOrders > 0 && (
                      <div className="text-xs text-gray-500 mt-1">
                        Avg: {formatCurrency(customer.stats.totalSpent / customer.stats.totalOrders)}
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <div className={`flex items-center ${
                      customer.stats.walletBalance > 0 ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      <Wallet size={16} className="mr-1" />
                      <span className="font-semibold">
                        {formatCurrency(customer.stats.walletBalance)}
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar size={14} className="mr-2" />
                      {formatDate(customer.createdAt)}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      customer.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {customer.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <Link href={`/admin/customers/${customer._id}`}>
                        <Button variant="outline" size="sm">
                          <Eye size={14} className="mr-1" />
                          View
                        </Button>
                      </Link>
                      <WalletManagement customer={customer} onUpdate={fetchCustomers} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {customers.length === 0 && (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
            <p className="text-gray-600">Customers will appear here once they register</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Wallet Management Component
function WalletManagement({ customer, onUpdate }: any) {
  const [showModal, setShowModal] = useState(false)
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  const handleCredit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || parseFloat(amount) <= 0) return

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/customers/${customer._id}/wallet/credit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          description: description || 'Admin credit'
        })
      })

      if (response.ok) {
        setShowModal(false)
        setAmount('')
        setDescription('')
        onUpdate()
        alert('Wallet credited successfully!')
      }
    } catch (error) {
      console.error('Error crediting wallet:', error)
      alert('Error crediting wallet')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => setShowModal(true)}
      >
        <Wallet size={14} className="mr-1" />
        Wallet
      </Button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Manage Wallet - {customer.firstName} {customer.lastName}
            </h3>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="text-sm text-gray-600">Current Balance</div>
              <div className="text-2xl font-bold text-green-600">
                ₹{customer.stats.walletBalance}
              </div>
            </div>

            <form onSubmit={handleCredit} className="space-y-4">
              <Input
                label="Amount to Credit"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                min="1"
                step="1"
                required
              />
              
              <Input
                label="Description (Optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Reason for credit"
              />

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={loading}>
                  Credit Wallet
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}