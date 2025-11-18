import React from 'react'
import Link from 'next/link'
import { CheckCircle, Package, Home, ShoppingBag } from 'lucide-react'
import Button from '@/components/ui/Button'

export default function OrderSuccess() {
  return (
    <div className="container-custom py-16">
      <div className="max-w-2xl mx-auto text-center">
        <CheckCircle size={64} className="mx-auto text-green-600 mb-6" />
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Order Confirmed!
        </h1>
        
        <p className="text-lg text-gray-600 mb-8">
          Thank you for your purchase. Your order has been confirmed and will be delivered soon.
        </p>

        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Package className="text-primary-600" size={20} />
            <span className="font-semibold">Order #ORD-2024-001</span>
          </div>
          <p className="text-gray-600">
            You will receive a confirmation email with order details shortly.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button variant="outline" size="lg">
              <Home size={20} className="mr-2" />
              Back to Home
            </Button>
          </Link>
          <Link href="/products">
            <Button size="lg">
              <ShoppingBag size={20} className="mr-2" />
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}