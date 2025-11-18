'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CreditCard, MapPin, Calendar, Clock, Truck, Zap } from 'lucide-react'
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
    deliveryType: 'standard' | 'express'
    slotId: string
  }
  payment: {
    method: 'card' | 'upi' | 'cod'
  }
}

interface TimeSlot {
  _id: string
  slot: string
  startTime: string
  endTime: string
  deliveryType: 'standard' | 'express'
  additionalCharge: number
  maxOrders: number
  available: boolean
}

interface DeliveryDate {
  _id: string
  date: string
  available: boolean
  maxOrders: number
  bookedOrders: number
}

interface PincodeInfo {
  serviceable: boolean
  city: string
  state: string
  deliveryCharge: number
  expressCharge: number
  freeDeliveryThreshold: number
  estimatedDays: { min: number; max: number }
  availableSlots: TimeSlot[]
  message: string
}

export default function CheckoutPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const { cartItems, getCartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()

  // Enhanced states
  const [pincodeInfo, setPincodeInfo] = useState<PincodeInfo | null>(null)
  const [availableDates, setAvailableDates] = useState<DeliveryDate[]>([])
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([])
  const [checkingPincode, setCheckingPincode] = useState(false)
  const [loadingSlots, setLoadingSlots] = useState(false)
  
  // Coupon states
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
  const [couponCode, setCouponCode] = useState('')
  const [couponError, setCouponError] = useState('')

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
      timeSlot: '',
      deliveryType: 'standard',
      slotId: ''
    },
    payment: {
      method: 'card'
    }
  })

  // Fetch available dates on component mount
  useEffect(() => {
    fetchAvailableDates()
  }, [])

  // Fetch time slots when date changes
  useEffect(() => {
    if (formData.delivery.date) {
      fetchTimeSlots(formData.delivery.date)
    }
  }, [formData.delivery.date])

  const fetchAvailableDates = async () => {
    try {
      const response = await fetch('/api/delivery/available-dates')
      if (response.ok) {
        const dates = await response.json()
        setAvailableDates(dates)
        
        // Auto-select first available date
        if (dates.length > 0 && !formData.delivery.date) {
          updateFormData('delivery', { date: dates[0].date })
        }
      }
    } catch (error) {
      console.error('Error fetching available dates:', error)
    }
  }

  const fetchTimeSlots = async (date: string) => {
    setLoadingSlots(true)
    try {
      const response = await fetch(`/api/delivery/time-slots?date=${date}`)
      if (response.ok) {
        const slots = await response.json()
        setAvailableSlots(slots)
        
        // Auto-select first available slot
        if (slots.length > 0 && !formData.delivery.slotId) {
          const firstSlot = slots[0]
          updateFormData('delivery', { 
            timeSlot: firstSlot.slot,
            slotId: firstSlot._id,
            deliveryType: firstSlot.deliveryType
          })
        }
      }
    } catch (error) {
      console.error('Error fetching time slots:', error)
    } finally {
      setLoadingSlots(false)
    }
  }

  const checkPincode = async (pincode: string) => {
    if (pincode.length === 6) {
      setCheckingPincode(true)
      try {
        const response = await fetch(`/api/delivery/check-pincode?pincode=${pincode}`)
        const data = await response.json()
        setPincodeInfo(data)
        
        // Auto-fill city and state if serviceable
        if (data.serviceable) {
          updateFormData('address', { 
            city: data.city,
            state: data.state
          })
        }
      } catch (error) {
        console.error("Error checking pincode:", error)
        setPincodeInfo({
          serviceable: false,
          city: '',
          state: '',
          deliveryCharge: 0,
          expressCharge: 0,
          freeDeliveryThreshold: 0,
          estimatedDays: { min: 0, max: 0 },
          availableSlots: [],
          message: 'Error checking delivery availability'
        })
      } finally {
        setCheckingPincode(false)
      }
    } else {
      setPincodeInfo(null)
    }
  }

  const applyCoupon = async () => {
    if (!couponCode.trim()) return

    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          code: couponCode,
          userId: user?.id,
          cartTotal: subtotal
        })
      })

      const data = await response.json()

      if (data.valid) {
        setAppliedCoupon(data.coupon)
        setCouponError('')
      } else {
        setCouponError(data.message)
        setAppliedCoupon(null)
      }
    } catch (error) {
      setCouponError('Error applying coupon')
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    setCouponError('')
  }

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!pincodeInfo) {
      alert("Please check pincode serviceability first.")
      return
    }

    if (pincodeInfo && !pincodeInfo.serviceable) {
      alert("Delivery is not available for this pincode.")
      return
    }

    setCurrentStep(2)
  }

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.delivery.date || !formData.delivery.slotId) {
      alert("Please select delivery date and time slot.")
      return
    }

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
          amount: total * 100, // Convert to paise
          orderId: `order-${Date.now()}`,
          currency: 'INR',
          deliveryInfo: {
            date: formData.delivery.date,
            slot: formData.delivery.timeSlot,
            slotId: formData.delivery.slotId,
            deliveryType: formData.delivery.deliveryType
          },
          address: formData.address,
          coupon: appliedCoupon ? appliedCoupon.code : null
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
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
              ...response,
              deliveryInfo: formData.delivery,
              address: formData.address,
              coupon: appliedCoupon
            })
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
        },
        theme: {
          color: '#FF6B6B'
        }
      }

      const razorpay = new (window as any).Razorpay(options)
      razorpay.open()

    } catch (error) {
      console.error('Payment error:', error)
      alert('Payment failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const updateFormData = (section: keyof CheckoutForm, updates: any) => {
    setFormData(prev => ({ 
      ...prev, 
      [section]: { ...prev[section], ...updates } 
    }))
  }

  // Calculate charges
  const subtotal = getCartTotal()
  const freeDeliveryThreshold = pincodeInfo?.freeDeliveryThreshold || 999
  const standardDeliveryCharge = pincodeInfo?.deliveryCharge || 99
  const expressDeliveryCharge = pincodeInfo?.expressCharge || 199
  
  const getDeliveryCharge = () => {
    if (subtotal >= freeDeliveryThreshold) return 0
    
    return formData.delivery.deliveryType === 'express' 
      ? expressDeliveryCharge 
      : standardDeliveryCharge
  }

  const deliveryCharge = getDeliveryCharge()
  const tax = subtotal * 0.18
  const couponDiscount = appliedCoupon?.discount || 0
  const total = subtotal + deliveryCharge + tax - couponDiscount

  // Get estimated delivery date range
  const getEstimatedDelivery = () => {
    if (!pincodeInfo?.estimatedDays) return null
    
    const selectedDate = new Date(formData.delivery.date)
    const minDate = new Date(selectedDate)
    const maxDate = new Date(selectedDate)
    
    minDate.setDate(selectedDate.getDate() + pincodeInfo.estimatedDays.min)
    maxDate.setDate(selectedDate.getDate() + pincodeInfo.estimatedDays.max)
    
    return {
      min: minDate.toLocaleDateString('en-IN'),
      max: maxDate.toLocaleDateString('en-IN')
    }
  }

  const estimatedDelivery = getEstimatedDelivery()

  return (
    <div className="container-custom py-8">
      {/* Progress Steps */}
      <div className="flex justify-center mb-8">
        <div className="flex items-center space-x-4">
          {[1, 2, 3].map((step) => (
            <React.Fragment key={step}>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                currentStep >= step 
                  ? 'bg-primary-600 border-primary-600 text-white' 
                  : 'border-gray-300 text-gray-500'
              }`}>
                {step}
              </div>
              {step < 3 && (
                <div className={`w-16 h-1 ${
                  currentStep > step ? 'bg-primary-600' : 'bg-gray-300'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/cart" className="flex items-center text-gray-600 hover:text-gray-900">
          <ArrowLeft size={20} className="mr-2" /> Back to Cart
        </Link>
        <div className="text-sm text-gray-600">
          Step {currentStep} of 3
        </div>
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
                    disabled={!!pincodeInfo?.serviceable}
                  />

                  <Input
                    label="State"
                    value={formData.address.state}
                    onChange={e => updateFormData('address', { state: e.target.value })}
                    required
                    disabled={!!pincodeInfo?.serviceable}
                  />

                  {/* PINCODE WITH CHECK */}
                  <div>
                    <Input
                      label="Pincode"
                      value={formData.address.pincode}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 6)
                        updateFormData('address', { pincode: value })
                        checkPincode(value)
                      }}
                      required
                    />
                    {checkingPincode && (
                      <div className="text-sm text-gray-500 mt-1">Checking serviceability...</div>
                    )}
                  </div>
                </div>

                {/* PINCODE STATUS MESSAGE */}
                {pincodeInfo && (
                  <div className={`text-sm mt-2 p-3 rounded-lg border ${
                    pincodeInfo.serviceable
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}>
                    {pincodeInfo.serviceable ? (
                      <div className="space-y-1">
                        <div className="font-semibold">
                          ✅ Delivery available to {pincodeInfo.city}, {pincodeInfo.state}
                        </div>
                        <div className="text-sm">
                          • Standard delivery: ₹{pincodeInfo.deliveryCharge}
                          {pincodeInfo.expressCharge > 0 && ` • Express delivery: ₹${pincodeInfo.expressCharge}`}
                        </div>
                        <div className="text-sm">
                          • Free delivery on orders above ₹{pincodeInfo.freeDeliveryThreshold}
                        </div>
                        <div className="text-sm">
                          • Estimated delivery: {pincodeInfo.estimatedDays.min}-{pincodeInfo.estimatedDays.max} days after shipping
                        </div>
                      </div>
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
                  <Button 
                    type="submit" 
                    size="lg"
                    disabled={!pincodeInfo?.serviceable}
                  >
                    Continue to Delivery
                  </Button>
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
                {/* Delivery Type Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-3">Delivery Type</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => updateFormData('delivery', { deliveryType: 'standard' })}
                      className={`p-4 border rounded-lg text-left ${
                        formData.delivery.deliveryType === 'standard'
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Truck size={20} className="mb-2" />
                      <div className="font-medium">Standard Delivery</div>
                      <div className="text-sm text-gray-600">
                        ₹{standardDeliveryCharge} {subtotal >= freeDeliveryThreshold && '(Free)'}
                      </div>
                      {estimatedDelivery && (
                        <div className="text-xs text-gray-500 mt-1">
                          Est: {estimatedDelivery.min} - {estimatedDelivery.max}
                        </div>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => updateFormData('delivery', { deliveryType: 'express' })}
                      className={`p-4 border rounded-lg text-left ${
                        formData.delivery.deliveryType === 'express'
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Zap size={20} className="mb-2" />
                      <div className="font-medium">Express Delivery</div>
                      <div className="text-sm text-gray-600">
                        ₹{expressDeliveryCharge}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Faster delivery with priority handling
                      </div>
                    </button>
                  </div>
                </div>

                {/* Date Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Delivery Date</label>
                  <select
                    value={formData.delivery.date}
                    onChange={e => updateFormData('delivery', { date: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a date</option>
                    {availableDates.map((date) => (
                      <option 
                        key={date._id} 
                        value={date.date}
                        disabled={!date.available || date.bookedOrders >= date.maxOrders}
                      >
                        {new Date(date.date).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                        {!date.available && ' (Unavailable)'}
                        {date.available && date.bookedOrders >= date.maxOrders && ' (Fully Booked)'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Time Slot Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    Preferred Time Slot
                    {loadingSlots && <span className="text-gray-500 ml-2">Loading slots...</span>}
                  </label>
                  
                  {availableSlots.length === 0 ? (
                    <div className="text-gray-500 text-sm p-4 border border-dashed rounded-lg text-center">
                      Select a date to see available time slots
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {availableSlots
                        .filter(slot => slot.available && slot.deliveryType === formData.delivery.deliveryType)
                        .map(slot => (
                        <button
                          key={slot._id}
                          type="button"
                          onClick={() => updateFormData('delivery', { 
                            timeSlot: slot.slot,
                            slotId: slot._id
                          })}
                          className={`p-3 border rounded-lg text-left ${
                            formData.delivery.slotId === slot._id
                              ? 'border-primary-600 bg-primary-50 text-primary-700'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          <Clock size={16} className="inline mr-2 mb-1" />
                          <span className="font-medium">{slot.slot}</span>
                          {slot.additionalCharge > 0 && (
                            <div className="text-sm text-orange-600">
                              +₹{slot.additionalCharge}
                            </div>
                          )}
                          <div className="text-xs text-gray-500 mt-1">
                            {slot.deliveryType === 'express' ? 'Express' : 'Standard'}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-between mt-6">
                  <Button variant="outline" onClick={() => setCurrentStep(1)}>Back</Button>
                  <Button 
                    type="submit" 
                    size="lg"
                    disabled={!formData.delivery.date || !formData.delivery.slotId}
                  >
                    Continue to Payment
                  </Button>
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

              {/* Order Summary Preview */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold mb-2">Delivery Summary</h3>
                <div className="text-sm space-y-1">
                  <div>Date: {new Date(formData.delivery.date).toLocaleDateString('en-IN')}</div>
                  <div>Time: {formData.delivery.timeSlot}</div>
                  <div>Type: {formData.delivery.deliveryType.charAt(0).toUpperCase() + formData.delivery.deliveryType.slice(1)}</div>
                  <div>Address: {formData.address.street}, {formData.address.city}</div>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { value: 'card', label: 'Credit/Debit Card' },
                  { value: 'upi', label: 'UPI Payment' },
                  { value: 'cod', label: 'Cash on Delivery' }
                ].map(method => (
                  <label key={method.value} className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={formData.payment.method === method.value}
                      onChange={e => updateFormData('payment', { method: e.target.value as any })}
                      className="mr-3"
                    />
                    <span className="font-medium">{method.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-between mt-8">
                <Button variant="outline" onClick={() => setCurrentStep(2)}>Back</Button>

                <Button
                  size="lg"
                  isLoading={loading}
                  onClick={() => {
                    if (formData.payment.method === 'cod') {
                      handlePaymentSubmit(null)
                    } else {
                      handleRealPayment()
                    }
                  }}
                >
                  {formData.payment.method === 'cod' ? 'Place Order' : `Pay ₹${total.toFixed(2)}`}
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
                  <p className="text-gray-600">Qty: {item.quantity}</p>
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
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between">
                <span>
                  Delivery (
                  {formData.delivery.deliveryType === 'express' ? 'Express' : 'Standard'}
                  )
                </span>
                <span>
                  {deliveryCharge === 0 ? 'Free' : `₹${deliveryCharge}`}
                  {subtotal >= freeDeliveryThreshold && deliveryCharge > 0 && (
                    <span className="text-green-600 text-xs ml-1">(Free above ₹{freeDeliveryThreshold})</span>
                  )}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span>Tax (18%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
            </div>

            {/* Coupon Section */}
            <div className="border-t border-gray-200 pt-4 space-y-3">
              <div className="flex space-x-2">
                <Input
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  disabled={!!appliedCoupon}
                  className="flex-1"
                />
                {appliedCoupon ? (
                  <Button variant="outline" onClick={removeCoupon}>
                    Remove
                  </Button>
                ) : (
                  <Button onClick={applyCoupon}>
                    Apply
                  </Button>
                )}
              </div>

              {couponError && (
                <div className="text-red-600 text-sm">{couponError}</div>
              )}

              {appliedCoupon && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-green-800">
                        Coupon Applied: {appliedCoupon.code}
                      </div>
                      <div className="text-green-600 text-sm">
                        {appliedCoupon.type === 'percentage'
                          ? `${appliedCoupon.value}% off`
                          : appliedCoupon.type === 'fixed'
                            ? `₹${appliedCoupon.value} off`
                            : 'Free Shipping'
                        }
                      </div>
                    </div>
                    <div className="text-green-800 font-bold">
                      -₹{appliedCoupon.discount.toFixed(2)}
                    </div>
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Delivery Info */}
            {pincodeInfo?.serviceable && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="text-sm text-blue-800">
                  <div className="font-semibold">Delivery to:</div>
                  <div>{formData.address.city}, {formData.address.state} - {formData.address.pincode}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}