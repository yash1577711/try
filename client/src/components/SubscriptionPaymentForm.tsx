import React, { useState, useEffect } from 'react';
import { useStripe, useElements, CardElement, PaymentElement } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
    Check, 
    Loader2, 
    AlertCircle, 
    CreditCard, 
    Shield, 
    Lock,
    Calendar,
    Star,
    Crown,
    Sparkles
} from 'lucide-react';
import subscriptionApi from '@/api/subscriptionApi';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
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
    promotionalDuration?: number;
    features: Array<{
        name: string;
        included: boolean;
        description: string;
    }>;
}

interface SubscriptionPaymentFormProps {
    plan: Plan;
    onSuccess: (subscription: any) => void;
    onCancel: () => void;
    isTrial?: boolean;
    clientSecret?: string | null;
}

const CARD_ELEMENT_OPTIONS = {
    style: {
        base: {
            fontSize: '16px',
            color: '#424770',
            '::placeholder': {
                color: '#aab7c4',
            },
        },
        invalid: {
            color: '#9e2146',
        },
    },
};

export const SubscriptionPaymentForm: React.FC<SubscriptionPaymentFormProps> = ({ 
    plan, 
    onSuccess, 
    onCancel, 
    isTrial = false,
    clientSecret: propClientSecret = null
}) => {
    const stripe = useStripe();
    const elements = useElements();
    const { handleError, handleSuccess } = useApiErrorHandler();
    
    const [isProcessing, setIsProcessing] = useState(false);
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null);
    const [cardError, setCardError] = useState<string | null>(null);
    const [isSetupComplete, setIsSetupComplete] = useState(false);
    const [isLoadingSetup, setIsLoadingSetup] = useState(false);

    useEffect(() => {
        const initializePayment = async () => {
            if (propClientSecret) {
                // Use the clientSecret passed from parent (for trials)
                setClientSecret(propClientSecret);
            } else if (!isTrial && plan.price > 0) {
                // Create setup intent for regular subscriptions
                setIsLoadingSetup(true);
                try {
                    await createSetupIntent();
                } finally {
                    setIsLoadingSetup(false);
                }
            }
        };
        initializePayment();
    }, [plan, isTrial, propClientSecret]);

    const createSetupIntent = async () => {
        try {
            console.log('Creating setup intent...');
            const response = await subscriptionApi.createSetupIntent();
            console.log('Setup intent created:', response.data.data.clientSecret ? 'Success' : 'Failed');
            setClientSecret(response.data.data.clientSecret);
        } catch (error) {
            console.error('Failed to create setup intent:', error);
            handleError(error, 'Failed to initialize payment setup');
        }
    };

    const handlePaymentMethodChange = (event: any) => {
        setCardError(event.error ? event.error.message : null);
        setIsSetupComplete(event.complete);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        if (isTrial) {
            // Handle trial payment method collection (Netflix-style)
            if (!stripe || !elements || !clientSecret) {
                handleError(new Error('Payment system not ready'), 'Payment Error');
                return;
            }

            setIsProcessing(true);
            setCardError(null);

            try {
                // Confirm payment intent to save payment method for trial
                const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                    payment_method: {
                        card: elements.getElement(CardElement)!,
                    },
                });

                if (error) {
                    setCardError(error.message || 'Payment method setup failed');
                    setIsProcessing(false);
                    return;
                }

                if (paymentIntent.status === 'succeeded' || paymentIntent.status === 'requires_action') {
                    handleSuccess('Payment method added successfully! Your trial is now active.');
                    onSuccess(paymentIntent);
                }
            } catch (error) {
                handleError(error, 'Failed to add payment method');
            } finally {
                setIsProcessing(false);
            }
            return;
        }

        if (!stripe || !elements || !clientSecret) {
            console.error('Payment system not ready:', { stripe: !!stripe, elements: !!elements, clientSecret: !!clientSecret });
            handleError(new Error('Payment system not ready. Please wait a moment and try again.'), 'Payment Error');
            setIsProcessing(false);
            return;
        }

        setIsProcessing(true);
        setCardError(null);

        try {
            // First, retrieve the setup intent to check its status
            const retrievedSetupIntent = await stripe.retrieveSetupIntent(clientSecret);
            
            let paymentMethodId: string | null = null;
            
            if (retrievedSetupIntent.setupIntent && retrievedSetupIntent.setupIntent.status === 'succeeded') {
                // SetupIntent already succeeded, use the existing payment method
                console.log('SetupIntent already succeeded, using existing payment method');
                const pm = retrievedSetupIntent.setupIntent.payment_method;
                paymentMethodId = typeof pm === 'string' ? pm : (pm as any)?.id || null;
                console.log('Payment method ID:', paymentMethodId);
            } else {
                // SetupIntent not yet succeeded, confirm it
                console.log('Confirming SetupIntent...');
                const { error, setupIntent } = await stripe.confirmCardSetup(clientSecret, {
                    payment_method: {
                        card: elements.getElement(CardElement)!,
                    },
                });

                if (error) {
                    setCardError(error.message || 'Payment method setup failed');
                    setIsProcessing(false);
                    return;
                }

                if (setupIntent && setupIntent.status === 'succeeded') {
                    const pm = setupIntent.payment_method;
                    paymentMethodId = typeof pm === 'string' ? pm : (pm as any)?.id || null;
                    console.log('Payment method ID after confirmation:', paymentMethodId);
                } else {
                    setCardError('Payment method setup incomplete. Please try again.');
                    setIsProcessing(false);
                    return;
                }
            }

            if (paymentMethodId) {
                setPaymentMethodId(paymentMethodId);
                
                // Create subscription with the payment method
                console.log('Creating subscription with:', { planName: plan.name, paymentMethodId });
                
                if (!plan.name || !paymentMethodId) {
                    console.error('Missing required fields:', { planName: plan.name, paymentMethodId });
                    setCardError('Missing required information. Please try again.');
                    setIsProcessing(false);
                    return;
                }
                
                try {
                    const subscriptionResponse = await subscriptionApi.createSubscription(
                        plan.name, 
                        paymentMethodId
                    );
                    
                    console.log('Subscription created successfully:', subscriptionResponse);
                    handleSuccess('Subscription created successfully!');
                    onSuccess(subscriptionResponse.data.data);
                } catch (apiError: any) {
                    console.error('API Error creating subscription:', apiError);
                    const errorMessage = apiError?.response?.data?.message || apiError?.message || 'Failed to create subscription. Please try again.';
                    setCardError(errorMessage);
                    setIsProcessing(false);
                }
            } else {
                setCardError('Failed to get payment method. Please try again.');
                setIsProcessing(false);
            }
        } catch (error: any) {
            console.error('Subscription creation error:', error);
            if (error.error && error.error.code === 'setup_intent_unexpected_state') {
                // SetupIntent already succeeded, try to use it directly
                try {
                    const retrievedSetupIntent = await stripe.retrieveSetupIntent(clientSecret);
                    if (retrievedSetupIntent.setupIntent && 
                        retrievedSetupIntent.setupIntent.status === 'succeeded' && 
                        retrievedSetupIntent.setupIntent.payment_method) {
                        const pm = retrievedSetupIntent.setupIntent.payment_method;
                        const paymentMethodId = typeof pm === 'string' ? pm : (pm as any)?.id || null;
                        
                        if (!paymentMethodId) {
                            throw new Error('Failed to extract payment method ID');
                        }
                        
                        setPaymentMethodId(paymentMethodId);
                        
                        const subscriptionResponse = await subscriptionApi.createSubscription(
                            plan.name, 
                            paymentMethodId
                        );
                        
                        handleSuccess('Subscription created successfully!');
                        onSuccess(subscriptionResponse.data.data);
                        return;
                    }
                } catch (retryError) {
                    console.error('Retry error:', retryError);
                }
            }
            handleError(error, 'Failed to create subscription');
            setIsProcessing(false);
        } finally {
            setIsProcessing(false);
        }
    };

    const formatPrice = (price: number, currency: string, billingCycle: string, planName?: string) => {
        if (price === 0) return 'Free';
        // For promo plan, show "3 months" instead of "quarterly" or "monthly"
        if (planName === 'promo' || billingCycle === 'quarterly') {
            return `$${price} ${currency.toUpperCase()}/3 months`;
        }
        return `$${price} ${currency.toUpperCase()}/${billingCycle}`;
    };

    const getPlanIcon = (planName: string) => {
        switch (planName) {
            case 'pro':
                return <Crown className="w-6 h-6" style={{ color: colors.pink }} />;
            case 'promo':
                return <Sparkles className="w-6 h-6" style={{ color: colors.pink }} />;
            case 'free':
                return <Star className="w-6 h-6" style={{ color: colors.pink }} />;
            default:
                return <Star className="w-6 h-6" style={{ color: colors.pink }} />;
        }
    };

    const getRecommendedBadge = () => {
        if (plan.name === 'pro') {
            return (
                <Badge className="text-white" style={{ backgroundColor: colors.pink }}>
                    <Star className="w-3 h-3 mr-1" />
                    Most Popular
                </Badge>
            );
        }
        if (plan.isPromotional) {
            return (
                <Badge className="text-white" style={{ backgroundColor: colors.pink }}>
                    <Sparkles className="w-3 h-3 mr-1" />
                    Limited Time
                </Badge>
            );
        }
        return null;
    };

    return (
        <div className="max-w-2xl mx-auto">
            <Card className="border" style={{ borderColor: 'rgba(0, 0, 0, 0.3)', borderWidth: '1px' }}>
                <CardHeader className="text-center" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                    <div className="flex items-center justify-center gap-2 mb-2">
                        {getPlanIcon(plan.name)}
                        <CardTitle className="text-2xl font-bold text-gray-900">
                            {plan.displayName}
                        </CardTitle>
                    </div>
                    {getRecommendedBadge() && (
                        <div className="flex justify-center">
                            {getRecommendedBadge()}
                        </div>
                    )}
                    <p className="text-gray-600">{plan.description}</p>
                </CardHeader>

                <CardContent className="p-6">
                    {/* Pricing */}
                    <div className="text-center mb-6">
                        <div className="text-4xl font-bold text-gray-900 mb-2">
                            {formatPrice(plan.price, plan.currency, plan.billingCycle, plan.name)}
                        </div>
                        {plan.isPromotional && plan.promotionalDuration && (
                            <div className="text-sm mb-2" style={{ color: colors.pink }}>
                                {plan.promotionalDiscount}% off for {plan.promotionalDuration} months
                            </div>
                        )}
                    </div>


                    {/* Payment Form */}
                    {!isTrial && plan.price > 0 && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2">
                                    <CreditCard className="w-4 h-4 inline mr-2" style={{ color: colors.pink }} />
                                    Payment Information
                                </label>
                                <div className="p-4 border rounded-lg" style={{ 
                                    borderColor: 'rgba(0, 0, 0, 0.3)', 
                                    borderWidth: '1px'
                                }}>
                                    <CardElement
                                        options={CARD_ELEMENT_OPTIONS}
                                        onChange={handlePaymentMethodChange}
                                    />
                                </div>
                                {cardError && (
                                    <div className="mt-2 flex items-center text-red-500 text-sm">
                                        <AlertCircle className="w-4 h-4 mr-2" />
                                        {cardError}
                                    </div>
                                )}
                            </div>

                            {/* Security Notice */}
                            <div className="flex items-center text-sm text-gray-600 p-3 rounded-lg border" style={{ 
                                backgroundColor: 'rgba(255, 99, 233, 0.05)',
                                borderColor: 'rgba(0, 0, 0, 0.3)',
                                borderWidth: '1px'
                            }}>
                                <Shield className="w-4 h-4 mr-2" style={{ color: colors.pink }} />
                                <span>Your payment information is secure and encrypted</span>
                            </div>

                            {/* Action Buttons - Inside Form */}
                            <div className="flex flex-col sm:flex-row gap-3 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onCancel}
                                    className="flex-1 border transition-colors"
                                    style={{ 
                                        borderColor: colors.pink,
                                        borderWidth: '1px',
                                        color: colors.pink,
                                        backgroundColor: 'white'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = 'white';
                                    }}
                                >
                                    Cancel
                                </Button>
                                
                                <Button
                                    type="submit"
                                    disabled={isProcessing || isLoadingSetup || (!isSetupComplete || !clientSecret)}
                                    className="flex-1 text-white transition-colors shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                    style={{ 
                                        backgroundColor: colors.pink,
                                        boxShadow: '0 4px 6px rgba(255, 99, 233, 0.3)'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isProcessing && !isLoadingSetup && isSetupComplete && clientSecret) {
                                            e.currentTarget.style.backgroundColor = '#E452E1';
                                            e.currentTarget.style.boxShadow = '0 6px 8px rgba(255, 99, 233, 0.4)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = colors.pink;
                                        e.currentTarget.style.boxShadow = '0 4px 6px rgba(255, 99, 233, 0.3)';
                                    }}
                                >
                                    {isProcessing || isLoadingSetup ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            {isLoadingSetup ? 'Loading...' : 'Processing...'}
                                        </>
                                    ) : (
                                        <>
                                            <Lock className="w-4 h-4 mr-2" />
                                            Subscribe for {formatPrice(plan.price, plan.currency, plan.billingCycle, plan.name)}
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    )}

                    {/* Trial Info */}
                    {isTrial && plan.trialDays > 0 && (
                        <div className="flex items-center text-sm p-3 rounded-lg mb-4 border" style={{ 
                            color: colors.pink,
                            backgroundColor: 'rgba(255, 99, 233, 0.1)',
                            borderColor: 'rgba(0, 0, 0, 0.3)',
                            borderWidth: '1px'
                        }}>
                            <Calendar className="w-4 h-4 mr-2" style={{ color: colors.pink }} />
                            <span>
                                Start with a {plan.trialDays}-day free trial. No payment required.
                            </span>
                        </div>
                    )}

                    {/* Action Buttons - For Trial or when no payment form */}
                    {(isTrial || plan.price === 0) && (
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onCancel}
                                className="flex-1 border transition-colors"
                                style={{ 
                                    borderColor: colors.pink,
                                    borderWidth: '1px',
                                    color: colors.pink,
                                    backgroundColor: 'white'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'white';
                                }}
                            >
                                Cancel
                            </Button>
                            
                            {isTrial && (
                                <Button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={isProcessing || !clientSecret}
                                    className="flex-1 text-white transition-colors shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                    style={{ 
                                        backgroundColor: colors.pink,
                                        boxShadow: '0 4px 6px rgba(255, 99, 233, 0.3)'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isProcessing && clientSecret) {
                                            e.currentTarget.style.backgroundColor = '#E452E1';
                                            e.currentTarget.style.boxShadow = '0 6px 8px rgba(255, 99, 233, 0.4)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = colors.pink;
                                        e.currentTarget.style.boxShadow = '0 4px 6px rgba(255, 99, 233, 0.3)';
                                    }}
                                >
                                    {isProcessing ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Starting Trial...
                                        </>
                                    ) : (
                                        <>
                                            <Lock className="w-4 h-4 mr-2" />
                                            Start {plan.trialDays}-Day Free Trial
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    )}

                    {/* Tax Notice */}
                    {!isTrial && plan.price > 0 && (
                        <div className="text-xs text-gray-500 text-center mb-2">
                            Taxes will be calculated based on your billing address location during checkout.
                        </div>
                    )}

                    {/* Terms */}
                    <div className="text-xs text-gray-500 text-center mt-4">
                        By subscribing, you agree to our Terms of Service and Privacy Policy.
                        {!isTrial && plan.price > 0 && (plan.name === 'promo' ? ' You will be charged immediately and then every 3 months.' : ' You will be charged immediately and then monthly.')}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SubscriptionPaymentForm;
