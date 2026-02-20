import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { CheckCircle, Clock, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import apiClient from '../api/apiClient.js';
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
  appointmentDate: string;
  appointmentTime: string;
  locationType: string;
  clientAddress?: string;
  professionalAddress?: string;
  specialInstructions?: string;
  status: string;
  paymentStatus: string;
  fundsReleased: boolean;
}

const ServiceCompletion = () => {
  const [, navigate] = useLocation();
  const { bookingId } = useParams();
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReleasing, setIsReleasing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        if (bookingId) {
          // Fetch booking data from API
          const response = await apiClient.get(`/api/v1/checkout/status/${bookingId}`);
          setBookingData(response.data.data);
        } else {
          // Load from localStorage as fallback
          const storedBooking = localStorage.getItem('pendingBooking');
          if (storedBooking) {
            const parsedData = JSON.parse(storedBooking);
            setBookingData(parsedData);
          }
        }
      } catch (err) {
        setError('Failed to load booking data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookingData();
  }, [bookingId]);

  const handleReleaseFunds = async () => {
    if (!bookingData) return;

    setIsReleasing(true);
    setError(null);

    try {
      const response = await apiClient.post('/api/v1/checkout/release-funds', {
        bookingId: bookingData.bookingId
      });

      if (response.data.success) {
        setSuccess(true);
        // Update booking data
        setBookingData(prev => prev ? { ...prev, fundsReleased: true, status: 'completed' } : null);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to release funds. Please try again.');
    } finally {
      setIsReleasing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-12 w-12 text-pink-500" />
      </div>
    );
  }

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Booking not found</h1>
          <p className="text-gray-600 mb-6">
            The booking you're looking for doesn't exist or you don't have permission to view it.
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

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-green-500 p-6 text-white text-center">
              <CheckCircle className="h-16 w-16 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Payment Released!</h1>
              <p className="text-green-100">Funds have been successfully transferred to the professional.</p>
            </div>
            
            <div className="p-6">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Service Completed</h2>
                <p className="text-gray-600">
                  Thank you for using TressMee! We hope you enjoyed your service with {bookingData.professionalName}.
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Service Details</h3>
                  <p className="text-gray-600">{bookingData.services[0]?.variationName}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(bookingData.appointmentDate).toLocaleDateString()} at {bookingData.appointmentTime}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Payment Summary</h3>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Paid</span>
                    <span className="font-semibold">${bookingData.totalPrice.toFixed(2)} CAD</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Professional Received</span>
                    <span>${(bookingData.totalPrice * 0.9).toFixed(2)} CAD</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  onClick={() => navigate('/')}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200"
                >
                  Back to Home
                </button>
                <button
                  onClick={() => navigate('/my-appointments')}
                  className="w-full bg-gray-100 text-gray-700 font-semibold py-3 px-6 rounded-lg hover:bg-gray-200 transition-all duration-200"
                >
                  View My Appointments
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <button 
          onClick={() => navigate('/my-appointments')}
          className="flex items-center gap-2 text-gray-600 font-semibold mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Appointments
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-6 text-white">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">Service Completion</h1>
                <p className="text-pink-100">Confirm your service and release payment</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-6">
              {/* Service Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Service Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Professional</span>
                    <span className="font-medium">{bookingData.professionalName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Service</span>
                    <span className="font-medium">{bookingData.services[0]?.variationName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date & Time</span>
                    <span className="font-medium">
                      {(() => {
                        const date = bookingData.appointmentDate ? new Date(bookingData.appointmentDate) : null;
                        const time = bookingData.appointmentTime ? new Date(bookingData.appointmentTime) : null;
                        if (!date) return bookingData.appointmentTime || 'N/A';
                        return `${formatDateInTimezone(date, getBrowserTimezone(), { 
                          weekday: 'long', 
                          month: 'long', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}${time ? ` at ${formatTimeInTimezone(time, getBrowserTimezone())}` : bookingData.appointmentTime ? ` at ${bookingData.appointmentTime}` : ''}`;
                      })()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location</span>
                    <span className="font-medium">
                      {bookingData.locationType === 'home' && 'At your address'}
                      {bookingData.locationType === 'salon' && 'At professional\'s salon'}
                      {bookingData.locationType === 'professional_home' && 'At professional\'s home'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Status */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">Payment Status</h3>
                <div className="space-y-2 text-sm text-blue-800">
                  <div className="flex justify-between">
                    <span>Payment Status</span>
                    <span className="font-medium">
                      {bookingData.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Pending'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Funds Status</span>
                    <span className="font-medium">
                      {bookingData.fundsReleased ? '✅ Released' : '🔒 In Escrow'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount</span>
                    <span className="font-medium">${bookingData.totalPrice.toFixed(2)} CAD</span>
                  </div>
                </div>
              </div>

              {/* Escrow Information */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-medium text-yellow-900 mb-2">🔒 Escrow Protection</h3>
                <div className="space-y-1 text-sm text-yellow-800">
                  <p>• Your payment is currently held in escrow</p>
                  <p>• Funds will be released to the professional after you confirm service completion</p>
                  <p>• You can request a refund if the service was not satisfactory</p>
                </div>
              </div>

              {/* Action Buttons */}
              {bookingData.paymentStatus === 'paid' && !bookingData.fundsReleased && (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="font-medium text-green-900 mb-2">Ready to Release Payment?</h3>
                    <p className="text-sm text-green-800 mb-4">
                      If you're satisfied with the service, you can release the payment to the professional. 
                      This action cannot be undone.
                    </p>
                    
                    {error && (
                      <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                        <AlertCircle className="h-5 w-5" />
                        <span className="text-sm">{error}</span>
                      </div>
                    )}

                    <button
                      onClick={handleReleaseFunds}
                      disabled={isReleasing}
                      className="w-full bg-green-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      {isReleasing ? (
                        <>
                          <Loader2 className="animate-spin h-5 w-5" />
                          Releasing Payment...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-5 w-5" />
                          Confirm Service Complete & Release Payment
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {bookingData.fundsReleased && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-800">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Payment Released Successfully</span>
                  </div>
                  <p className="text-sm text-green-700 mt-1">
                    Funds have been transferred to the professional.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceCompletion;
