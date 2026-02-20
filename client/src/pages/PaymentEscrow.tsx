import React, { useState, useEffect } from 'react';
import { useSearch, useLocation } from 'wouter';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CheckCircle, CreditCard, AlertCircle, Loader2 } from 'lucide-react';
import apiClient from '../api/apiClient';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

interface BookingData {
  bookingId: string;
  professionalId: string;
  professionalName: string;
  services: Array<{
    _id: string;
    variationName: string;
    price: number;
    duration: number;
    // Promotion fields
    isOnPromotion?: boolean;
    promoDiscountType?: 'percentage' | 'fixed';
    promoDiscountValue?: number;
    promoDescription?: string;
    promoEndDate?: string;
  }>;
  totalPrice: number;
  baseTotal: number;
  travelFee: number;
  stripeFee: number;
  taxes: number;
  taxRate: number;
  commissionAmount: number;
  professionalAmount: number;
  appointmentDate: string;
  appointmentTime: string;
  locationType: string;
  clientAddress?: string;
  professionalAddress?: string;
  specialInstructions?: string;
  paymentMethod: string;
  billingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

const PaymentForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [, navigate] = useLocation();

  // Calculate discounted price for a service
  const calculateDiscountedPrice = (service: any) => {
    if (!service.isOnPromotion || !service.promoDiscountType || !service.promoDiscountValue) {
      return service.price;
    }

    // Check if promotion has expired
    if (service.promoEndDate && new Date(service.promoEndDate) < new Date()) {
      return service.price;
    }

    const originalPrice = service.price;
    const discountType = service.promoDiscountType;
    const discountValue = service.promoDiscountValue;

    let discountedPrice;

    if (discountType === 'percentage') {
      discountedPrice = originalPrice * (1 - discountValue / 100);
    } else if (discountType === 'fixed') {
      discountedPrice = originalPrice - discountValue;
    } else {
      return originalPrice;
    }

    return Math.max(0, Math.round(discountedPrice * 100) / 100);
  };

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState<BookingData | null>(null);

  useEffect(() => {
    // Load booking data from localStorage
    const storedBooking = localStorage.getItem('pendingBooking');
    if (storedBooking) {
      try {
        const parsedData = JSON.parse(storedBooking);
        setBookingData(parsedData);
      } catch (error) {
      }
    } else {
    }
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success`,
        },
        redirect: 'if_required',
      });

      if (error) {
        setError(error.message || 'Payment failed. Please try again.');
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Don't clear the booking data yet - PaymentSuccess page needs it
        
        // Redirect to success page
        navigate('/payment-success');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">No booking data found</h1>
          <p className="text-gray-600 mb-6">
            It looks like you accessed this page directly or the booking data was lost. 
            Please go back and complete your booking again.
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-6 text-white">
            <div className="flex items-center gap-3">
              <CreditCard className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">Complete Your Payment</h1>
                <p className="text-pink-100">Secure payment with Apple Pay & Stripe</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Booking Summary */}
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">Booking Summary</h2>
                
                {/* Professional Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Professional</h3>
                  <p className="text-gray-600">{bookingData.professionalName}</p>
                </div>

                {/* Services */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">Services</h3>
                  <div className="space-y-2">
                    {bookingData.services.map((service, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <div>
                          <p className="text-gray-900">{service.variationName}</p>
                          <p className="text-sm text-gray-500">{service.duration} minutes</p>
                        </div>
                        <p className="font-medium">${service.price}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Location</h3>
                  <p className="text-gray-600">
                    {bookingData.locationType === 'home' && 'At your address'}
                    {bookingData.locationType === 'salon' && 'At professional\'s salon'}
                    {bookingData.locationType === 'professional_home' && 'At professional\'s home'}
                  </p>
                  {bookingData.clientAddress && (
                    <p className="text-sm text-gray-500 mt-1">{bookingData.clientAddress}</p>
                  )}
                  {bookingData.professionalAddress && (
                    <p className="text-sm text-gray-500 mt-1">{bookingData.professionalAddress}</p>
                  )}
                </div>

                {/* Date & Time */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Appointment</h3>
                  <p className="text-gray-600">
                    {new Date(bookingData.appointmentDate).toLocaleDateString()} at {bookingData.appointmentTime}
                  </p>
                </div>

                {/* Special Instructions */}
                {bookingData.specialInstructions && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">Special Instructions</h3>
                    <p className="text-gray-600">{bookingData.specialInstructions}</p>
                  </div>
                )}
              </div>

              {/* Payment Form */}
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">Payment Details</h2>
                
                {/* Payment Breakdown */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">Payment Breakdown</h3>
                  <div className="space-y-2">
                    {/* Individual Services */}
                    {bookingData.services.map((service, index) => (
                      <div key={service._id || index} className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="text-gray-600 text-sm">{service.variationName}</span>
                          {service.isOnPromotion && service.promoDiscountType && service.promoDiscountValue ? (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-gray-500 line-through">${service.price}</span>
                              <span className="text-green-600 font-medium">
                                {service.promoDiscountType === 'percentage' 
                                  ? `${service.promoDiscountValue}% off` 
                                  : `$${service.promoDiscountValue} off`}
                              </span>
                            </div>
                          ) : null}
                        </div>
                        <span className="font-medium">
                          ${calculateDiscountedPrice(service).toFixed(2)}
                        </span>
                      </div>
                    ))}
                    
                    {/* Services Total */}
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-gray-600 font-medium">Services Total</span>
                      <span className="font-medium">${(bookingData.baseTotal - bookingData.travelFee).toFixed(2)}</span>
                    </div>
                    
                    {/* Travel Fee */}
                    {bookingData.travelFee > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Travel Fee</span>
                        <span>${bookingData.travelFee.toFixed(2)}</span>
                      </div>
                    )}
                    
                    {/* Subtotal */}
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-gray-600">Subtotal</span>
                      <span>${bookingData.baseTotal.toFixed(2)}</span>
                    </div>
                    
                    {/* Stripe Fee (only for card payments) */}
                    {bookingData.paymentMethod === 'card' && bookingData.stripeFee > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Stripe Fee (2.9% + 30¢)</span>
                        <span>${bookingData.stripeFee.toFixed(2)}</span>
                      </div>
                    )}
                    
                    {/* Taxes (only for card payments) */}
                    {bookingData.paymentMethod === 'card' && bookingData.taxes > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          Taxes ({bookingData.taxRate ? `${(bookingData.taxRate * 100).toFixed(2)}%` : '13%'})
                        </span>
                        <span>${bookingData.taxes.toFixed(2)}</span>
                      </div>
                    )}
                    
                    {/* Total */}
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-semibold text-lg">
                        <span>Total</span>
                        <span>${bookingData.totalPrice.toFixed(2)} CAD</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Commission Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">Payment Distribution</h3>
                  <div className="space-y-1 text-sm text-blue-800">
                    <div className="flex justify-between">
                      <span>Professional receives:</span>
                      <span>${bookingData.professionalAmount.toFixed(2)}</span>
                    </div>
                    {bookingData.commissionAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Platform commission:</span>
                        <span>${bookingData.commissionAmount.toFixed(2)}</span>
                      </div>
                    )}
                    {bookingData.commissionAmount === 0 && (
                      <div className="flex justify-between">
                        <span>Platform commission:</span>
                        <span className="text-green-600">$0.00 (Pro Plan)</span>
                      </div>
                    )}
                    {bookingData.paymentMethod === 'card' && (
                      <div className="flex justify-between">
                        <span>Processing fees:</span>
                        <span>${bookingData.stripeFee.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Apple Pay Information */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">💳 Payment Options</h3>
                  <div className="space-y-2 text-sm text-blue-800">
                    <p>• <strong>Apple Pay:</strong> Available on Safari and iOS devices - tap the Apple Pay button below</p>
                    <p>• <strong>Credit/Debit Cards:</strong> Visa, Mastercard, American Express</p>
                    <p>• <strong>Secure Processing:</strong> Powered by Stripe with fraud protection</p>
                  </div>
                </div>

                {/* Stripe Payment Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <PaymentElement 
                      options={{
                        layout: 'tabs',
                        paymentMethodOrder: ['apple_pay', 'card']
                      }}
                    />
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
                      <AlertCircle className="h-5 w-5" />
                      <span className="text-sm">{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!stripe || isProcessing}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-4 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="animate-spin h-5 w-5" />
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-5 w-5" />
                        Complete Payment - ${bookingData.totalPrice.toFixed(2)} CAD
                      </>
                    )}
                  </button>
                  
                  <div className="text-center text-sm text-gray-500 mt-2">
                    <p>💳 Apple Pay will appear above if available on your device</p>
                  </div>
                </form>

                {/* Escrow Information */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-medium text-green-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Escrow Protection
                  </h3>
                  <div className="space-y-1 text-sm text-green-800">
                    <p>• Your payment is held securely until service completion</p>
                    <p>• Professional receives payment only after you confirm satisfaction</p>
                    <p>• Full refund protection if service is not completed</p>
                    <p>• 24/7 customer support for any issues</p>
                  </div>
                </div>

                {/* Security Notice */}
                <div className="text-center text-sm text-gray-500">
                  <p>🔒 Your payment is secure and encrypted with Stripe</p>
                  <p>🍎 Apple Pay • PCI DSS compliant • SSL encrypted • Fraud protection</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PaymentEscrow = () => {
  const [searchParams] = useSearch();
  
  
  // Parse the search parameters manually since wouter returns a string
  const getClientSecret = () => {
    
    // Try multiple methods to get the client_secret
    let clientSecret = null;
    
    // Method 1: From wouter searchParams
    if (searchParams) {
      let queryString = searchParams;
      if (!queryString.startsWith('?')) {
        queryString = '?' + queryString;
      }
      const urlParams = new URLSearchParams(queryString);
      clientSecret = urlParams.get('client_secret');
    }
    
    // Method 2: From window.location.search (fallback)
    if (!clientSecret && window.location.search) {
      const urlParams = new URLSearchParams(window.location.search);
      clientSecret = urlParams.get('client_secret');
    }
    
    // Method 3: Manual parsing from URL
    if (!clientSecret) {
      const url = window.location.href;
      const match = url.match(/[?&]client_secret=([^&]+)/);
      if (match) {
        clientSecret = decodeURIComponent(match[1]);
      }
    }
    
    return clientSecret;
  };
  
  const clientSecret = getClientSecret();

  if (!clientSecret) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Payment Error</h1>
          <p className="text-gray-600">No payment session found. Please try booking again.</p>
        </div>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <PaymentForm />
    </Elements>
  );
};

export default PaymentEscrow;
