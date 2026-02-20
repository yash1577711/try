import React, { useState, useEffect } from 'react';
import { Clock, X, RotateCcw, AlertTriangle, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import professionalApi from '../api/professionalApi';
import RescheduleProposalModal from './RescheduleProposalModal';
import ProfessionalCancellationModal from './ProfessionalCancellationModal';

interface AppointmentActionsProps {
  bookingId: string;
  appointmentTime: string;
  clientName: string;
  professionalName: string;
  status: string;
  userType: 'professional' | 'client';
  onActionCompleted?: () => void;
}

interface CancellationEligibility {
  canCancel: boolean;
  reason?: string;
  timeRemaining?: number;
  cancellationWindow?: string;
}

const AppointmentActions: React.FC<AppointmentActionsProps> = ({
  bookingId,
  appointmentTime,
  clientName,
  professionalName,
  status,
  userType,
  onActionCompleted
}) => {
  const { toast } = useToast();
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [cancellationEligibility, setCancellationEligibility] = useState<CancellationEligibility | null>(null);
  const [isLoadingEligibility, setIsLoadingEligibility] = useState(false);

  // Check if appointment is in a valid state for actions
  const isValidForActions = ['pending', 'pending_payment', 'confirmed'].includes(status);

  // Load cancellation eligibility for professionals
  useEffect(() => {
    if (userType === 'professional' && isValidForActions) {
      checkCancellationEligibility();
    }
  }, [bookingId, userType, isValidForActions]);

  const checkCancellationEligibility = async () => {
    setIsLoadingEligibility(true);
    try {
      const response = await professionalApi.checkCancellationEligibility(bookingId);
      setCancellationEligibility(response.data.data);
    } catch (error) {
      setCancellationEligibility({ canCancel: false, reason: 'Unable to check eligibility' });
    } finally {
      setIsLoadingEligibility(false);
    }
  };

  const handleRescheduleClick = () => {
    if (userType === 'professional') {
      setShowRescheduleModal(true);
    } else {
      // For clients, this would typically open a different modal or redirect
      toast({
        title: "Contact Professional",
        description: "Please contact your beauty professional to request a reschedule.",
      });
    }
  };

  const handleCancellationClick = () => {
    if (userType === 'professional') {
      setShowCancellationModal(true);
    } else {
      // For clients, this would typically open the existing cancellation dialog
      toast({
        title: "Cancel Appointment",
        description: "Please use the cancel button in your appointments list.",
      });
    }
  };

  const handleActionCompleted = () => {
    onActionCompleted?.();
    setShowRescheduleModal(false);
    setShowCancellationModal(false);
  };

  // Don't show actions for completed, cancelled, or no-show appointments
  if (!isValidForActions) {
    return null;
  }

  // For professionals
  if (userType === 'professional') {
    return (
      <>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRescheduleClick}
            className="text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            <RotateCcw className="h-4 w-4 mr-1" />
            Reschedule
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancellationClick}
            disabled={isLoadingEligibility}
            className={`${
              cancellationEligibility?.canCancel
                ? 'text-red-600 border-red-200 hover:bg-red-50'
                : 'text-gray-400 border-gray-200 cursor-not-allowed'
            }`}
          >
            <X className="h-4 w-4 mr-1" />
            {isLoadingEligibility ? 'Checking...' : 'Cancel'}
          </Button>
        </div>

        {/* Reschedule Modal */}
        <RescheduleProposalModal
          isOpen={showRescheduleModal}
          onClose={() => setShowRescheduleModal(false)}
          bookingId={bookingId}
          originalStartTime={appointmentTime}
          originalEndTime={appointmentTime} // You might want to calculate this based on service duration
          clientName={clientName}
          onProposalCreated={handleActionCompleted}
        />

        {/* Cancellation Modal */}
        <ProfessionalCancellationModal
          isOpen={showCancellationModal}
          onClose={() => setShowCancellationModal(false)}
          bookingId={bookingId}
          appointmentTime={appointmentTime}
          clientName={clientName}
          canCancel={cancellationEligibility?.canCancel || false}
          timeRemaining={cancellationEligibility?.timeRemaining}
          cancellationWindow={cancellationEligibility?.cancellationWindow}
          onCancelled={handleActionCompleted}
        />
      </>
    );
  }

  // For clients - show limited actions
  return (
    <div className="flex items-center space-x-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleRescheduleClick}
        className="text-blue-600 border-blue-200 hover:bg-blue-50"
      >
        <Clock className="h-4 w-4 mr-1" />
        Request Reschedule
      </Button>
    </div>
  );
};

export default AppointmentActions;
