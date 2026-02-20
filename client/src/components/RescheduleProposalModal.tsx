import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Clock, Calendar, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import professionalApi from '../api/professionalApi';
import { 
  getValidationNow, 
  isTimeNotPast, 
  isTimeInFuture, 
  convertLocalToUTC,
  formatTimeForDisplay 
} from '../utils/timeUtils';

interface RescheduleProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  originalStartTime: string;
  originalEndTime: string;
  clientName: string;
  onProposalCreated?: () => void;
}

interface ProposedTime {
  startTime: string;
  endTime: string;
}

const RescheduleProposalModal: React.FC<RescheduleProposalModalProps> = ({
  isOpen,
  onClose,
  bookingId,
  originalStartTime,
  originalEndTime,
  clientName,
  onProposalCreated
}) => {
  const { toast } = useToast();
  const [proposedTimes, setProposedTimes] = useState<ProposedTime[]>([
    { startTime: '', endTime: '' },
    { startTime: '', endTime: '' },
    { startTime: '', endTime: '' }
  ]);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setProposedTimes([
        { startTime: '', endTime: '' },
        { startTime: '', endTime: '' },
        { startTime: '', endTime: '' }
      ]);
      setReason('');
      setErrors({});
    }
  }, [isOpen]);

  // Remove add/remove functionality - always exactly 3 time slots
  const addTimeSlot = () => {
    // Disabled - always exactly 3 time slots
  };

  const removeTimeSlot = (index: number) => {
    // Disabled - always exactly 3 time slots
  };

  const updateTimeSlot = (index: number, field: 'startTime' | 'endTime', value: string) => {
    const updated = [...proposedTimes];
    updated[index][field] = value;
    setProposedTimes(updated);
    
    // Clear error for this field
    const errorKey = `${field}_${index}`;
    if (errors[errorKey]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    const now = getValidationNow();

    // Check that all 3 time slots are filled
    const filledSlots = proposedTimes.filter(time => time.startTime && time.endTime).length;
    if (filledSlots !== 3) {
      newErrors.general = 'You must provide exactly 3 time options.';
    }

    proposedTimes.forEach((time, index) => {
      if (!time.startTime) {
        newErrors[`startTime_${index}`] = 'Start time is required';
      } else {
        // Check if time is in the future (not past dates)
        if (!isTimeNotPast(time.startTime)) {
          newErrors[`startTime_${index}`] = 'All proposed times must be in the future. Cannot select past dates.';
        }
        // Check if time is at least 1 hour in the future
        else if (!isTimeInFuture(time.startTime, 1)) {
          newErrors[`startTime_${index}`] = 'All proposed times must be at least 1 hour in the future.';
        }
      }

      if (!time.endTime) {
        newErrors[`endTime_${index}`] = 'End time is required';
      } else if (time.startTime && time.endTime) {
        const startTime = new Date(time.startTime);
        const endTime = new Date(time.endTime);
        if (endTime <= startTime) {
          newErrors[`endTime_${index}`] = 'End time must be after start time';
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const proposalData = {
        bookingId,
        proposedTimes: proposedTimes.map(time => ({
          startTime: convertLocalToUTC(time.startTime),
          endTime: convertLocalToUTC(time.endTime)
        })),
        reason: reason.trim() || undefined
      };

      await professionalApi.createRescheduleProposal(proposalData);
      
      toast({
        title: "Success",
        description: "Reschedule proposal sent to client successfully."
      });

      onProposalCreated?.();
      onClose();
    } catch (error: any) {
      // Extract the specific error message from the backend response
      // Prioritize backend message, then axios error message, then fallback
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Failed to create reschedule proposal. Please try again.";
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const formatDateTime = (dateTime: string) => {
    return formatTimeForDisplay(dateTime);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-[95vw] sm:max-w-md md:max-w-lg lg:max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 border-b gap-3 sm:gap-0">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Propose Reschedule</h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Send new time options to {clientName}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 self-end sm:self-auto"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Original Appointment */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Original Appointment</h3>
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="h-4 w-4 mr-2" />
              <span>{formatDateTime(originalStartTime)}</span>
            </div>
          </div>

          {/* Proposed Times */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">Proposed New Times (3 Required)</h3>
            </div>

            <div className="space-y-4">
              {proposedTimes.map((time, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">
                      Option {index + 1} (Required)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`startTime_${index}`}>Start Time</Label>
                      <Input
                        id={`startTime_${index}`}
                        type="datetime-local"
                        value={time.startTime}
                        onChange={(e) => updateTimeSlot(index, 'startTime', e.target.value)}
                        min={new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)}
                        className={errors[`startTime_${index}`] ? 'border-red-500' : ''}
                      />
                      {errors[`startTime_${index}`] && (
                        <p className="text-sm text-red-600 mt-1">{errors[`startTime_${index}`]}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor={`endTime_${index}`}>End Time</Label>
                      <Input
                        id={`endTime_${index}`}
                        type="datetime-local"
                        value={time.endTime}
                        onChange={(e) => updateTimeSlot(index, 'endTime', e.target.value)}
                        min={new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)}
                        className={errors[`endTime_${index}`] ? 'border-red-500' : ''}
                      />
                      {errors[`endTime_${index}`] && (
                        <p className="text-sm text-red-600 mt-1">{errors[`endTime_${index}`]}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500 mt-2">
              You must provide exactly 3 new time options. Each time must be at least 1 hour in the future.
            </p>
            {errors.general && (
              <p className="text-sm text-red-600 mt-2">{errors.general}</p>
            )}
          </div>

          {/* Reason (Optional) */}
          <div>
            <Label htmlFor="reason">Reason for Reschedule (Optional)</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Let the client know why you need to reschedule..."
              rows={3}
              className="mt-1"
            />
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">What happens next?</p>
                <ul className="space-y-1 text-blue-700">
                  <li>• The client will receive email, SMS, and app notifications</li>
                  <li>• They can accept one of your proposed times or decline</li>
                  <li>• The original appointment remains unchanged until they respond</li>
                  <li>• The proposal will expire automatically if not responded to</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row justify-end gap-3 sm:space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-pink-600 hover:bg-pink-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4 mr-2" />
                  Send Proposal
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RescheduleProposalModal;
