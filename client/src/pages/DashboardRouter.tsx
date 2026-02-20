import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import subscriptionApi from '@/api/subscriptionApi';
import Loader from '@/components/Loader';
import { useLanguage } from '@/contexts/LanguageContext';

export default function DashboardRouter() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const queryClient = useQueryClient();

  // Fetch current subscription data - force fresh fetch
  const { data: subscriptionData, isLoading, error } = useQuery({
    queryKey: ['effectivePlan'],
    queryFn: subscriptionApi.getEffectivePlan,
    retry: 2,
    staleTime: 0, // Always refetch to get latest plan status
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    gcTime: 0, // Don't cache (gcTime replaces cacheTime in newer versions)
  });

  useEffect(() => {
    if (isLoading || isRedirecting) return;

    if (error) {
      // Fallback to free dashboard on error
      console.log('DashboardRouter: Error loading subscription, redirecting to free dashboard');
      setIsRedirecting(true);
      setLocation('/dashboard-free');
      return;
    }

    if (subscriptionData?.data?.data) {
      const { plan, isTrial, isPromotional } = subscriptionData.data.data;
      
      // Debug logging
      console.log('DashboardRouter: Subscription data:', {
        planName: plan?.name,
        isTrial,
        isPromotional,
        plan: plan
      });
      
      // Determine which dashboard to show based on effective plan
      const planName = plan?.name?.toLowerCase();
      const isProPlan = planName === 'pro' || planName === 'promo' || planName === 'premium';
      const shouldShowPro = isProPlan || isTrial || isPromotional;
      
      console.log('DashboardRouter: Should show pro dashboard?', shouldShowPro);
      
      if (shouldShowPro) {
        // Redirect to Pro Dashboard
        console.log('DashboardRouter: Redirecting to pro dashboard');
        setIsRedirecting(true);
        setLocation('/dashboard-pro');
      } else {
        // Redirect to Free Dashboard
        console.log('DashboardRouter: Redirecting to free dashboard');
        setIsRedirecting(true);
        setLocation('/dashboard-free');
      }
    } else {
      // No subscription data, default to free
      console.log('DashboardRouter: No subscription data, redirecting to free dashboard');
      setIsRedirecting(true);
      setLocation('/dashboard-free');
    }
  }, [subscriptionData, isLoading, error, setLocation, isRedirecting]);

  // Show loading while determining plan
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Loader size="lg" text={t('dashboard.loadingProDashboard') || 'Loading your dashboard...'} />
        {error && (
          <p className="text-sm text-red-500 mt-4">
            {t('dashboard.unableToLoadSubscription') || 'Unable to load subscription data. Showing free dashboard.'}
          </p>
        )}
      </div>
    </div>
  );
}