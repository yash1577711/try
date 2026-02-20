import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { CheckCircle, Calendar, MapPin, Clock, User, CreditCard, AlertCircle, DollarSign, Info } from 'lucide-react';
import apiClient from '../api/apiClient';
import { formatDateInTimezone, formatTimeInTimezone, getBrowserTimezone } from '../utils/timeUtils';

interface BookingData {
  bookingId: string;
  professionalId: string;
  professionalName: string;
  services: Array<{
    _id: string;
    variationName: string;
    price: number;
    duration: number;
  }>;
  totalPrice: number;
  baseTotal: number;
  travelFee: number;
  stripeFee: number;
  taxes: number;
  commissionAmount: number;
  professionalAmount: number;
  appointmentDate: string;
  appointmentTime: string;
  locationType: string;
  clientAddress?: string;
  professionalAddress?: string;
  specialInstructions?: string;
  paymentMethod: string;
  isDepositOnly: boolean;
  message: string;
}

const Confirmation = () => {
  const { bookingId } = useParams();
  const [, navigate] = useLocation();
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showProcessingFeeBreakdown, setShowProcessingFeeBreakdown] = useState(false);

  useEffect(() => {
    const loadBookingData = async () => {
      try {
        // First try to get from localStorage
        const storedBooking = localStorage.getItem('pendingBooking');
        if (storedBooking) {
          const parsedData = JSON.parse(storedBooking);
          setBookingData(parsedData);
          setIsLoading(false);
          return;
        }

        // If not in localStorage, fetch from API
        if (bookingId) {
          const response = await apiClient.get(`/bookings/${bookingId}`);
          if (response.data.success) {
            setBookingData(response.data.data.booking);
          } else {
            setError('Booking not found');
          }
        } else {
          setError('No booking ID provided');
        }
      } catch (err) {
        setError('Failed to load booking information');
      } finally {
        setIsLoading(false);
      }
    };

    loadBookingData();
  }, [bookingId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (error || !bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking Not Found</h1>
          <p className="text-gray-600 mb-6">{error || "Could not load booking information."}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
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
          {/* Success Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-white text-center">
            <CheckCircle className="h-16 w-16 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
            <p className="text-green-100 text-lg">Your appointment has been scheduled</p>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Booking Details */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Booking Details</h2>
                
                {/* Professional */}
                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <User className="h-6 w-6 text-pink-500 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Professional</h3>
                    <p className="text-gray-600">{bookingData.professionalName}</p>
                  </div>
                </div>

                {/* Services */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-3">Services Booked</h3>
                  <div className="space-y-3">
                    {bookingData.services.map((service, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">{service.variationName}</p>
                          <p className="text-sm text-gray-500">{service.duration} minutes</p>
                        </div>
                        <p className="font-semibold text-gray-900">${service.price}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <MapPin className="h-6 w-6 text-pink-500 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Location</h3>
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
                </div>

                {/* Date & Time */}
                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <Calendar className="h-6 w-6 text-pink-500 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Appointment</h3>
                    <p className="text-gray-600">
                      {formatDateInTimezone(new Date(bookingData.appointmentDate), getBrowserTimezone(), {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                    <p className="text-gray-600">
                      {bookingData.appointmentTime ? formatTimeInTimezone(new Date(bookingData.appointmentTime), getBrowserTimezone(), { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      }) : bookingData.appointmentTime}
                    </p>
                  </div>
                </div>

                {/* Special Instructions */}
                {bookingData.specialInstructions && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-2">Special Instructions</h3>
                    <p className="text-gray-600">{bookingData.specialInstructions}</p>
                  </div>
                )}
              </div>

              {/* Payment Information */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Payment Information</h2>
                
                {/* Payment Method */}
                <div className="flex items-center gap-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <CreditCard className="h-6 w-6 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-blue-900">Payment Method</h3>
                    <p className="text-blue-700 capitalize">{bookingData.paymentMethod}</p>
                    <p className="text-sm text-blue-600 mt-1">
                      {bookingData.paymentMethod === 'cash' && 'Pay directly to the professional'}
                      {bookingData.paymentMethod === 'interac' && 'Pay via Interac e-Transfer'}
                    </p>
                  </div>
                </div>

                {/* Booking Summary */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-4">Booking Summary</h3>
                  
                  {/* Service Fee Section */}
                  <div className="space-y-2 border-b border-gray-200 pb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-800 font-medium">Service Fee</span>
                      <span className="text-gray-900 font-semibold">${(bookingData.baseTotal - bookingData.travelFee).toFixed(2)}</span>
                    </div>
                    {bookingData.travelFee > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-800 font-medium">Travel Fee</span>
                        <span className="text-gray-900 font-semibold">${bookingData.travelFee.toFixed(2)}</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center font-bold border-t border-gray-200 pt-2">
                      <span className="text-gray-800">Subtotal</span>
                      <span className="text-gray-900">${bookingData.baseTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Payment Details Section */}
                  <div className="pt-4 space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Deposit</span>
                      <span className="text-gray-900 font-semibold">${(bookingData.baseTotal - bookingData.stripeFee).toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-1">
                        <span className="text-gray-600">Processing fees •</span>
                        <button
                          onClick={() => setShowProcessingFeeBreakdown(!showProcessingFeeBreakdown)}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                          title="Click to see fee breakdown"
                        >
                          <Info className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-gray-900 font-semibold">${bookingData.stripeFee.toFixed(2)}</span>
                    </div>
                    
                    {showProcessingFeeBreakdown && (
                      <div className="ml-4 mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-blue-700">Stripe Processing Fee (2.9% + 30¢)</span>
                            <span className="text-blue-800 font-medium">${bookingData.stripeFee.toFixed(2)}</span>
                          </div>
                          <div className="text-blue-600">
                            <p>• 2.9% of transaction amount</p>
                            <p>• $0.30 fixed fee per transaction</p>
                            <p>• Secure payment processing by Stripe</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center font-bold border-t border-gray-200 pt-2">
                      <span className="text-gray-800">Total to Pay Now (before tax)</span>
                      <span className="text-xl text-gray-900">${(bookingData.baseTotal + bookingData.stripeFee).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Deposit Information */}
                {bookingData.isDepositOnly && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h3 className="font-semibold text-yellow-900 mb-3 flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Deposit Required
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-yellow-800">Deposit Amount:</span>
                        <span className="font-medium">${bookingData.totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-yellow-800">Remaining Amount:</span>
                        <span className="font-medium">${(bookingData.baseTotal - bookingData.totalPrice).toFixed(2)}</span>
                      </div>
                      <p className="text-xs text-yellow-700 mt-2">
                        {bookingData.message}
                      </p>
                    </div>
                  </div>
                )}

                {/* Commission Info */}
                {bookingData.commissionAmount > 0 && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h3 className="font-semibold text-blue-900 mb-3">Payment Distribution</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-blue-800">Professional receives:</span>
                        <span className="font-medium">${bookingData.professionalAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-800">Platform commission:</span>
                        <span className="font-medium">${bookingData.commissionAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Reminder */}
                {(bookingData.paymentMethod === 'cash' || bookingData.paymentMethod === 'interac') && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                    <div className="flex items-start gap-2">
                      <div className="text-yellow-600 mt-0.5">💡</div>
                      <div>
                        <p className="text-sm text-yellow-800 font-medium">
                          You'll pay the remaining balance of <strong>${(bookingData.professionalAmount || 0).toFixed(2)}</strong> directly to your beauty professional at the appointment.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Next Steps */}
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">What's Next?</h3>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• You'll receive a confirmation email shortly</li>
                    <li>• The professional will confirm your appointment</li>
                    <li>• {bookingData.paymentMethod === 'cash' ? 'Bring cash payment to your appointment' : bookingData.paymentMethod === 'interac' ? 'Send Interac payment before your appointment' : 'Payment completed online'}</li>
                    <li>• You can track your booking in your dashboard</li>
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={() => navigate('/my-appointments')}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
                  >
                    View My Appointments
                  </button>
                  <button
                    onClick={() => navigate('/')}
                    className="w-full bg-gray-100 text-gray-700 font-semibold py-3 px-6 rounded-lg hover:bg-gray-200 transition-all duration-200"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Confirmation;
