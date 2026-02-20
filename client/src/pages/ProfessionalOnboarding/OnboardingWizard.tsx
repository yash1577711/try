import React, { useState, useEffect, useCallback, useMemo } from 'react';
import onboardingApi from '@/api/onboardingApi'; // We'll use this to fetch the current step
import ProfessionalDetails from './ProfessionalDetails';
import ProfessionalServices from './ProfessionalServices';
import ProfessionalProfileForm from './ProfessionalProfileForm';
import ProfessionalAvailability from './ProfessionalAvailability';
import ProfessionalPlan from './ProfessionalPlan';
import StripeConnectSetup from './StripeConnectSetup';
import ProfileSaved from './ProfileSaved';
import GetStarted from './GetStarted';
import { useLanguage } from '@/contexts/LanguageContext';

// Memoize step components to prevent unnecessary rerenders
const MemoizedProfessionalDetails = React.memo(ProfessionalDetails);
const MemoizedProfessionalServices = React.memo(ProfessionalServices);
const MemoizedProfessionalProfileForm = React.memo(ProfessionalProfileForm);
const MemoizedProfessionalAvailability = React.memo(ProfessionalAvailability);
const MemoizedProfessionalPlan = React.memo(ProfessionalPlan);
const MemoizedStripeConnectSetup = React.memo(StripeConnectSetup);
const MemoizedProfileSaved = React.memo(ProfileSaved);
const MemoizedGetStarted = React.memo(GetStarted);
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';

// Renamed and new step imports

enum OnboardingStep {
    Details = 'details',
    Services = 'services',
    Profile = 'profile',
    Availability = 'availability',
    PlanSelection = 'plan-selection',
    StripeConnect = 'stripe-connect',
    Complete = 'complete',
}

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const CheckIcon: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></Icon>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const ArrowLeft: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></Icon>;
// --- END INLINE ICONS ---

const stepOrder: OnboardingStep[] = [
    OnboardingStep.Details,
    OnboardingStep.Services,
    OnboardingStep.Profile,
    OnboardingStep.Availability,
    OnboardingStep.PlanSelection,
    OnboardingStep.StripeConnect,
    OnboardingStep.Complete,
];

// Map API step number to OnboardingStep enum
const stepMap: Record<number, OnboardingStep> = {
    0: OnboardingStep.Details,
    1: OnboardingStep.Services,
    2: OnboardingStep.Profile,
    3: OnboardingStep.Availability,
    4: OnboardingStep.PlanSelection,
    5: OnboardingStep.StripeConnect,
    6: OnboardingStep.Complete,
};

const OnboardingWizard: React.FC = () => {
    // Start with a loading state
    const [currentStep, setCurrentStep] = useState<OnboardingStep | 'get-started' | 'loading'>('loading');
    const { handleError } = useApiErrorHandler();
    const { t } = useLanguage();
    
    // Debug: Track rerenders
    useEffect(() => {
    });

    // --- NEW: FETCH CURRENT STEP ON MOUNT ---
   // Inside OnboardingWizard.tsx

useEffect(() => {
    // This function is defined inside the hook...
    const fetchCurrentStep = async () => {
        try {
            // 1. API CALL: It immediately calls your backend to get the user's status.
            // This is the most important part. It gets the latest, authoritative data.
            const response = await onboardingApi.getStatusAndData();
            const { onboardingStep } = response.data.data;
            // 2. LOGIC BRANCH #1: User has never started (onboardingStep is 0 or null).
            // If the backend says the user hasn't started, show the 'get-started' screen.
            if (onboardingStep === 0 || onboardingStep === null || onboardingStep === undefined) {
                setCurrentStep('get-started');
            } 
            // 3. LOGIC BRANCH #2: User has already completed everything.
            // If their step number is 6 or higher (or whatever your final number is),
            // show the "Complete" screen.
            else if (onboardingStep >= 6) { // Adjusted to check against 6, as Payment is step 5
                setCurrentStep(OnboardingStep.Complete);
            } 
            // 4. LOGIC BRANCH #3: User is in the middle of onboarding.
            // This is the key part for your request.
            else {
                // It uses your `stepMap` to convert the number from the API (e.g., 2)
                // into the correct enum value (e.g., OnboardingStep.Profile).
                const apiStep = stepMap[onboardingStep] || OnboardingStep.Details;
                // It sets the current step directly to the one fetched from the API.
                // This is what makes the user "jump" to their correct page on load.
                setCurrentStep(apiStep);
            }
        } catch (error) {
            // 5. ERROR FALLBACK: If the API call fails, it safely defaults to the beginning.
            handleError(error, t('onboarding.failedToLoadStatus'));
            setCurrentStep('get-started');
        }
    };

    // ...and this is where the function is called, exactly once, when the component first mounts.
    fetchCurrentStep();
}, []); // Empty dependency array - only run once on mount

    const startOnboarding = () => {
        setCurrentStep(OnboardingStep.Details);
    };

    const currentStepIndex = stepOrder.indexOf(currentStep as OnboardingStep);

    const nextStep = useCallback(() => {
        const nextIndex = currentStepIndex + 1;
        if (nextIndex < stepOrder.length) {
            setCurrentStep(stepOrder[nextIndex]);
        }
    }, [currentStepIndex]);

    const prevStep = useCallback(() => {
        if (currentStepIndex > 0) {
            setCurrentStep(stepOrder[currentStepIndex - 1]);
        } else {
            // This case might not be reachable if API logic is sound, but good for safety
            setCurrentStep(OnboardingStep.Details); 
        }
    }, [currentStepIndex]);

    const navigateToStep = useCallback((step: OnboardingStep) => {
        const targetIndex = stepOrder.indexOf(step);
        // Allow navigation only to previously completed steps
        if (targetIndex < currentStepIndex) {
            setCurrentStep(step);
        }
    }, [currentStepIndex]);

    const getStepName = (step: OnboardingStep) => {
        switch (step) {
            case OnboardingStep.Details: return t('onboarding.stepYourDetails');
            case OnboardingStep.Services: return t('onboarding.stepServices');
            case OnboardingStep.Profile: return t('onboarding.stepProfile');
            case OnboardingStep.Availability: return t('onboarding.stepAvailability');
            case OnboardingStep.PlanSelection: return t('onboarding.stepChoosePlan');
            case OnboardingStep.StripeConnect: return t('onboarding.stepPaymentSetup');
            case OnboardingStep.Complete: return t('onboarding.stepComplete');
            default: return t('onboarding.stepUnknown');
        }
    }
    
    const renderStep = useMemo(() => {
        switch (currentStep) {
            case 'loading':
                return <div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12" style={{ color: '#FF63E9' }} /></div>;
            case 'get-started':
                return <MemoizedGetStarted onNext={startOnboarding} />;
            case OnboardingStep.Details:
                return <MemoizedProfessionalDetails onNext={nextStep} onBack={() => { /* No back from first step */ }} />;
            case OnboardingStep.Services:
                return <MemoizedProfessionalServices onNext={nextStep} onBack={prevStep} />;
            case OnboardingStep.Profile:
                return <MemoizedProfessionalProfileForm onNext={nextStep} onBack={prevStep} />;
            case OnboardingStep.Availability:
                return <MemoizedProfessionalAvailability onNext={nextStep} onBack={prevStep} />;
            case OnboardingStep.PlanSelection:
                return <MemoizedProfessionalPlan onNext={nextStep} onBack={prevStep} />;
            case OnboardingStep.StripeConnect:
                 return <MemoizedStripeConnectSetup onNext={nextStep} onSkip={nextStep} />;
            case OnboardingStep.Complete:
                 return <MemoizedProfileSaved />;
            default:
                return <div>{t('onboarding.stepUnknown')}</div>;
        }
    }, [currentStep, nextStep, prevStep, startOnboarding]);

    const renderMobileProgressBar = () => {
        // Calculate total steps (excluding Complete step)
        const totalSteps = stepOrder.filter(step => step !== OnboardingStep.Complete).length;
        // Current step number (1-indexed), ensure it's valid
        const validStepIndex = currentStepIndex >= 0 ? currentStepIndex : 0;
        const currentStepNumber = validStepIndex + 1;
        // Calculate progress percentage
        const progressPercentage = Math.min((currentStepNumber / totalSteps) * 100, 100);

        return (
            <div className="mb-6 md:hidden px-2">
                <div className="text-center mb-3">
                    <p className="text-sm font-medium text-gray-800">
                        Step {currentStepNumber} of {totalSteps}
                    </p>
                </div>
                <div className="flex justify-center">
                    <div className="w-64 max-w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                            className="h-full rounded-full transition-all duration-300"
                            style={{ 
                                width: `${progressPercentage}%`,
                                backgroundColor: '#FF63E9'
                            }}
                        />
                    </div>
                </div>
            </div>
        );
    };

    const renderHorizontalStepper = () => (
        <div className="mb-6 sm:mb-8 lg:mb-12 px-2 sm:px-4 hidden md:block overflow-x-auto">
            <div className="flex items-start min-w-max">
                {stepOrder.map((step, index) => {
                    if (step === OnboardingStep.Complete) return null;

                    const isCompleted = currentStepIndex > index;
                    const isCurrent = currentStepIndex === index;
                    const hasConnector = index < stepOrder.length - 2;

                    return (
                        <React.Fragment key={step}>
                            <div className="flex flex-col items-center w-24 lg:w-40 flex-shrink-0">
                                <button
                                    onClick={() => navigateToStep(step)}
                                    disabled={!isCompleted && !isCurrent}
                                    className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full border-2 transition-all duration-300
                                        ${isCurrent ? 'bg-[#FF63E9] border-[#FF63E9]' : isCompleted ? 'bg-[#FF63E9] border-[#FF63E9] cursor-pointer hover:opacity-80' : 'bg-white border-[#FF63E9]'}`}
                                >
                                    {isCompleted && !isCurrent ? (
                                        <CheckIcon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                                    ) : (
                                        <span className={`font-bold text-sm sm:text-base lg:text-lg ${isCurrent || isCompleted ? 'text-white' : 'text-black'}`}>{index + 1}</span>
                                    )}
                                </button>
                                <p className={`mt-2 sm:mt-2 lg:mt-3 text-center text-xs sm:text-xs lg:text-sm font-medium transition-colors duration-300 w-full px-1 ${isCurrent || isCompleted ? 'text-[#FF63E9]' : 'text-gray-700'}`}>{getStepName(step)}</p>
                            </div>
                            {hasConnector && (
                                <div className="flex-auto border-t-2 border-gray-400 mt-4 sm:mt-5 lg:mt-6 min-w-[20px] lg:min-w-[40px]"></div>
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-white pt-2 pb-4 sm:py-8 px-2 sm:px-4 md:px-6 lg:px-8 flex items-center justify-center relative">
            <div className="max-w-6xl mx-auto w-full">
                 {currentStep === 'get-started' || currentStep === OnboardingStep.Complete || currentStep === 'loading' ? (
                    <div className="bg-gray-100 rounded-lg shadow-md p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
                        {renderStep}
                    </div>
                 ) : (
                    <>
                        {/* Back arrow for small screens - only show if not on first step */}
                        {currentStepIndex > 0 && (
                            <button
                                onClick={prevStep}
                                className="md:hidden absolute top-4 left-4 p-2 text-gray-700 hover:text-gray-900 transition-colors z-10"
                                aria-label="Go back"
                            >
                                <ArrowLeft className="w-6 h-6" />
                            </button>
                        )}
                        {renderMobileProgressBar()}
                        {renderHorizontalStepper()}

                        <main className="px-2 sm:px-0">
                           {renderStep}
                        </main>
                    </>
                 )}
            </div>
        </div>
    );
};

export default OnboardingWizard;