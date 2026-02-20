import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle } from 'lucide-react';
import subscriptionApi from '@/api/subscriptionApi';
import SubscriptionPaymentForm from '@/components/SubscriptionPaymentForm';
import { StripeProvider } from '@/components/StripeProvider';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';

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

export default function SubscriptionSelection() {
    const [, navigate] = useLocation();
    const { handleError, handleSuccess } = useApiErrorHandler();
    const { language, t } = useLanguage();
    const [allPlans, setAllPlans] = useState<Plan[]>([]);
    const [currentPlanName, setCurrentPlanName] = useState<string>('free');
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isStartingTrial, setIsStartingTrial] = useState(false);
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [isFirstTimeEligible, setIsFirstTimeEligible] = useState<boolean>(false);

    useEffect(() => {
        const initializeData = async () => {
            try {
                setLoading(true);
                // Load current plan first to know what to select
                const currentPlanResponse = await subscriptionApi.getEffectivePlan();
                const planName = currentPlanResponse.data.data.plan?.name || 'free';
                setCurrentPlanName(planName);
                
                // Then load all plans
                const response = await subscriptionApi.getPlans();
                const plans = response.data.data.plans;
                
                // Order: free, pro, promo
                const orderedPlans = [
                    plans.find((p: Plan) => p.name === 'free'),
                    plans.find((p: Plan) => p.name === 'pro'),
                    plans.find((p: Plan) => p.name === 'promo')
                ].filter(Boolean);
                
                setAllPlans(orderedPlans);
                
                // Set default selection based on current plan
                if (planName === 'free') {
                    // Default to pro plan for free users
                    const proPlan = plans.find((p: Plan) => p.name === 'pro');
                    if (proPlan) {
                        setSelectedPlan(proPlan);
                    }
                } else {
                    // User has a plan, select their current plan
                    const currentPlan = plans.find((p: Plan) => p.name === planName);
                    if (currentPlan) {
                        setSelectedPlan(currentPlan);
                    }
                }
                
                // Check eligibility
                await checkFirstTimeEligibility();
            } catch (err) {
                handleError(err, t('subscriptionSelection.failedToInitialize'));
            } finally {
                setLoading(false);
            }
        };
        initializeData();
    }, []);

    const loadPlans = async () => {
        try {
            const response = await subscriptionApi.getPlans();
            const plans = response.data.data.plans;
            
            // Order: free, pro, promo
            const orderedPlans = [
                plans.find((p: Plan) => p.name === 'free'),
                plans.find((p: Plan) => p.name === 'pro'),
                plans.find((p: Plan) => p.name === 'promo')
            ].filter(Boolean);
            
            setAllPlans(orderedPlans);
        } catch (err: any) {
            handleError(err, t('subscriptionSelection.failedToLoadPlans'));
        }
    };

    const loadCurrentPlan = async () => {
        try {
            const response = await subscriptionApi.getEffectivePlan();
            const planName = response.data.data.plan?.name || 'free';
            setCurrentPlanName(planName);
        } catch (err) {
            // Default to free if error
            setCurrentPlanName('free');
        }
    };

    const checkFirstTimeEligibility = async () => {
        try {
            const resp = await subscriptionApi.getSubscriptionHistory();
            const history = resp?.data?.data?.subscriptions || [];
            setIsFirstTimeEligible(Array.isArray(history) && history.length === 0);
        } catch (err) {
            setIsFirstTimeEligible(false);
        }
    };

    const handlePlanSelect = (plan: Plan) => {
        setSelectedPlan(plan);
    };

    const handleStartTrial = async () => {
        if (!selectedPlan) return;
        
        try {
            setIsStartingTrial(true);
            const response = await subscriptionApi.startTrial(selectedPlan.name);
            
            if (response.data.data.url) {
                window.location.href = response.data.data.url;
            } else {
                handleSuccess(t('subscriptionSelection.trialStartedSuccess'));
                navigate('/dashboard');
            }
        } catch (err: any) {
            handleError(err, t('subscriptionSelection.failedToStartTrial'));
        } finally {
            setIsStartingTrial(false);
        }
    };

    const handleSubscribe = async () => {
        if (!selectedPlan) {
            handleError(new Error(t('subscriptionSelection.pleaseSelectPlan')), t('subscriptionSelection.noPlanSelected'));
            return;
        }
        
        if (selectedPlan.price === 0) {
            navigate('/dashboard');
            return;
        }
        
        // Use the same flow as onboarding - redirect to Stripe Checkout
        try {
            setIsStartingTrial(true);
            const trialResponse = await subscriptionApi.startTrial(selectedPlan.name);
            
            if (trialResponse.data.data.url) {
                // Redirect to Stripe Checkout
                window.location.href = trialResponse.data.data.url;
            } else {
                handleError(new Error(t('common.noCheckoutUrl')), t('subscriptionSelection.failedToStartTrial'));
            }
        } catch (error: any) {
            handleError(error, t('subscriptionSelection.failedToStartTrial'));
        } finally {
            setIsStartingTrial(false);
        }
    };

    const handlePaymentSuccess = (subscription: any) => {
        handleSuccess(t('subscriptionSelection.subscriptionCreatedSuccess'));
        navigate('/dashboard');
    };

    const handlePaymentCancel = () => {
        setShowPaymentForm(false);
    };

    const formatPrice = (plan: Plan) => {
        const monthText = language === 'fr' ? 'MOIS' : 'MONTH';
        const monthsText = language === 'fr' ? 'MOIS' : 'MONTHS';
        if (plan.name === 'free') {
            return `0 CAD/${monthText}`;
        }
        if (plan.name === 'promo') {
            return `${plan.price} CAD/3 ${monthsText}`;
        }
        return `${plan.price} CAD/${monthText}`;
    };

    const getFreePlanFeatures = () => [
        t('becomeAStylist.featureCustomProfile'),
        t('becomeAStylist.featureUnlimitedServices'),
        t('becomeAStylist.featureCalendarManagement'),
        t('becomeAStylist.featureDashboardStats'),
        t('becomeAStylist.featureInAppMessaging'),
        t('becomeAStylist.featurePhotoGallery'),
        t('becomeAStylist.featureOnlinePayments'),
        t('becomeAStylist.featureProfileColor'),
        t('becomeAStylist.featureAppointmentReminders'),
        t('becomeAStylist.featurePromotions'),
        t('becomeAStylist.featureClientList'),
        t('becomeAStylist.featureCommissionBooking'),
        t('becomeAStylist.featureCommissionTravel'),
        t('becomeAStylist.featureAcceptCashPayment')
    ];

    const getProPlanFeatures = () => [
        t('becomeAStylist.featureCustomProfile'),
        t('becomeAStylist.featureUnlimitedServices'),
        t('becomeAStylist.featureCalendarManagement'),
        t('becomeAStylist.featureDashboardStats'),
        t('becomeAStylist.featureInAppMessaging'),
        t('becomeAStylist.featurePhotoGallery'),
        t('becomeAStylist.featureOnlinePayments'),
        t('becomeAStylist.featureAppointmentReminders'),
        t('becomeAStylist.featurePromotions'),
        t('becomeAStylist.featureAdvancedAnalytics'),
        t('becomeAStylist.featureSellProducts'),
        t('becomeAStylist.featureLoyaltyRewards'),
        t('becomeAStylist.featureStories'),
        t('becomeAStylist.featureProfileVisitors'),
        t('becomeAStylist.featureFeaturedProfile'),
        t('becomeAStylist.featureCommissionTravel')
    ];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.pink }} />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white p-8">
                <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('subscriptionSelection.errorLoadingPlans')}</h2>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <Button onClick={loadPlans}>{t('subscriptionSelection.tryAgain')}</Button>
                </div>
            </div>
        );
    }

    if (showPaymentForm && selectedPlan) {
        return (
            <StripeProvider>
                <div className="min-h-screen bg-white py-12">
                    <div className="container mx-auto px-4 max-w-4xl">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                {t('subscriptionSelection.completeSubscription')}
                            </h1>
                            <p className="text-sm font-medium mb-2" style={{ color: colors.pink }}>
                                {t('subscriptionSelection.securePayment')}
                            </p>
                        </div>
                        <SubscriptionPaymentForm
                            plan={selectedPlan}
                            onSuccess={handlePaymentSuccess}
                            onCancel={handlePaymentCancel}
                        />
                    </div>
                </div>
            </StripeProvider>
        );
    }

    const freePlan = allPlans.find(p => p.name === 'free');
    const proPlan = allPlans.find(p => p.name === 'pro');
    const promoPlan = allPlans.find(p => p.name === 'promo');

    return (
        <div className="min-h-screen bg-white">
            <div className="container mx-auto px-4 py-12 max-w-7xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <p className="text-sm mb-2 font-medium" style={{ color: colors.pink }}>
                        {t('subscriptionSelection.unlockPremium')}
                    </p>
                    <h1 className="text-4xl font-bold text-gray-900">
                        {t('subscriptionSelection.chooseYourPlan')}
                    </h1>
                </div>

                {/* Plans Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 md:gap-6 max-w-6xl mx-auto mb-12">
                    {/* FREE PLAN */}
                    {freePlan && (
                        <div 
                            className="bg-white border-2 rounded-lg overflow-visible relative flex flex-col cursor-pointer hover:shadow-lg transition-shadow"
                            style={{
                                borderColor: (selectedPlan?.name === 'free' || (currentPlanName === 'free' && !selectedPlan)) ? colors.pink : '#E5E7EB'
                            }}
                            onClick={() => handlePlanSelect(freePlan)}
                        >
                            {/* Header Banner - Overlapping with rounded corners and shadow */}
                            <div 
                                className="text-center flex flex-col justify-center rounded-full"
                                style={{ 
                                    backgroundColor: colors.pink,
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                                    marginTop: '-1.6rem',
                                    marginLeft: 'auto',
                                    marginRight: 'auto',
                                    position: 'relative',
                                    zIndex: 10,
                                    width: '60%',
                                    minHeight: '50px',
                                    paddingLeft: '1rem',
                                    paddingRight: '1rem'
                                }}
                            >
                                <h3 className="text-lg font-bold text-white uppercase">{t('subscriptionSelection.freePlan')}</h3>
                            </div>
                            
                            {/* Price */}
                            <div className="px-6 pt-8 pb-4 text-center">
                                <div className="text-3xl font-bold text-gray-900">
                                    {formatPrice(freePlan)}
                                </div>
                            </div>

                            {/* Features - flex-1 to push button down */}
                            <div className="px-6 pb-6 flex-1">
                                <ul className="space-y-2">
                                    {getFreePlanFeatures().map((feature, index) => (
                                        <li key={index} className="text-sm text-gray-900 font-normal">
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                                </div>
                            )}
                            
                    {/* PRO PLAN */}
                    {proPlan && (
                        <div 
                            className="bg-white border-2 rounded-lg overflow-visible relative flex flex-col cursor-pointer hover:shadow-lg transition-shadow"
                            style={{
                                borderColor: selectedPlan?.name === 'pro' ? colors.pink : '#E5E7EB'
                            }}
                            onClick={() => handlePlanSelect(proPlan)}
                        >
                            {/* Header Banner - Overlapping with rounded corners and shadow */}
                            <div 
                                className="text-center flex flex-col justify-center rounded-full"
                                style={{ 
                                    backgroundColor: colors.pink,
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                                    marginTop: '-1.6rem',
                                    marginLeft: 'auto',
                                    marginRight: 'auto',
                                    position: 'relative',
                                    zIndex: 10,
                                    width: '60%',
                                    minHeight: '50px',
                                    paddingLeft: '1rem',
                                    paddingRight: '1rem'
                                }}
                            >
                                <h3 className="text-lg font-bold text-white uppercase">{t('subscriptionSelection.proPlan')}</h3>
                                <p className="text-xs text-white uppercase">{t('subscriptionSelection.daysTrial')}</p>
                            </div>
                            
                            {/* Price */}
                            <div className="px-6 py-6 text-center">
                                    <div className="text-3xl font-bold text-gray-900">
                                    {formatPrice(proPlan)}
                                    </div>
                                        </div>

                            {/* Features - flex-1 to push button down */}
                            <div className="px-6 pb-6 flex-1">
                                <ul className="space-y-2">
                                    {getProPlanFeatures().map((feature, index) => (
                                        <li key={index} className="text-sm text-gray-900">
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                                        </div>
                                    )}

                    {/* PROMO PLAN */}
                    {promoPlan && (
                        <div 
                            className="bg-white border-2 rounded-lg overflow-visible relative flex flex-col cursor-pointer hover:shadow-lg transition-shadow"
                            style={{
                                borderColor: selectedPlan?.name === 'promo' ? colors.pink : '#E5E7EB'
                            }}
                            onClick={() => handlePlanSelect(promoPlan)}
                        >
                            {/* Header Banner - Overlapping with rounded corners and shadow */}
                            <div 
                                className="text-center flex flex-col justify-center rounded-full"
                                style={{ 
                                    backgroundColor: colors.pink,
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                                    marginTop: '-1.6rem',
                                    marginLeft: 'auto',
                                    marginRight: 'auto',
                                    position: 'relative',
                                    zIndex: 10,
                                    width: '60%',
                                    minHeight: '50px',
                                    paddingLeft: '1rem',
                                    paddingRight: '1rem'
                                }}
                            >
                                <h3 className="text-lg font-bold text-white uppercase">{t('subscriptionSelection.promoPlan')}</h3>
                                <p className="text-xs text-white uppercase">{t('subscriptionSelection.daysTrial')}</p>
                                        </div>
                            
                            {/* Price */}
                            <div className="px-6 py-6 text-center">
                                <div className="text-3xl font-bold text-gray-900">
                                    {formatPrice(promoPlan)}
                                </div>
                                        </div>

                            {/* Description - flex-1 to push button down */}
                            <div className="px-6 pb-6 flex-1">
                                <p className="text-lg font-bold" style={{ color: colors.pink }}>
                                    {t('subscriptionSelection.promoDescription')}
                                </p>
                                </div>

                                    </div>
                                )}
                </div>

                {/* Bottom Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-6xl mx-auto mt-8">
                    {!selectedPlan && (
                        <p className="text-sm text-gray-500 text-center">
                            {t('subscriptionSelection.selectPlanToContinue')}
                        </p>
                    )}
                    
                    {selectedPlan && (
                        <>
                        {selectedPlan.price > 0 && (
                            <button
                                onClick={handleSubscribe}
                                disabled={isStartingTrial}
                                className="w-full sm:w-auto px-8 py-3 rounded-lg font-semibold text-sm text-white transition-colors shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                style={{ 
                                    backgroundColor: colors.pink,
                                    boxShadow: '0 4px 6px rgba(255, 99, 233, 0.3)'
                                }}
                                onMouseEnter={(e) => {
                                    if (!isStartingTrial) {
                                        e.currentTarget.style.backgroundColor = '#E452E1';
                                        e.currentTarget.style.boxShadow = '0 6px 8px rgba(255, 99, 233, 0.4)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = colors.pink;
                                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(255, 99, 233, 0.3)';
                                }}
                            >
                                {isStartingTrial ? (
                                    <span className="flex items-center justify-center">
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" style={{ color: 'white' }} />
                                        {t('subscriptionSelection.starting')}
                                    </span>
                                ) : (
                                    t('subscriptionSelection.startTrial')
                                )}
                            </button>
                        )}

                        {selectedPlan.price === 0 && (
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="w-full sm:w-auto px-8 py-3 rounded-lg font-semibold text-sm text-white transition-colors shadow-md hover:shadow-lg"
                                style={{ 
                                    backgroundColor: colors.pink,
                                    boxShadow: '0 4px 6px rgba(255, 99, 233, 0.3)'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#E452E1';
                                    e.currentTarget.style.boxShadow = '0 6px 8px rgba(255, 99, 233, 0.4)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = colors.pink;
                                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(255, 99, 233, 0.3)';
                                }}
                            >
                                {t('subscriptionSelection.continueWithFree')}
                            </button>
                        )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
