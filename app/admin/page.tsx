'use client'

import React, { useState, useEffect } from 'react'
import { Package, ShoppingCart, Users, DollarSign, TrendingUp } from 'lucide-react'

interface DashboardStats {
  totalOrders: number
  totalProducts: number
  totalCustomers: number
  totalRevenue: number
  recentOrders: any[]
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    recentOrders: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // In a real app, you'd fetch from your API
      const mockData = {
        totalOrders: 1247,
        totalProducts: 89,
        totalCustomers: 543,
        totalRevenue: 254896,
        recentOrders: [
          { id: 'ORD-2024-001', customer: 'John Doe', amount: 1299, status: 'delivered' },
          { id: 'ORD-2024-002', customer: 'Jane Smith', amount: 899, status: 'confirmed' },
          { id: 'ORD-2024-003', customer: 'Mike Johnson', amount: 1599, status: 'preparing' }
        ]
      }
      setStats(mockData)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ icon: Icon, title, value, change }: any) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <p className={`text-sm mt-1 ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              <TrendingUp size={14} className="inline mr-1" />
              {change}% from last month
            </p>
          )}
        </div>
        <div className="p-3 bg-primary-50 rounded-lg">
          <Icon className="text-primary-600" size={24} />
        </div>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
      <p className="text-gray-600 mb-8">Welcome to your Giftify admin panel</p>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={ShoppingCart}
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          change={12}
        />
        <StatCard
          icon={Package}
          title="Total Products"
          value={stats.totalProducts.toLocaleString()}
          change={8}
        />
        <StatCard
          icon={Users}
          title="Total Customers"
          value={stats.totalCustomers.toLocaleString()}
          change={15}
        />
        <StatCard
          icon={DollarSign}
          title="Total Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          change={22}
        />
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 font-medium text-gray-600">Order ID</th>
                  <th className="text-left py-3 font-medium text-gray-600">Customer</th>
                  <th className="text-left py-3 font-medium text-gray-600">Amount</th>
                  <th className="text-left py-3 font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100">
                    <td className="py-3 text-gray-900">{order.id}</td>
                    <td className="py-3 text-gray-600">{order.customer}</td>
                    <td className="py-3 text-gray-900">₹{order.amount}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}