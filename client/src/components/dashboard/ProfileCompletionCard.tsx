// src/components/dashboard/ProfileCompletionCard.tsx

import React from 'react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import professionalApi from '@/api/professionalApi';
import { getCompletionStats, checkProfileCompletion } from '@/utils/profileCompletion.tsx';
import { Loader2 } from 'lucide-react';
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

export const ProfileCompletionCard: React.FC = () => {
    const { t } = useLanguage();
    const { data: settingsData, isLoading } = useQuery({
        queryKey: ['proSettingsForDashboardCompletion'],
        queryFn: professionalApi.getProSettings,
    });

    if (isLoading) {
        return (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center min-h-[300px]">
                <Loader2 className="w-6 h-6 animate-spin text-pink-500" />
            </div>
        );
    }
    
    const proSettings = settingsData?.data?.data;
    const completionStats = getCompletionStats(proSettings);
    const completionItems = checkProfileCompletion(proSettings);
    const isProfileComplete = completionStats.percentage === 100;

    if (isProfileComplete) {
        return null;
    }

    return (
        <div>
            {/* Title and Motivation Section */}
            <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-900">{t('dashboard.completeYourProfileToGetMoreBookings') || 'Complete your profile to get more bookings'}</h3>
                <p className="text-sm text-gray-600 mt-1">{t('dashboard.professionalsWithCompleteProfile') || 'Professionals with 100% complete profile are'} <span className="font-semibold text-pink-600">{t('dashboard.threeTimesMoreLikely') || '3x more likely'}</span> {t('dashboard.toBeBooked') || 'to be booked.'}</p>
            </div>
            
            {/* Thin gray horizontal line separator */}
            <div className="border-t border-gray-200 my-4"></div>
            
            {/* Progress Indicator Section */}
            <div className="mb-6">
                <p className="text-sm font-semibold text-gray-900 mb-3">
                    {t('dashboard.stepsCompleted')?.replace('{completed}', completionStats.completed.toString())?.replace('{total}', completionStats.total.toString()) || `${completionStats.completed} of ${completionStats.total} steps completed`}
                </p>
                {/* Progress bar with circular thumb indicator */}
                <div className="relative w-full h-2.5">
                    {/* Background track */}
                    <div className="w-full rounded-full h-2.5 absolute" style={{ backgroundColor: `rgba(255, 99, 233, 0.2)` }}></div>
                    {/* Filled portion */}
                    <div 
                        className="h-2.5 rounded-full transition-all duration-500 absolute"
                        style={{ 
                            width: `${completionStats.percentage}%`,
                            backgroundColor: `rgba(255, 99, 233, 0.2)`
                        }}
                    ></div>
                    {/* Circular pink thumb indicator at the completion point */}
                    <div 
                        className="absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm z-10"
                        style={{ 
                            left: `${completionStats.percentage}%`,
                            backgroundColor: colors.pink
                        }}
                    ></div>
                </div>
            </div>

            {/* Steps List */}
            <div className="relative pl-4 pb-4" style={{ 
                borderLeft: '2px solid #FCE7F3',
                borderBottom: '2px solid #FCE7F3',
                borderBottomLeftRadius: '0.5rem'
            }}>
                <div className="space-y-3">
                    {completionItems.map((item) => (
                        <Link
                            key={item.id}
                            to={item.link || '#'}
                            className="block cursor-pointer"
                        >
                            <p className={`text-sm font-medium transition-colors hover:opacity-80 ${
                                item.completed 
                                    ? 'line-through' 
                                    : ''
                            }`} style={{
                                color: item.completed ? colors.pink : '#374151'
                            }}>
                                {item.labelKey ? t(item.labelKey) : item.label}
                            </p>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};
