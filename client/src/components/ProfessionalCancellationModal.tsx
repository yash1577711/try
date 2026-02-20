import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Clock, Calendar, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import professionalApi from '../api/professionalApi';

interface ProfessionalCancellationModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  appointmentTime: string;
  clientName: string;
  canCancel: boolean;
  timeRemaining?: number;
  cancellationWindow?: string;
  onCancelled?: () => void;
}

const ProfessionalCancellationModal: React.FC<ProfessionalCancellationModalProps> = ({
  isOpen,
  onClose,
  bookingId,
  appointmentTime,
  clientName,
  canCancel,
  timeRemaining,
  cancellationWindow,
  onCancelled
}) => {
  const { toast } = useToast();
  const [reason, setReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setReason('');
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canCancel) {
      toast({
        title: "Cannot Cancel",
        description: "The cancellation window has passed. Please contact TressMee support.",
        variant: "destructive"
      });
      return;
    }

    setIsCancelling(true);
    try {
      const cancellationData = {
        reason: reason.trim() || 'Cancelled by professional'
      };

      await professionalApi.cancelBookingByProfessional(bookingId, cancellationData);
      
      toast({
        title: "Appointment Cancelled",
        description: "The appointment has been cancelled and the client has been notified."
      });

      onCancelled?.();
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to cancel appointment.",
        variant: "destructive"
      });
    } finally {
      setIsCancelling(false);
    }
  };

  if (!isOpen) return null;

  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }) + ' at ' + new Date(dateTime).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimeRemaining = (hours: number) => {
    if (hours < 1) {
      const minutes = Math.round(hours * 60);
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
    return `${Math.round(hours)} hour${Math.round(hours) !== 1 ? 's' : ''}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center">
            <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Cancel Appointment</h2>
              <p className="text-sm text-gray-600 mt-1">
                Cancel appointment with {clientName}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Appointment Details */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-medium text-gray-900 mb-2">Appointment Details</h3>
            <div className="flex items-center text-sm text-gray-600 mb-1">
              <Calendar className="h-4 w-4 mr-2" />
              <span>{formatDateTime(appointmentTime)}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="h-4 w-4 mr-2" />
              <span>Client: {clientName}</span>
            </div>
          </div>

          {/* Cancellation Status */}
          {canCancel ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <Clock className="h-5 w-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    Cancellation Available
                  </h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>You can cancel this appointment within the allowed time window.</p>
                    {timeRemaining && timeRemaining > 0 && (
                      <p className="mt-1 font-medium">
                        Time remaining: {formatTimeRemaining(timeRemaining)}
                      </p>
                    )}
                    {cancellationWindow && (
                      <p className="mt-1 text-xs">
                        Window: {cancellationWindow}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Cannot Cancel
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>The cancellation window has passed.</p>
                    {cancellationWindow && (
                      <p className="mt-1 text-xs">
                        Window was: {cancellationWindow}
                      </p>
                    )}
                    <p className="mt-2 font-medium">
                      Please contact TressMee support for assistance.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Cancellation Form */}
          {canCancel && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="reason">Reason for Cancellation</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Please provide a reason for cancelling this appointment..."
                  rows={3}
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This reason will be shared with the client.
                </p>
              </div>

              {/* Warning */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-1">Important:</p>
                    <ul className="space-y-1 text-yellow-700">
                      <li>• The client will be notified immediately</li>
                      <li>• They can rebook with another professional</li>
                      <li>• This action cannot be undone</li>
                      <li>• Any pending reschedule requests will be cancelled</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isCancelling}
                >
                  Keep Appointment
                </Button>
                <Button
                  type="submit"
                  disabled={isCancelling}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isCancelling ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Cancel Appointment
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}

          {/* Actions when cannot cancel */}
          {!canCancel && (
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Close
              </Button>
              <Button
                type="button"
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => {
                  // You could implement a support contact feature here
                  toast({
                    title: "Contact Support",
                    description: "Please contact TressMee support for assistance with this cancellation.",
                  });
                }}
              >
                Contact Support
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfessionalCancellationModal;
