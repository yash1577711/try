import React, { useState, useEffect } from 'react';
import { X, Clock, Calendar, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import bookingApi from '../api/bookingApi';

interface RescheduleResponseModalProps {
  isOpen: boolean;
  onClose: () => void;
  proposalId: string;
  professionalName: string;
  originalStartTime: string;
  originalEndTime: string;
  proposedTimes: Array<{
    startTime: string;
    endTime: string;
    isSelected?: boolean;
  }>;
  expiresAt: string;
  reason?: string;
  onResponseSubmitted?: () => void;
}

const RescheduleResponseModal: React.FC<RescheduleResponseModalProps> = ({
  isOpen,
  onClose,
  proposalId,
  professionalName,
  originalStartTime,
  originalEndTime,
  proposedTimes,
  expiresAt,
  reason,
  onResponseSubmitted
}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTimeIndex, setSelectedTimeIndex] = useState<number | null>(null);
  const [response, setResponse] = useState<'accepted' | 'declined' | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  // Check if proposal is expired
  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      const expirationTime = new Date(expiresAt);
      setIsExpired(now > expirationTime);
    }
  }, [isOpen, expiresAt]);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSelectedTimeIndex(null);
      setResponse(null);
      setDeclineReason('');
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isExpired) {
      toast({
        title: "Proposal Expired",
        description: "This reschedule proposal has expired.",
        variant: "destructive"
      });
      return;
    }

    if (!response) {
      toast({
        title: "Please Choose",
        description: "Please choose to accept or decline the proposal.",
        variant: "destructive"
      });
      return;
    }

    if (response === 'accepted' && selectedTimeIndex === null) {
      toast({
        title: "Please Select Time",
        description: "Please select one of the proposed times.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const responseData = {
        response,
        selectedTimeIndex: response === 'accepted' ? selectedTimeIndex : undefined
      };

      await bookingApi.respondToRescheduleProposal(proposalId, responseData);
      
      // Invalidate professional calendar queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['professionalAppointments'] });
      queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
      queryClient.invalidateQueries({ queryKey: ['myAppointments'] });
      queryClient.invalidateQueries({ queryKey: ['rescheduleProposals'] });
      
      toast({
        title: "Response Sent",
        description: response === 'accepted' 
          ? "You have accepted the reschedule proposal." 
          : "You have declined the reschedule proposal."
      });

      onResponseSubmitted?.();
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to submit response.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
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

  const formatTimeRemaining = (expirationTime: string) => {
    const now = new Date();
    const expiration = new Date(expirationTime);
    const diffMs = expiration.getTime() - now.getTime();
    
    if (diffMs <= 0) return 'Expired';
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    } else {
      return `${diffMinutes}m`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Reschedule Request</h2>
            <p className="text-sm text-gray-600 mt-1">
              {professionalName} has requested to reschedule your appointment
            </p>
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
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Original Appointment */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Original Appointment</h3>
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="h-4 w-4 mr-2" />
              <span>{formatDateTime(originalStartTime)}</span>
            </div>
          </div>

          {/* Reason (if provided) */}
          {reason && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Reason for Reschedule</h3>
              <p className="text-sm text-blue-800">{reason}</p>
            </div>
          )}

          {/* Expiration Warning */}
          <div className={`p-4 rounded-lg ${isExpired ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'}`}>
            <div className="flex items-start">
              <AlertCircle className={`h-5 w-5 mt-0.5 mr-3 flex-shrink-0 ${isExpired ? 'text-red-600' : 'text-yellow-600'}`} />
              <div className={`text-sm ${isExpired ? 'text-red-800' : 'text-yellow-800'}`}>
                <p className="font-medium mb-1">
                  {isExpired ? 'Proposal Expired' : 'Response Required'}
                </p>
                <p>
                  {isExpired 
                    ? 'This reschedule proposal has expired. The original appointment time remains unchanged.'
                    : `Please respond by ${formatDateTime(expiresAt)} (${formatTimeRemaining(expiresAt)} remaining)`
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Proposed Times */}
          {!isExpired && (
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Choose New Time</h3>
              <div className="space-y-3">
                {proposedTimes.map((time, index) => (
                  <div
                    key={index}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedTimeIndex === index
                        ? 'border-pink-500 bg-pink-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => {
                      setSelectedTimeIndex(index);
                      setResponse('accepted');
                    }}
                  >
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                        selectedTimeIndex === index
                          ? 'border-pink-500 bg-pink-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedTimeIndex === index && (
                          <div className="w-2 h-2 bg-white rounded-full m-0.5" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="h-4 w-4 mr-2" />
                          <span>{formatDateTime(time.startTime)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Response Options */}
          {!isExpired && (
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Your Response</h3>
              <div className="space-y-3">
                {/* Accept Option */}
                <div
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    response === 'accepted'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setResponse('accepted')}
                >
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                      response === 'accepted'
                        ? 'border-green-500 bg-green-500'
                        : 'border-gray-300'
                    }`}>
                      {response === 'accepted' && (
                        <div className="w-2 h-2 bg-white rounded-full m-0.5" />
                      )}
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                      <span className="font-medium text-green-800">Accept Reschedule</span>
                    </div>
                  </div>
                  <p className="text-sm text-green-700 mt-1 ml-7">
                    Choose one of the proposed times above
                  </p>
                </div>

                {/* Decline Option */}
                <div
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    response === 'declined'
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setResponse('declined')}
                >
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                      response === 'declined'
                        ? 'border-red-500 bg-red-500'
                        : 'border-gray-300'
                    }`}>
                      {response === 'declined' && (
                        <div className="w-2 h-2 bg-white rounded-full m-0.5" />
                      )}
                    </div>
                    <div className="flex items-center">
                      <XCircle className="h-5 w-5 text-red-600 mr-2" />
                      <span className="font-medium text-red-800">Decline Reschedule</span>
                    </div>
                  </div>
                  <p className="text-sm text-red-700 mt-1 ml-7">
                    Keep the original appointment time
                  </p>
                </div>
              </div>

              {/* Decline Reason */}
              {response === 'declined' && (
                <div className="mt-4">
                  <Label htmlFor="declineReason">Reason for Declining (Optional)</Label>
                  <Textarea
                    id="declineReason"
                    value={declineReason}
                    onChange={(e) => setDeclineReason(e.target.value)}
                    placeholder="Let the professional know why you're declining..."
                    rows={3}
                    className="mt-1"
                  />
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              {isExpired ? 'Close' : 'Cancel'}
            </Button>
            {!isExpired && (
              <Button
                type="submit"
                disabled={isSubmitting || !response || (response === 'accepted' && selectedTimeIndex === null)}
                className={`${
                  response === 'accepted' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    {response === 'accepted' ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Accept
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 mr-2" />
                        Decline
                      </>
                    )}
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default RescheduleResponseModal;
