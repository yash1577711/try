import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import subscriptionApi from '@/api/subscriptionApi';

interface Plan {
    _id: string;
    name: string;
    displayName: string;
    description: string;
    price: number;
    currency: string;
    billingCycle: string;
    commissionRate: number;
    trialDays: number;
    isPromotional: boolean;
    promotionalDiscount: number;
    features: Array<{
        name: string;
        included: boolean;
        description: string;
    }>;
}

interface Subscription {
    _id: string;
    status: string;
    currentPeriodStart: string;
    currentPeriodEnd: string;
    isTrialActive: boolean;
    trialEnd?: string;
    isPromotional: boolean;
    promotionalEndDate?: string;
    plan: Plan;
}

interface Trial {
    _id: string;
    plan: Plan;
    startDate: string;
    endDate: string;
    isActive: boolean;
    daysRemaining: number;
}

interface SubscriptionData {
    subscription: Subscription | null;
    trial: Trial | null;
    hasActiveSubscription: boolean;
    hasActiveTrial: boolean;
    effectivePlan: Plan | null;
    isTrial: boolean;
    isPromotional: boolean;
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export const useSubscription = (): SubscriptionData => {
    const { isAuthenticated } = useSelector((state: any) => state.auth);
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [trial, setTrial] = useState<Trial | null>(null);
    const [effectivePlan, setEffectivePlan] = useState<Plan | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadSubscriptionData = async () => {
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            
            const response = await subscriptionApi.getCurrentSubscription();
            const data = response.data.data;
            
            setSubscription(data.subscription);
            setTrial(data.trial);
            
            // Determine effective plan
            if (data.trial && data.trial.isActive) {
                setEffectivePlan(data.trial.plan);
            } else if (data.subscription && data.subscription.status === 'active') {
                setEffectivePlan(data.subscription.plan);
            } else {
                // Default to free plan
                const plansResponse = await subscriptionApi.getPlans();
                const freePlan = plansResponse.data.data.plans.find((plan: Plan) => plan.name === 'free');
                setEffectivePlan(freePlan || null);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load subscription data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSubscriptionData();
    }, [isAuthenticated]);

    const hasActiveSubscription = !!subscription && ['active', 'trialing'].includes(subscription.status);
    const hasActiveTrial = !!trial && trial.isActive;
    const isTrial = hasActiveTrial;
    const isPromotional = subscription?.isPromotional && subscription?.promotionalEndDate && 
        new Date(subscription.promotionalEndDate) > new Date();

    return {
        subscription,
        trial,
        hasActiveSubscription,
        hasActiveTrial,
        effectivePlan,
        isTrial,
        isPromotional,
        loading,
        error,
        refetch: loadSubscriptionData
    };
};

// Helper hook for checking specific features
export const useFeatureAccess = (featureName: string) => {
    const { effectivePlan, isTrial, isPromotional } = useSubscription();
    
    if (!effectivePlan) return false;
    
    // If user has trial or promotional access, they get pro features
    if (isTrial || isPromotional) {
        return effectivePlan.name !== 'free';
    }
    
    // Check if feature is included in the plan
    const feature = effectivePlan.features.find(f => f.name === featureName);
    return feature?.included || false;
};

// Helper hook for getting commission rate
export const useCommissionRate = () => {
    const { effectivePlan, isTrial, isPromotional } = useSubscription();
    
    if (!effectivePlan) return 0.15; // Default to 15% for free plan
    
    // If user has trial or promotional access, they get pro features (0% commission)
    if (isTrial || isPromotional) {
        return 0;
    }
    
    return effectivePlan.commissionRate || 0.15;
};
