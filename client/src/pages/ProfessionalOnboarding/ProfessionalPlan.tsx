import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useSelector, useDispatch } from "react-redux";
import { finalizeOnboarding, saveOnboardingStep5 } from "@/app/slices/authSlice";
import onboardingApi from "@/api/onboardingApi";
import subscriptionApi from "@/api/subscriptionApi";
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const ArrowLeft: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></Icon>;
const Check: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'outline' | 'ghost'; children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => <button className={className} {...props}>{children}</button>;
// --- END INLINE UI COMPONENTS ---

interface Props {
  onNext: () => void;
  onBack: () => void;
}

export default function ProfessionalPlan({ onNext, onBack }: Props) {
  const [, navigate] = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state: any) => state.auth);
  const { handleError, handleSuccess } = useApiErrorHandler();
  const { t, language } = useLanguage();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("free");
  const [agreesToTerms, setAgreesToTerms] = useState(false);
  const [plans, setPlans] = useState<any[]>([]);

  const formatPrice = (plan: any) => {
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

  // --- DATA FETCHING & LOGIC (from original code) ---
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load onboarding data
        const response = await onboardingApi.getStatusAndData();
        const data = response.data.data;
        if (data.onboardingStep < 4) { navigate("/professional-availability"); return; }
        if (data.plan) setSelectedPlan(data.plan.toLowerCase());
        
        // Load subscription plans
        const plansResponse = await subscriptionApi.getPlans();
        const allPlans = plansResponse.data.data.plans;
        
        // Order: free, pro, promo
        const orderedPlans = [
          allPlans.find((p: any) => p.name === 'free'),
          allPlans.find((p: any) => p.name === 'pro'),
          allPlans.find((p: any) => p.name === 'promo')
        ].filter(Boolean);
        
        setPlans(orderedPlans);
      } catch (error) { 
        handleError(error, t('onboarding.failedToLoadPlans'));
      }
      finally { setIsLoading(false); }
    };
    loadData();
  }, []); // Empty dependency array - only run once on mount

  const handleSubmit = async () => {
    
    if (!agreesToTerms) {
      handleError(new Error(t('onboarding.pleaseAgreeToTerms')), t('onboarding.validationError'));
      return;
    }
    
    if (!selectedPlan) {
      handleError(new Error(t('onboarding.pleaseSelectPlan')), t('onboarding.validationError'));
      return;
    }
    
    setIsSaving(true);
    try {
      // Save the plan as lowercase to match database
      const planToSave = selectedPlan.toLowerCase();
      
      const result = await dispatch(saveOnboardingStep5({ plan: planToSave })).unwrap();
      
      if (planToSave === "free") {
        // For the FREE plan, we finalize onboarding right away
        await dispatch(finalizeOnboarding()).unwrap();
        handleSuccess(t('onboarding.welcomeFreeAccountReady'), t('onboarding.onboardingComplete'));
        onNext(); // This will navigate to the "Complete" step in the wizard
      } else {
        // For PRO plans, redirect to Stripe Checkout (Netflix-style)
        try {
          const trialResponse = await subscriptionApi.startTrial(planToSave);
          
          if (trialResponse.data.data.url) {
            // Redirect to Stripe Checkout
            window.location.href = trialResponse.data.data.url;
          } else {
            handleError(new Error(t('common.noCheckoutUrl')), t('onboarding.failedToStartCheckout'));
          }
        } catch (trialError) {
          handleError(trialError, t('onboarding.failedToStartTrial'));
        }
      }
    } catch (error) {
      handleError(error, t('onboarding.failedToSavePlan'));
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleContinueLater = () => navigate('/');

  if (isLoading) { return <div className="bg-white rounded-lg shadow-xl p-8"><div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12" style={{ color: '#FF63E9' }} /></div></div>; }

  const freePlan = plans.find((p: any) => p.name === 'free');
  const proPlan = plans.find((p: any) => p.name === 'pro');
  const promoPlan = plans.find((p: any) => p.name === 'promo');

  return (
    <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="text-center mb-12">
        <p className="text-sm mb-2 font-medium" style={{ color: colors.pink }}>
          {t('onboarding.unlockPremiumFeatures') || 'Unlock premium features and grow your business.'}
        </p>
        <h1 className="text-4xl font-bold text-gray-900">
          {t('onboarding.chooseYourPlan')}
        </h1>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 md:gap-6 max-w-6xl mx-auto mb-4 sm:mb-6 md:mb-8">
        {/* FREE PLAN */}
        {freePlan && (
          <div 
            className="bg-white border-2 rounded-lg overflow-visible relative flex flex-col cursor-pointer hover:shadow-lg transition-shadow"
            style={{
              borderColor: selectedPlan === 'free' ? colors.pink : '#E5E7EB'
            }}
            onClick={() => setSelectedPlan('free')}
          >
            {/* Header Banner */}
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
              <h3 className="text-lg font-bold text-white uppercase">{t('onboarding.freePlan') || 'FREE PLAN'}</h3>
            </div>
            
            {/* Price */}
            <div className="px-6 pt-8 pb-4 text-center">
              <div className="text-3xl font-bold text-gray-900">
                {formatPrice(freePlan)}
              </div>
                </div>

            {/* Features */}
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
              borderColor: selectedPlan === 'pro' ? colors.pink : '#E5E7EB'
            }}
            onClick={() => setSelectedPlan('pro')}
          >
            {/* Header Banner */}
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
              <h3 className="text-lg font-bold text-white uppercase">{t('onboarding.proPlan') || 'PRO PLAN'}</h3>
              <p className="text-xs text-white uppercase">{t('onboarding.pro15DaysTrial') || '15 DAYS TRIAL'}</p>
            </div>
            
            {/* Price */}
            <div className="px-6 py-6 text-center">
              <div className="text-3xl font-bold text-gray-900">
                {formatPrice(proPlan)}
              </div>
                    </div>

            {/* Features */}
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
              borderColor: selectedPlan === 'promo' ? colors.pink : '#E5E7EB'
            }}
            onClick={() => setSelectedPlan('promo')}
          >
            {/* Header Banner */}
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
              <h3 className="text-lg font-bold text-white uppercase">{t('onboarding.promoPlan')}</h3>
              <p className="text-xs text-white uppercase">{t('onboarding.promo15DaysTrial')}</p>
            </div>
            
            {/* Price */}
            <div className="px-6 py-6 text-center">
              <div className="text-3xl font-bold text-gray-900">
                {formatPrice(promoPlan)}
              </div>
            </div>

            {/* Description */}
            <div className="px-6 pb-6 flex-1">
              <p className="text-lg font-bold" style={{ color: colors.pink }}>
                {t('onboarding.promoSameFeaturesCheaper')}
              </p>
            </div>
        </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto mb-4 sm:mb-6 md:mb-8">
        <div className="flex items-center gap-2 sm:gap-3 justify-start">
          <input type="checkbox" id="terms" checked={agreesToTerms} onChange={(e) => setAgreesToTerms(e.target.checked)} className="w-6 h-6 sm:w-5 sm:h-5 text-brand-pink border-gray-300 rounded focus:ring-brand-pink flex-shrink-0 cursor-pointer" />
          <label htmlFor="terms" className="text-xs sm:text-sm text-gray-700 cursor-pointer">{t('onboarding.agreeToTerms')} <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-brand-pink underline hover:text-brand-pink-dark">{t('onboarding.termsAndConditions')}</a>.</label>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row justify-start sm:justify-between items-stretch sm:items-center gap-3 sm:gap-4 py-4 sm:py-6 mt-4 sm:mt-6 md:mt-8 lg:mt-10">
        <button
            type="button"
            onClick={onBack}
            className="hidden sm:flex w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg transition-all border disabled:opacity-50 text-sm sm:text-base min-h-[44px]"
            style={{
                backgroundColor: '#F5F5F5',
                borderColor: '#D1D5DB',
                color: '#6B7280',
            }}
        >
            {t('common.back')}
        </button>
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <button 
                type="button"
                onClick={handleContinueLater} 
                className="px-2 py-1 text-sm text-gray-600 hover:text-gray-800 hover:opacity-80 transition-opacity"
                style={{
                    backgroundColor: 'transparent',
                }}
            >
                {t('onboarding.continueLater')}
            </button>
            <button 
                type="button"
                onClick={handleSubmit} 
                disabled={isSaving || !agreesToTerms} 
                className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm sm:text-base min-h-[44px]"
                style={{
                    backgroundColor: isSaving ? '#E855D1' : '#FF63E9',
                    color: '#FFFFFF',
                }}
            >
                {isSaving ? t('onboarding.saving') : t('onboarding.completeSetupButton')}
            </button>
        </div>
      </div>
    </div>
  );
}