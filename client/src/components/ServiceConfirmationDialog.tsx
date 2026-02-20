import React, { useState, useMemo } from 'react';
import apiClient from '../api/apiClient';
import { useLanguage } from '../contexts/LanguageContext';

interface ServiceConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  professionalName: string;
  amount: number;
  appointmentTime?: string; // ISO string of appointment start time
  onConfirmed: () => void;
}

const ServiceConfirmationDialog: React.FC<ServiceConfirmationDialogProps> = ({
  isOpen,
  onClose,
  bookingId,
  professionalName,
  amount,
  appointmentTime,
  onConfirmed
}) => {
  const { t } = useLanguage();
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Check if appointment time has passed
  const hasAppointmentPassed = useMemo(() => {
    if (!appointmentTime) return true; // If no time provided, allow confirmation
    const appointmentDate = new Date(appointmentTime);
    const now = new Date();
    return appointmentDate <= now;
  }, [appointmentTime]);

  const handleConfirm = async () => {
    // Prevent confirmation if appointment time hasn't passed
    if (!hasAppointmentPassed) {
      return;
    }
    
    setIsConfirming(true);
    setError(null);

    try {
      const response = await apiClient.post(`/bookings/${bookingId}/confirm-service`);
      
      // Show success message
      if (response.data?.data?.message) {
        // Show special message for mock payments
        if (response.data?.data?.isMockPayment) {
        }
      }
      
      onConfirmed();
      onClose();
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || t('notifications.failedToConfirmService');
      setError(errorMessage);
    } finally {
      setIsConfirming(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-[95vw] sm:max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('appointments.confirmService')}</h2>
        
        {/* Question/Prompt */}
        {hasAppointmentPassed ? (
          <p className="text-sm sm:text-base text-gray-700 mb-4 sm:mb-6 font-sans">
            {t('appointments.confirmServiceMessage') || 'Are you sure you want to confirm this service as completed?'}
          </p>
        ) : (
          <div className="p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4 sm:mb-6">
            <p className="text-yellow-800 text-sm sm:text-base font-medium">
              {t('appointments.cannotConfirmServiceYet')}
            </p>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="p-2 sm:p-3 bg-red-50 border border-red-200 rounded-lg mb-3 sm:mb-4" style={{ borderWidth: '1px' }}>
            <p className="text-red-800 text-xs sm:text-sm">{error}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 sm:py-2 text-[#FF63E9] font-medium bg-white border border-[#FF63E9] rounded-lg hover:bg-gray-50 transition-colors text-sm sm:text-base"
            style={{ borderWidth: '1px' }}
          >
            {t('common.cancel') || 'Cancel'}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isConfirming || !hasAppointmentPassed}
            className="flex-1 px-4 py-2.5 sm:py-2 text-white font-medium bg-[#FF63E9] rounded-lg hover:bg-[#FF63E9]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
          >
            {isConfirming ? (t('appointments.confirming') || 'Confirming...') : (t('appointments.confirmService') || 'Confirm Service')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceConfirmationDialog;
