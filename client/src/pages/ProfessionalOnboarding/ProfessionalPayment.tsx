import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useSelector, useDispatch } from 'react-redux';
import { finalizeOnboarding } from '@/app/slices/authSlice';
import onboardingApi from '@/api/onboardingApi';
import subscriptionApi from '@/api/subscriptionApi';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import SubscriptionPaymentForm from '@/components/SubscriptionPaymentForm';
import { StripeProvider } from '@/components/StripeProvider';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const ArrowLeft: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></Icon>;
const Lock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></Icon>;
const CreditCard: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => <button className={className} {...props}>{children}</button>;
// --- END INLINE UI COMPONENTS ---

// Plan details will be loaded from the API

interface Props {
  onNext: () => void;
  onBack: () => void;
}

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
    promotionalDuration?: number;
    features: Array<{
        name: string;
        included: boolean;
        description: string;
    }>;
}

const ProfessionalPayment: React.FC<Props> = ({ onNext, onBack }) => {
    const [, navigate] = useLocation();
    const dispatch = useDispatch();
    const { handleError, handleSuccess } = useApiErrorHandler();
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [clientSecret, setClientSecret] = useState<string | null>(null);

    // Fallback plan data in case API fails
    const fallbackPlans: Plan[] = [
        {
            _id: 'free',
            name: 'free',
            displayName: 'Free Plan',
            description: 'Perfect for getting started with basic features',
            price: 0,
            currency: 'CAD',
            billingCycle: 'monthly',
            commissionRate: 0.15,
            trialDays: 0,
            isPromotional: false,
            promotionalDiscount: 0,
            promotionalDuration: 0,
            features: [
                { name: 'Basic Profile', included: true, description: 'Create and manage your basic professional profile' },
                { name: 'Up to 5 Services', included: true, description: 'Add up to 5 different services you offer' },
                { name: 'Basic Analytics', included: true, description: 'View basic booking and earnings analytics' },
                { name: 'Client Management', included: true, description: 'Manage up to 50 clients' },
                { name: 'Mobile App Access', included: true, description: 'Access to mobile app for managing bookings' },
                { name: 'Email Support', included: true, description: 'Email support during business hours' }
            ]
        },
        {
            _id: 'pro',
            name: 'pro',
            displayName: 'Pro Plan',
            description: 'Everything you need to grow your beauty business',
            price: 29.99,
            currency: 'CAD',
            billingCycle: 'monthly',
            commissionRate: 0.10,
            trialDays: 15,
            isPromotional: false,
            promotionalDiscount: 0,
            promotionalDuration: 0,
            features: [
                { name: 'Everything in Free', included: true, description: 'All features from the Free plan' },
                { name: 'Unlimited Services', included: true, description: 'Add unlimited services to your profile' },
                { name: 'Advanced Analytics', included: true, description: 'Detailed analytics, reports, and insights' },
                { name: 'Priority Support', included: true, description: 'Priority customer support via chat and phone' },
                { name: 'Custom Branding', included: true, description: 'Custom branding and profile customization' },
                { name: 'Unlimited Clients', included: true, description: 'Manage unlimited clients' },
                { name: 'Advanced Booking Features', included: true, description: 'Recurring bookings, package deals, and more' },
                { name: 'Marketing Tools', included: true, description: 'Promotional tools and client retention features' }
            ]
        },
        {
            _id: 'promo',
            name: 'promo',
            displayName: 'Pro Promotional',
            description: 'Get Pro features at a special discounted rate',
            price: 19.99,
            currency: 'CAD',
            billingCycle: 'monthly',
            commissionRate: 0.10,
            trialDays: 15,
            isPromotional: true,
            promotionalDiscount: 33,
            promotionalDuration: 3,
            features: [
                { name: 'Everything in Pro', included: true, description: 'All Pro plan features at a discounted rate' },
                { name: 'Limited Time Offer', included: true, description: '33% off for the first 3 months' },
                { name: 'Same Great Features', included: true, description: 'All the power of Pro at a special price' }
            ]
        }
    ];

    useEffect(() => {
        const loadData = async () => {
            
            try {
                // First, try to get onboarding data
                const onboardingResponse = await onboardingApi.getStatusAndData();
                const data = onboardingResponse.data.data;
                
                
                if (data.onboardingStep < 5) {
                    navigate("/professional-plan");
                    return;
                }
                
                if (!data.plan) {
                    navigate("/professional-plan");
                    return;
                }
                
                const planName = data.plan?.toLowerCase();
                
                if (planName === 'free') {
                    navigate("/professional-plan");
                    return;
                }
                
                if (planName === 'payment') {
                    handleError(new Error('Invalid plan data. Please select a plan again.'), 'Invalid plan data');
                    navigate("/professional-plan");
                    return;
                }
                
                // Try to get plans from API, but use fallback if it fails or returns empty
                let plans = fallbackPlans;
                try {
                    const plansResponse = await subscriptionApi.getPlans();
                    const apiPlans = plansResponse.data.data.plans || [];
                    
                    if (apiPlans.length > 0) {
                        plans = apiPlans;
                    } else {
                        plans = fallbackPlans;
                    }
                } catch (apiError: any) {
                    plans = fallbackPlans;
                }
                
                
                // Try multiple matching strategies
                let plan = null;
                
                // Strategy 1: Exact match
                plan = plans.find((p: Plan) => p.name === planName);
                if (plan) {
                } else {
                    // Strategy 2: Case-insensitive match
                    plan = plans.find((p: Plan) => p.name.toLowerCase() === planName);
                    if (plan) {
                    } else {
                        // Strategy 3: Match with original case
                        plan = plans.find((p: Plan) => p.name.toLowerCase() === data.plan?.toLowerCase());
                        if (plan) {
                        }
                    }
                }
                
                if (plan) {
                    setSelectedPlan(plan);
                } else {
                    
                    // Show a more helpful error message
                    const availablePlanNames = plans.map((p: Plan) => p.name).join(', ');
                    handleError(
                        new Error(`Plan "${data.plan}" not found. Available plans: ${availablePlanNames}`), 
                        'Plan not found'
                    );
                    navigate("/professional-plan");
                }
            } catch (error) {
                handleError(error, 'Failed to load plan data');
                navigate("/professional-plan");
            } finally {
                setIsLoading(false);
            }
        };
        
        loadData();
    }, []); // Empty dependency array - only run once on mount

    const handleStartTrial = async () => {
        if (!selectedPlan) return;
        
        try {
            setIsProcessing(true);
            
            const trialResponse = await subscriptionApi.startTrial(selectedPlan.name);
            
            if (trialResponse.data.data.clientSecret) {
                // Trial started, now show payment form to collect payment method
                setClientSecret(trialResponse.data.data.clientSecret);
                setShowPaymentForm(true);
                handleSuccess('Trial started! Please add your payment method to continue.', 'Trial Started');
            } else {
                // No payment method needed (shouldn't happen for paid plans)
                handleSuccess('Trial started successfully!');
                await dispatch(finalizeOnboarding()).unwrap();
                onNext();
            }
        } catch (error) {
            handleError(error, 'Failed to start trial');
        } finally {
            setIsProcessing(false);
        }
    };
    
    const handlePaymentSuccess = async (subscription: any) => {
        try {
            
            handleSuccess('Subscription created successfully!');
            
            // Finalize the onboarding process
            await dispatch(finalizeOnboarding()).unwrap();
            onNext();
        } catch (error) {
            handleError(error, 'Failed to complete onboarding');
        }
    };

    const handlePaymentCancel = () => {
        setShowPaymentForm(false);
    };
    
    if (isLoading) {
        return <div className="bg-white rounded-lg shadow-xl p-8"><div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12" style={{ color: '#FF63E9' }} /></div></div>;
    }

    // Debug information - show this temporarily
    if (!selectedPlan) {
        return (
            <div className="bg-white rounded-lg shadow-xl p-8">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Debug Information</h2>
                    <p className="text-gray-600 mb-4">No plan selected. This might help debug the issue:</p>
                    <div className="bg-gray-100 p-4 rounded-lg text-left">
                        <p><strong>Check the browser console for detailed logs.</strong></p>
                        <p>Look for logs starting with 🔄, 📡, 📊, 🔍, ✅, or ❌</p>
                    </div>
                    <button 
                        onClick={() => navigate("/professional-plan")}
                        className="mt-4 px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
                    >
                        Go Back to Plan Selection
                    </button>
                </div>
            </div>
        );
    }

    // Show payment form if a paid plan is selected
    if (showPaymentForm && selectedPlan) {
        return (
            <StripeProvider>
                <div className="bg-white rounded-lg shadow-xl p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Complete Your Subscription
                        </h1>
                        <p className="text-gray-600">
                            Secure payment powered by Stripe
                        </p>
                    </div>
                    <SubscriptionPaymentForm
                        plan={selectedPlan}
                        onSuccess={handlePaymentSuccess}
                        onCancel={handlePaymentCancel}
                        isTrial={true}
                        clientSecret={clientSecret}
                    />
                </div>
            </StripeProvider>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-xl p-8">
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Secure Payment</h1>
                <p className="text-base text-gray-600 mt-2 max-w-xl mx-auto">Complete your subscription to unlock all PRO features.</p>
            </div>

            <div className="max-w-2xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                {/* Order Summary */}
                <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Summary</h2>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">{selectedPlan.displayName}</span>
                            <span className="font-medium text-gray-800">
                                {selectedPlan.price === 0 ? 'Free' : `$${selectedPlan.price} ${selectedPlan.currency.toUpperCase()}`}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">
                                {selectedPlan.price === 0 ? 'No billing' : `Billed every ${selectedPlan.billingCycle}`}
                            </span>
                        </div>
                        {selectedPlan.isPromotional && selectedPlan.promotionalDuration && (
                            <div className="flex justify-between">
                                <span className="text-purple-600">
                                    {selectedPlan.promotionalDiscount}% off for {selectedPlan.promotionalDuration} months
                                </span>
                            </div>
                        )}
                        <div className="border-t border-gray-200 my-3"></div>
                        <div className="flex justify-between font-bold text-base">
                            <span className="text-gray-900">Total</span>
                            <span className="text-gray-900">
                                {selectedPlan.price === 0 ? 'Free' : `$${selectedPlan.price} ${selectedPlan.currency.toUpperCase()}`}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Plan Features */}
                <div className="w-full">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Plan Features</h2>
                    <div className="space-y-3">
                        {selectedPlan.features.slice(0, 5).map((feature, index) => (
                            <div key={index} className="flex items-center">
                                {feature.included ? (
                                    <div className="w-4 h-4 bg-green-500 rounded-full mr-3 flex-shrink-0"></div>
                                ) : (
                                    <div className="w-4 h-4 bg-gray-300 rounded-full mr-3 flex-shrink-0"></div>
                                )}
                                <span className={`text-sm ${feature.included ? 'text-gray-900' : 'text-gray-400'}`}>
                                    {feature.name}
                                </span>
                            </div>
                        ))}
                        {selectedPlan.features.length > 5 && (
                            <div className="text-sm text-gray-500">
                                +{selectedPlan.features.length - 5} more features
                        </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-lg mx-auto mt-8 text-center space-y-4">
                {selectedPlan.trialDays > 0 && selectedPlan.price > 0 && (
                    <Button 
                        onClick={handleStartTrial} 
                        disabled={isProcessing} 
                        className="w-full py-3 text-lg bg-blue-500 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center"
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5" />
                                Starting Trial...
                            </>
                        ) : (
                            <>
                                <Lock className="mr-2 h-5 w-5" />
                                Start {selectedPlan.trialDays}-Day Free Trial
                            </>
                        )}
                    </Button>
                )}
                
                 <Button 
                    onClick={() => setShowPaymentForm(true)} 
                    disabled={isProcessing} 
                    className="w-full py-3 text-lg bg-brand-button text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center"
                >
                    {isProcessing ? (
                        <>
                            <Loader2 className="mr-2 h-5 w-5" />
                            Processing...
                        </>
                    ) : (
                        <>
                            <Lock className="mr-2 h-5 w-5" />
                            {selectedPlan.price === 0 ? 'Continue Free' : `Subscribe for $${selectedPlan.price} ${selectedPlan.currency.toUpperCase()}`}
                        </>
                    )}
                </Button>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-center py-6 mt-10">
                <Button onClick={onBack} className="w-full sm:w-auto text-gray-600 border-gray-300 hover:bg-gray-50 px-6 py-3 text-base flex items-center border rounded-lg mb-3 sm:mb-0">
                    <ArrowLeft className="w-5 h-5 mr-2" />Back to Plans
                </Button>
            </div>
        </div>
    );
};

export default ProfessionalPayment;