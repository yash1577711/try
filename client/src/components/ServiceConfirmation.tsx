import React, { useState } from 'react';
import { CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';
import apiClient from '../api/apiClient';

interface ServiceConfirmationProps {
  bookingId: string;
  professionalName: string;
  serviceDate: string;
  serviceTime: string;
  totalAmount: number;
  professionalAmount: number;
  commissionAmount: number;
  onServiceConfirmed: () => void;
}

const ServiceConfirmation: React.FC<ServiceConfirmationProps> = ({
  bookingId,
  professionalName,
  serviceDate,
  serviceTime,
  totalAmount,
  professionalAmount,
  commissionAmount,
  onServiceConfirmed
}) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleConfirmService = async () => {
    setIsConfirming(true);
    setError(null);

    try {
      const response = await apiClient.post(`/bookings/${bookingId}/confirm-service`);
      
      if (response.data.success) {
        setIsConfirmed(true);
        onServiceConfirmed();
      } else {
        setError(response.data.message || 'Failed to confirm service');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to confirm service. Please try again.');
    } finally {
      setIsConfirming(false);
    }
  };

  if (isConfirmed) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-green-900 mb-2">Service Confirmed!</h3>
        <p className="text-green-700">
          Payment of ${professionalAmount.toFixed(2)} has been released to {professionalName}.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-start gap-4 mb-6">
        <Clock className="h-6 w-6 text-pink-500 mt-1" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Service Completion</h3>
          <p className="text-gray-600">
            Please confirm that you received the service from {professionalName} on {serviceDate} at {serviceTime}.
          </p>
        </div>
      </div>

      {/* Payment Details */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-semibold text-gray-900 mb-3">Payment Details</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Total paid:</span>
            <span className="font-medium">${totalAmount.toFixed(2)} CAD</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Professional receives:</span>
            <span className="font-medium">${professionalAmount.toFixed(2)} CAD</span>
          </div>
          {commissionAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Platform commission:</span>
              <span className="font-medium">${commissionAmount.toFixed(2)} CAD</span>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span className="text-red-800 text-sm">{error}</span>
          </div>
        </div>
      )}

      {/* Confirm Button */}
      <button
        onClick={handleConfirmService}
        disabled={isConfirming}
        className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
      >
        {isConfirming ? (
          <>
            <Loader2 className="animate-spin h-5 w-5" />
            Confirming Service...
          </>
        ) : (
          <>
            <CheckCircle className="h-5 w-5" />
            Confirm Service Completion
          </>
        )}
      </button>
    </div>
  );
};

export default ServiceConfirmation;
