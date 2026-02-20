import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import subscriptionApi from '@/api/subscriptionApi';

interface ProfessionalPlan {
  plan: 'free' | 'pro' | 'promo';
  isPro: boolean;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

// Cache to store plan data temporarily (shared across all hook instances)
const planCache = {
  data: null as { plan: 'free' | 'pro' | 'promo'; userId: string; timestamp: number } | null,
  duration: 60000, // Cache for 60 seconds
};

/**
 * Hook to fetch and return professional plan status
 * Uses subscription API to get effective plan (same as dashboard)
 * Optimized with caching and reactive to auth state changes
 * @returns {ProfessionalPlan} Object containing plan, isPro flag, loading state, error, and refetch function
 */
export const useProfessionalPlan = (): ProfessionalPlan => {
  const { isAuthenticated, user, token } = useSelector((state: any) => state.auth);
  const [plan, setPlan] = useState<'free' | 'pro' | 'promo'>('free');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPlan = useCallback(async (skipCache = false) => {
    // Skip if not authenticated
    if (!isAuthenticated || !user?._id || !token) {
      setPlan('free');
      setIsLoading(false);
      planCache.data = null; // Clear cache on logout
      return;
    }

    const userId = user._id;

    // Check cache if not skipping and cache is for this user
    if (!skipCache && planCache.data && planCache.data.userId === userId) {
      const now = Date.now();
      if (now - planCache.data.timestamp < planCache.duration) {
        // Use cached data immediately
        setPlan(planCache.data.plan);
        setIsLoading(false);
        setError(null);
        return;
      }
    }

    try {
      setIsLoading(true);
      // Use subscription API to get effective plan (same as dashboard)
      const response = await subscriptionApi.getEffectivePlan();
      const subscriptionData = response.data.data;
      const planObj = subscriptionData?.plan;
      const planName = planObj?.name?.toLowerCase() || 'free';
      const isTrial = subscriptionData?.isTrial || false;
      const isPromotional = subscriptionData?.isPromotional || false;
      
      // Determine effective plan
      let fetchedPlan: 'free' | 'pro' | 'promo' = 'free';
      if (planName === 'pro' || planName === 'promo' || planName === 'premium' || isTrial || isPromotional) {
        // If it's pro, promo, premium, trial, or promotional, determine which one
        if (planName === 'promo' || isPromotional) {
          fetchedPlan = 'promo';
        } else if (planName === 'pro' || planName === 'premium' || isTrial) {
          fetchedPlan = 'pro';
        }
      }
      
      // Update cache with user-specific data
      planCache.data = {
        plan: fetchedPlan,
        userId: userId,
        timestamp: Date.now(),
      };
      
      setPlan(fetchedPlan);
      setError(null);
    } catch (err: any) {
      setError(err);
      // Use cached data if available, otherwise default to free
      if (planCache.data && planCache.data.userId === userId) {
        setPlan(planCache.data.plan);
      } else {
        setPlan('free');
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user?._id, token]);

  useEffect(() => {
    fetchPlan(false);
  }, [fetchPlan]);

  const isPro = plan === 'pro' || plan === 'promo';

  return {
    plan,
    isPro,
    isLoading,
    error,
    refetch: () => fetchPlan(true), // Refetch bypasses cache
  };
};

