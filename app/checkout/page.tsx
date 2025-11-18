'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CreditCard, MapPin, Calendar, Clock } from 'lucide-react'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'

interface CheckoutForm {
  address: {
    firstName: string
    lastName: string
    street: string
    city: string
    state: string
    pincode: string
    phone: string
  }
  delivery: {
    date: string
    timeSlot: string
  }
  payment: {
    method: 'card' | 'upi' | 'cod'
  }
}

export default function CheckoutPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const { cartItems, getCartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()

  // ⭐ NEW: PINCODE INFO STATE
  const [pincodeInfo, setPincodeInfo] = useState<any>(null)

  // ⭐ NEW: PINCODE CHECK FUNCTION
  const checkPincode = async (pincode: string) => {
    if (pincode.length === 6) {
      try {
        const response = await fetch(`/api/delivery/check-pincode?pincode=${pincode}`)
        const data = await response.json()
        setPincodeInfo(data)
      } catch (error) {
        console.error("Error checking pincode:", error)
      }
    }
  }

  const [formData, setFormData] = useState<CheckoutForm>({
    address: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      street: '',
      city: '',
      state: '',
      pincode: '',
      phone: user?.phone || ''
    },
    delivery: {
      date: '',
      timeSlot: ''
    },
    payment: {
      method: 'card'
    }
  })

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  const timeSlots = ['09:00 - 12:00', '12:00 - 15:00', '15:00 - 18:00', '18:00 - 21:00']

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (pincodeInfo && !pincodeInfo.serviceable) {
      alert("Delivery is not available for this pincode.")
      return
    }

    setCurrentStep(2)
  }

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentStep(3)
  }

  const handlePaymentSubmit = async (e: any) => {
    if (e) e.preventDefault()
    setLoading(true)

    try {
      await new Promise(resolve => setTimeout(resolve, 1200))
      clearCart()
      router.push('/order-success')
    } catch {
      alert('Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleRealPayment = async () => {
    setLoading(true)
    try {
      const orderResponse = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          amount: total,
          orderId: `temp-${Date.now()}`,
          currency: 'INR'
        })
      })

      const paymentData = await orderResponse.json()

      if (!paymentData.success) throw new Error('Failed to create payment order')

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: paymentData.order.amount,
        currency: paymentData.order.currency,
        name: 'Giftify',
        description: 'Order Payment',
        order_id: paymentData.order.id,
        handler: async function (response: any) {
          const verifyResponse = await fetch('/api/payments/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          })

          const verifyData = await verifyResponse.json()

          if (verifyData.success) {
            clearCart()
            router.push('/order-success')
          } else {
            alert('Payment verification failed.')
          }
        },
        prefill: {
          name: `${formData.address.firstName} ${formData.address.lastName}`,
          email: user?.email,
          contact: formData.address.phone
        }
      }

      const razorpay = new (window as any).Razorpay(options)
      razorpay.open()

    } catch (error) {
      alert('Payment failed.')
    } finally {
      setLoading(false)
    }
  }

  const updateFormData = (section: keyof CheckoutForm, updates: any) => {
    setFormData(prev => ({ ...prev, [section]: { ...prev[section], ...updates } }))
  }

  const subtotal = getCartTotal()
  const deliveryCharge = subtotal > 999 ? 0 : 99
  const tax = subtotal * 0.18
  const total = subtotal + deliveryCharge + tax

  return (
    <div className="container-custom py-8">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/cart" className="flex items-center text-gray-600 hover:text-gray-900">
          <ArrowLeft size={20} className="mr-2" /> Back to Cart
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT SIDE */}
        <div className="lg:col-span-2">

          {/* STEP 1 — ADDRESS */}
          {currentStep === 1 && (
            <div className="bg-white border rounded-lg p-6">
              <div className="flex items-center mb-6">
                <MapPin size={24} className="text-primary-600 mr-3" />
                <h2 className="text-2xl font-bold">Delivery Address</h2>
              </div>

              <form onSubmit={handleAddressSubmit}>

                {/* NAME */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <Input
                    label="First Name"
                    value={formData.address.firstName}
                    onChange={e => updateFormData('address', { firstName: e.target.value })}
                    required
                  />
                  <Input
                    label="Last Name"
                    value={formData.address.lastName}
                    onChange={e => updateFormData('address', { lastName: e.target.value })}
                    required
                  />
                </div>

                {/* STREET */}
                <Input
                  label="Street Address"
                  value={formData.address.street}
                  className="mb-6"
                  onChange={e => updateFormData('address', { street: e.target.value })}
                  required
                />

                {/* CITY / STATE / PINCODE */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
                  <Input
                    label="City"
                    value={formData.address.city}
                    onChange={e => updateFormData('address', { city: e.target.value })}
                    required
                  />

                  <Input
                    label="State"
                    value={formData.address.state}
                    onChange={e => updateFormData('address', { state: e.target.value })}
                    required
                  />

                  {/* ⭐ PINCODE WITH CHECK */}
                  <Input
                    label="Pincode"
                    value={formData.address.pincode}
                    onChange={(e) => {
                      updateFormData('address', { pincode: e.target.value })
                      checkPincode(e.target.value)
                    }}
                    required
                  />
                </div>

                {/* ⭐ PINCODE STATUS MESSAGE */}
                {pincodeInfo && (
                  <div
                    className={`text-sm mt-2 p-3 rounded-lg ${
                      pincodeInfo.serviceable
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {pincodeInfo.serviceable ? (
                      <>
                        ✅ Delivery available to {pincodeInfo.city}, {pincodeInfo.state}
                        {pincodeInfo.deliveryCharge > 0 && (
                          <span> - ₹{pincodeInfo.deliveryCharge} delivery charge</span>
                        )}
                        {pincodeInfo.deliveryCharge === 0 && (
                          <span> - Free delivery</span>
                        )}
                      </>
                    ) : (
                      <>❌ {pincodeInfo.message}</>
                    )}
                  </div>
                )}

                {/* PHONE */}
                <Input
                  label="Phone Number"
                  className="mt-6"
                  type="tel"
                  value={formData.address.phone}
                  onChange={e => updateFormData('address', { phone: e.target.value })}
                  required
                />

                <div className="flex justify-end mt-8">
                  <Button type="submit" size="lg">Continue to Delivery</Button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 2 — DELIVERY */}
          {currentStep === 2 && (
            <div className="bg-white border rounded-lg p-6">
              <div className="flex items-center mb-6">
                <Calendar size={24} className="text-primary-600 mr-3" />
                <h2 className="text-2xl font-bold">Delivery Schedule</h2>
              </div>

              <form onSubmit={handleDeliverySubmit}>
                <Input
                  type="date"
                  min={minDate}
                  label="Delivery Date"
                  value={formData.delivery.date}
                  onChange={e => updateFormData('delivery', { date: e.target.value })}
                  className="mb-6"
                  required
                />

                <label className="block text-sm font-medium mb-2">
                  Preferred Time Slot
                </label>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {timeSlots.map(slot => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => updateFormData('delivery', { timeSlot: slot })}
                      className={`p-3 border rounded-lg ${
                        formData.delivery.timeSlot === slot
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-300'
                      }`}
                    >
                      <Clock size={16} className="mx-auto mb-1" />
                      {slot}
                    </button>
                  ))}
                </div>

                <div className="flex justify-between mt-6">
                  <Button variant="outline" onClick={() => setCurrentStep(1)}>Back</Button>
                  <Button type="submit" size="lg">Continue to Payment</Button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 3 — PAYMENT */}
          {currentStep === 3 && (
            <div className="bg-white border rounded-lg p-6">
              <div className="flex items-center mb-6">
                <CreditCard className="text-primary-600 mr-3" size={24} />
                <h2 className="text-2xl font-bold">Payment Method</h2>
              </div>

              <div className="space-y-4">
                {[
                  { value: 'card', label: 'Credit/Debit Card' },
                  { value: 'upi', label: 'UPI Payment' },
                  { value: 'cod', label: 'Cash on Delivery' }
                ].map(method => (
                  <label key={method.value} className="flex p-4 border rounded-lg cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={formData.payment.method === method.value}
                      onChange={e => updateFormData('payment', { method: e.target.value })}
                    />
                    <span className="ml-3">{method.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-between mt-8">
                <Button variant="outline" onClick={() => setCurrentStep(2)}>Back</Button>

                <Button
                  size="lg"
                  isLoading={loading}
                  onClick={() => {
                    if (formData.payment.method === 'cod') handlePaymentSubmit(null)
                    else handleRealPayment()
                  }}
                >
                  Pay ₹{total.toFixed(2)}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDE — ORDER SUMMARY */}
        <div className="lg:col-span-1">
          <div className="bg-white border rounded-lg p-6 sticky top-4">
            <h3 className="text-lg font-bold mb-4">Order Summary</h3>

            {cartItems.map(item => (
              <div key={item.id} className="flex justify-between mb-3 text-sm">
                <div>
                  <p className="font-medium">{item.product.name}</p>
                </div>

                <span>
                  ₹{(
                    (item.product.basePrice +
                      (item.selectedVariant?.price || 0) +
                      item.selectedAddons.reduce((s, a) => s + a.price, 0)) *
                    item.quantity
                  ).toFixed(2)}
                </span>
              </div>
            ))}

            <hr className="my-4" />

            <div className="text-sm space-y-2">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>{deliveryCharge ? `₹${deliveryCharge}` : "Free"}</span></div>
              <div className="flex justify-between"><span>Tax (18%)</span><span>₹{tax.toFixed(2)}</span></div>

              <hr />

              <div className="flex justify-between font-bold pt-2">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}
