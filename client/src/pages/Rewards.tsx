import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import loyaltyApi from '@/api/loyaltyApi';
import { Award, CheckCircle, XCircle, Clock } from 'lucide-react';
import Loader from '@/components/Loader';
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE UI COMPONENTS ---
const Badge: React.FC<{ children: React.ReactNode, variant?: 'success' | 'warning' | 'error' | 'info', className?: string }> = ({ children, variant = 'info', className }) => {
  const variantClasses = {
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800'
  };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]} ${className}`}>{children}</span>;
};

const Progress: React.FC<{ value: number, className?: string }> = ({ value, className }) => (
  <div className={`relative h-2 w-full overflow-hidden rounded-full bg-gray-200 ${className}`}>
    <div className="h-full bg-[#FF63E9] transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>
);

export default function Rewards() {
  const { t, language } = useLanguage();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['loyaltyRewards'],
    queryFn: async () => {
      const response = await loyaltyApi.getClientRewards();
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const formatDate = (dateString: string) => {
    // Use the current language for date formatting
    const locale = language === 'fr' ? 'fr-CA' : 'en-US';
    return new Date(dateString).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateShort = (dateString: string) => {
    const locale = language === 'fr' ? 'fr-CA' : 'en-US';
    return new Date(dateString).toLocaleDateString(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  if (isLoading) {
    return <Loader fullScreen size="lg" text={t('rewards.loadingRewards')} />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center max-w-md mx-auto w-full">
          <p className="text-red-600 mb-4 text-sm sm:text-base">{t('rewards.errorLoadingRewards')}</p>
          <button
            onClick={() => refetch()}
            className="px-4 sm:px-6 py-2 sm:py-2.5 bg-pink-600 text-white rounded-lg hover:bg-pink-700 text-sm sm:text-base touch-manipulation min-h-[44px]"
          >
            {t('rewards.retry')}
          </button>
        </div>
      </div>
    );
  }

  const pointsByProfessional = data?.pointsByProfessional || [];
  const rewardHistory = data?.rewardHistory || [];

  // Calculate total current points
  const totalCurrentPoints = pointsByProfessional.reduce((sum: number, item: any) => sum + (item.currentPoints || 0), 0);

  // Mock point entries for display (since we don't have individual transaction history)
  // In a real implementation, this would come from the API
  const pointEntries = pointsByProfessional.flatMap((item: any) => {
    // Create mock entries based on current points
    // This is a placeholder - in production, you'd fetch actual point transaction history
    const entries = [];
    if (item.currentPoints > 0) {
      // For demo purposes, split points into entries
      const pointsPerEntry = Math.max(20, Math.floor(item.currentPoints / 3));
      let remainingPoints = item.currentPoints;
      let entryCount = 0;
      
      while (remainingPoints > 0 && entryCount < 5) {
        const points = Math.min(pointsPerEntry, remainingPoints);
        entries.push({
          id: `${item.professional._id}-${entryCount}`,
          points,
          service: 'Service', // This would come from actual booking data
          dateEarned: new Date().toISOString(), // This would come from actual transaction data
          professional: item.professional
        });
        remainingPoints -= points;
        entryCount++;
      }
    }
    return entries;
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8 md:mb-10 lg:mb-12">
          <p className="text-sm sm:text-base md:text-lg text-[#FF63E9] font-normal mb-2 sm:mb-3">{t('rewards.description')}</p>
          <h1 className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl font-bold text-gray-900">{t('rewards.title')}</h1>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
          {/* Left Card: My Current Points */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-3 sm:p-4 md:p-6">
            <div className="text-center mb-4 sm:mb-5 md:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 sm:mb-2">{t('rewards.myCurrentPoints')}</h2>
              <p className="text-xs sm:text-sm text-gray-600">{t('rewards.currentPointsDescription')}</p>
            </div>

            {/* Progress Bar Section - Keep as is */}
            {pointsByProfessional.length > 0 && (
              <div className="mb-4 sm:mb-5 md:mb-6 space-y-3 sm:space-y-4">
                {pointsByProfessional.map((item: any, index: number) => {
                  const progressPercentage = item.threshold ? (item.currentPoints / item.threshold) * 100 : 0;
                  const pointsNeeded = item.pointsNeeded || 0;
                  
                  return (
                    <div key={index} className="bg-gray-50 rounded-lg p-3 sm:p-4">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-0 mb-2 sm:mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xs sm:text-sm font-semibold text-gray-900 mb-1 break-words">
                            {item.professional.businessName || `${item.professional.firstName} ${item.professional.lastName}`}
                          </h3>
                          <p className="text-xl sm:text-2xl font-bold text-gray-900">
                            {item.currentPoints} {t('rewards.points')}
                          </p>
                        </div>
                        {item.rewardValue && (
                          <div className="text-left sm:text-right">
                            <p className="text-xs text-gray-500">{t('rewards.nextReward')}</p>
                            <p className="text-xs sm:text-sm font-bold text-[#FF63E9] break-words">{item.rewardValue}</p>
                          </div>
                        )}
                      </div>
                      
                      {item.threshold && (
                        <>
                          <Progress value={progressPercentage} className="mb-2" />
                          <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0 text-xs">
                            <span className="text-gray-600">{t('rewards.progressToNextReward')}</span>
                            {pointsNeeded > 0 ? (
                              <span className="font-semibold text-gray-800">
                                {pointsNeeded} {pointsNeeded !== 1 ? t('rewards.morePoints') : t('rewards.morePoint')} {t('rewards.needed')}
                              </span>
                            ) : (
                              <span className="font-semibold text-green-600">{t('rewards.rewardUnlocked')}</span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Point Entries */}
            {pointEntries.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {pointEntries.slice(0, 5).map((entry: any) => (
                  <div key={entry.id} className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-base sm:text-lg font-bold text-gray-900 mb-1">{entry.points} {t('rewards.points')}</p>
                        <p className="text-xs sm:text-sm text-gray-600 break-words"><span className="font-bold">Professional:</span> {entry.professional?.businessName || entry.professional?.firstName || entry.service}</p>
                        <p className="text-xs sm:text-sm text-gray-600"><span className="font-bold">Date Earned:</span> {formatDateShort(entry.dateEarned)}</p>
                      </div>
                      <button className="ml-0 sm:ml-4 px-3 py-1.5 bg-[#FF63E9] text-white text-xs font-medium rounded whitespace-nowrap self-start sm:self-auto touch-manipulation min-h-[36px]">
                        {t('rewards.activePoints')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8">
                <Award className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                <p className="text-gray-600 text-xs sm:text-sm">{t('rewards.noPointsYet')}</p>
              </div>
            )}
          </div>

          {/* Right Card: My Reward History */}
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-3 sm:p-4 md:p-6">
            <div className="text-center mb-4 sm:mb-5 md:mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 sm:mb-2">{t('rewards.myRewardHistory')}</h2>
              <p className="text-xs sm:text-sm text-gray-600">{t('rewards.rewardHistoryDescription')}</p>
            </div>

            {rewardHistory.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {rewardHistory.map((reward: any) => (
                  <div key={reward._id} className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-gray-900 mb-1 break-words">{reward.rewardDescription}</p>
                        <p className="text-xs sm:text-sm text-gray-600 break-words"><span className="font-bold">Professional:</span> {reward.professional?.name || 'Professional'}</p>
                        <p className="text-xs sm:text-sm text-gray-600"><span className="font-bold">Date Earned:</span> {formatDateShort(reward.createdAt)}</p>
                        {reward.pointsUsed && (
                          <p className="text-xs sm:text-sm text-gray-600"><span className="font-bold">Points Used:</span> {reward.pointsUsed}</p>
                        )}
                      </div>
                      <button className={`ml-0 sm:ml-4 px-3 py-1.5 text-white text-xs font-medium rounded whitespace-nowrap self-start sm:self-auto touch-manipulation min-h-[36px] ${
                        reward.status === 'used' || reward.status === 'redeemed' 
                          ? 'bg-red-500' 
                          : 'bg-[#FF63E9]'
                      }`}>
                        {reward.status === 'used' || reward.status === 'redeemed' 
                          ? t('rewards.redeemed')
                          : t('rewards.activePoints')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 sm:py-8">
                <Award className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                <p className="text-gray-600 text-xs sm:text-sm">{t('rewards.noRewardsYet')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
