import React, { useState, useEffect } from 'react';
import { Clock, Calendar, User, AlertCircle, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import bookingApi from '../api/bookingApi';
import professionalApi from '../api/professionalApi';
import RescheduleResponseModal from './RescheduleResponseModal';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDateInTimezone, formatTimeInTimezone, getBrowserTimezone } from '@/utils/timeUtils';

interface RescheduleProposal {
  _id: string;
  booking: {
    _id: string;
    bookingStartTime: string;
    bookingEndTime: string;
    status: string;
  };
  professional: {
    _id: string;
    firstName: string;
    lastName: string;
    businessName?: string;
    avatar?: string;
  };
  client: {
    _id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  proposedTimes: Array<{
    startTime: string;
    endTime: string;
    isSelected?: boolean;
  }>;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  expiresAt: string;
  reason?: string;
  createdAt: string;
}

interface RescheduleProposalsListProps {
  userType: 'professional' | 'client';
  limit?: number;
  showHeader?: boolean;
}

const RescheduleProposalsList: React.FC<RescheduleProposalsListProps> = ({
  userType,
  limit = 5,
  showHeader = true
}) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedProposal, setSelectedProposal] = useState<RescheduleProposal | null>(null);
  const [showResponseModal, setShowResponseModal] = useState(false);

  // Fetch reschedule proposals
  const { data: proposalsData, isLoading, error, refetch } = useQuery({
    queryKey: ['rescheduleProposals', userType],
    queryFn: () => {
      if (userType === 'professional') {
        return professionalApi.getMyRescheduleProposals({ limit });
      } else {
        return bookingApi.getMyRescheduleProposals({ limit });
      }
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute to check for expired proposals
  });

  const allProposals = proposalsData?.data?.data?.proposals || [];
  
  // Filter proposals based on user type and status
  const proposals = allProposals.filter((proposal: RescheduleProposal) => {
    if (userType === 'client') {
      // For clients, show pending proposals that they can respond to
      return proposal.status === 'pending';
    } else {
      // For professionals, show all their proposals
      return true;
    }
  });

  const handleProposalClick = (proposal: RescheduleProposal) => {
    if (userType === 'client' && proposal.status === 'pending') {
      setSelectedProposal(proposal);
      setShowResponseModal(true);
    }
  };

  const handleResponseSubmitted = () => {
    setShowResponseModal(false);
    setSelectedProposal(null);
    refetch();
  };

  const formatDateTime = (dateTime: string) => {
    const browserTimezone = getBrowserTimezone();
    return formatDateInTimezone(new Date(dateTime), browserTimezone, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }) + ' at ' + formatTimeInTimezone(new Date(dateTime), browserTimezone, {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimeRemaining = (expirationTime: string) => {
    const now = new Date();
    const expiration = new Date(expirationTime);
    const diffMs = expiration.getTime() - now.getTime();
    
    if (diffMs <= 0) return t('rescheduleProposals.expired');
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    } else {
      return `${diffMinutes}m`;
    }
  };

  const getStatusBadge = (status: string, expiresAt: string) => {
    const isExpired = new Date() > new Date(expiresAt);
    
    if (isExpired && status === 'pending') {
      return <Badge variant="secondary" className="bg-gray-100 text-gray-600">{t('rescheduleProposals.expired')}</Badge>;
    }
    
    switch (status) {
      case 'pending':
        return <Badge variant="default" className="bg-yellow-100 text-yellow-800">{t('rescheduleProposals.pending')}</Badge>;
      case 'accepted':
        return <Badge variant="default" className="bg-green-100 text-green-800">{t('rescheduleProposals.accepted')}</Badge>;
      case 'declined':
        return <Badge variant="default" className="bg-red-100 text-red-800">{t('rescheduleProposals.declined')}</Badge>;
      case 'expired':
        return <Badge variant="secondary" className="bg-gray-100 text-gray-600">{t('rescheduleProposals.expired')}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              {t('rescheduleProposals.rescheduleRequests')}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>{t('rescheduleProposals.loadingRescheduleRequests')}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              {t('rescheduleProposals.rescheduleRequests')}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="text-center py-8">
            <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <p className="text-red-600">{t('rescheduleProposals.failedToLoad')}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2">
              {t('rescheduleProposals.tryAgain')}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (proposals.length === 0) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              {t('rescheduleProposals.rescheduleRequests')}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="text-center py-8">
            <Clock className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">{t('rescheduleProposals.noPendingRequests')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div>
        {showHeader && (
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t('rescheduleProposals.rescheduleRequests')}</h2>
        )}
        <div className="space-y-4">
          {proposals.map((proposal: RescheduleProposal) => {
            const isExpired = new Date() > new Date(proposal.expiresAt);
            const isClickable = userType === 'client' && proposal.status === 'pending' && !isExpired;
            
            return (
              <div
                key={proposal._id}
                className={`bg-[#FFE5F7] border border-[#FFE5F7] rounded-lg p-4 ${
                  isClickable 
                    ? 'cursor-pointer hover:bg-[#FFD9F0] transition-colors' 
                    : ''
                }`}
                onClick={() => isClickable && handleProposalClick(proposal)}
              >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        {userType === 'client' && proposal.professional.avatar ? (
                          <img src={proposal.professional.avatar} alt={t('rescheduleProposals.professional')} className="w-12 h-12 rounded-full object-cover" />
                        ) : userType === 'professional' && proposal.client.avatar ? (
                          <img src={proposal.client.avatar} alt={t('rescheduleProposals.client')} className="w-12 h-12 rounded-full object-cover" />
                        ) : (
                          <User className="h-6 w-6 text-gray-500" />
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mt-1 text-center">{t('rescheduleProposals.beautyProfessional')}</p>
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <div className="text-sm text-gray-700">
                        <span className="font-medium">{t('rescheduleProposals.original')} </span>
                        {formatDateTime(proposal.booking.bookingStartTime)} - {formatTimeInTimezone(new Date(proposal.booking.bookingEndTime), getBrowserTimezone(), { hour: '2-digit', minute: '2-digit' })} ({Math.round((new Date(proposal.booking.bookingEndTime).getTime() - new Date(proposal.booking.bookingStartTime).getTime()) / (1000 * 60 * 60) * 10) / 10} {Math.round((new Date(proposal.booking.bookingEndTime).getTime() - new Date(proposal.booking.bookingStartTime).getTime()) / (1000 * 60 * 60) * 10) / 10 !== 1 ? t('rescheduleProposals.hours') : t('rescheduleProposals.hour')}).
                      </div>
                      
                      <div className="text-sm text-gray-700">
                        <span className="font-medium">{t('rescheduleProposals.timeSlotsProposed')} </span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {proposal.proposedTimes.slice(0, 3).map((timeSlot: { startTime: string; endTime: string }, idx: number) => (
                            <span
                              key={idx}
                              className="bg-[#FFE5F7] text-[#FF63E9] px-3 py-1 rounded text-xs font-medium border border-[#FF63E9]"
                            >
                              {formatTimeInTimezone(new Date(timeSlot.startTime), getBrowserTimezone(), { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          ))}
                          {proposal.proposedTimes.length > 3 && (
                            <span className="text-xs text-gray-500">
                              {proposal.proposedTimes.length} {t('rescheduleProposals.timeSlotsProposed').replace(':', '')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {isClickable && (
                      <div className="flex-shrink-0">
                        <Button 
                          className="bg-[#FFE5F7] text-[#FF63E9] hover:bg-[#FFD9F0] border border-[#FF63E9]"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleProposalClick(proposal);
                          }}
                        >
                          {t('rescheduleProposals.respondToRequest')}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      {/* Response Modal */}
      {selectedProposal && (
        <RescheduleResponseModal
          isOpen={showResponseModal}
          onClose={() => {
            setShowResponseModal(false);
            setSelectedProposal(null);
          }}
          proposalId={selectedProposal._id}
          professionalName={selectedProposal.professional.businessName || `${selectedProposal.professional.firstName} ${selectedProposal.professional.lastName}`}
          originalStartTime={selectedProposal.booking.bookingStartTime}
          originalEndTime={selectedProposal.booking.bookingEndTime}
          proposedTimes={selectedProposal.proposedTimes}
          expiresAt={selectedProposal.expiresAt}
          reason={selectedProposal.reason}
          onResponseSubmitted={handleResponseSubmitted}
        />
      )}
    </>
  );
};

export default RescheduleProposalsList;
