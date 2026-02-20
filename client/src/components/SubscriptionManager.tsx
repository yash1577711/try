import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
    Check, 
    X, 
    Crown, 
    Star, 
    Calendar, 
    CreditCard, 
    AlertCircle,
    Loader2,
    Sparkles
} from 'lucide-react';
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
    promotionalDuration?: number;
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

interface SubscriptionManagerProps {
    onPlanSelect?: (plan: Plan) => void;
    showUpgradeButton?: boolean;
}

export default function SubscriptionManager({ 
    onPlanSelect, 
    showUpgradeButton = true 
}: SubscriptionManagerProps) {
    const { user, isAuthenticated } = useSelector((state: any) => state.auth);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null);
    const [activeTrial, setActiveTrial] = useState<Trial | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadSubscriptionData();
    }, []);

    const loadSubscriptionData = async () => {
        try {
            setLoading(true);
            const [plansResponse, subscriptionResponse] = await Promise.all([
                subscriptionApi.getPlans(),
                subscriptionApi.getCurrentSubscription()
            ]);

            setPlans(plansResponse.data.data.plans);
            setCurrentSubscription(subscriptionResponse.data.data.subscription);
            setActiveTrial(subscriptionResponse.data.data.trial);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load subscription data');
        } finally {
            setLoading(false);
        }
    };

    const handleStartTrial = async (plan: Plan) => {
        try {
            await subscriptionApi.startTrial(plan.name);
            await loadSubscriptionData();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to start trial');
        }
    };

    const handleUpgrade = (plan: Plan) => {
        if (onPlanSelect) {
            onPlanSelect(plan);
        }
    };

    const getStatusBadge = (subscription: Subscription | null, trial: Trial | null) => {
        if (trial && trial.isActive) {
            return (
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    <Calendar className="w-3 h-3 mr-1" />
                    Trial ({trial.daysRemaining} days left)
                </Badge>
            );
        }

        if (subscription) {
            switch (subscription.status) {
                case 'active':
                    return (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                            <Check className="w-3 h-3 mr-1" />
                            Active
                        </Badge>
                    );
                case 'trialing':
                    return (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                            <Calendar className="w-3 h-3 mr-1" />
                            Trial
                        </Badge>
                    );
                case 'past_due':
                    return (
                        <Badge variant="destructive" className="bg-red-100 text-red-800">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Past Due
                        </Badge>
                    );
                case 'cancelled':
                    return (
                        <Badge variant="outline" className="border-gray-300 text-gray-600">
                            <X className="w-3 h-3 mr-1" />
                            Cancelled
                        </Badge>
                    );
                default:
                    return (
                        <Badge variant="outline" className="border-gray-300 text-gray-600">
                            {subscription.status}
                        </Badge>
                    );
            }
        }

        return (
            <Badge variant="outline" className="border-gray-300 text-gray-600">
                Free Plan
            </Badge>
        );
    };

    const formatPrice = (price: number, currency: string, billingCycle: string, planName?: string) => {
        if (price === 0) return 'Free';
        // For promo plan, show "3 months" instead of "quarterly" or "monthly"
        if (planName === 'promo' || billingCycle === 'quarterly') {
            return `$${price} ${currency}/3 months`;
        }
        return `$${price} ${currency}/${billingCycle}`;
    };

    const isCurrentPlan = (plan: Plan) => {
        if (activeTrial && activeTrial.plan._id === plan._id) return true;
        if (currentSubscription && currentSubscription.plan._id === plan._id) return true;
        return false;
    };

    const canStartTrial = (plan: Plan) => {
        if (!isAuthenticated) return false;
        if (plan.trialDays === 0) return false;
        if (activeTrial) return false;
        if (currentSubscription) return false;
        return true;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                    <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                    <p className="text-red-800">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Current Status */}
            {(currentSubscription || activeTrial) && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>Current Plan</span>
                            {getStatusBadge(currentSubscription, activeTrial)}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">
                                    {activeTrial ? activeTrial.plan.displayName : currentSubscription?.plan.displayName}
                                </h3>
                                <p className="text-gray-600">
                                    {activeTrial ? activeTrial.plan.description : currentSubscription?.plan.description}
                                </p>
                                {activeTrial && (
                                    <p className="text-sm text-blue-600 mt-1">
                                        Trial ends in {activeTrial.daysRemaining} days
                                    </p>
                                )}
                                {currentSubscription?.isPromotional && (
                                    <p className="text-sm text-purple-600 mt-1">
                                        Promotional pricing active
                                    </p>
                                )}
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold">
                                    {formatPrice(
                                        activeTrial ? activeTrial.plan.price : currentSubscription?.plan.price || 0,
                                        activeTrial ? activeTrial.plan.currency : currentSubscription?.plan.currency || 'CAD',
                                        activeTrial ? activeTrial.plan.billingCycle : currentSubscription?.plan.billingCycle || 'monthly',
                                        activeTrial ? activeTrial.plan.name : currentSubscription?.plan.name
                                    )}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Available Plans */}
            <div className="grid md:grid-cols-3 gap-6">
                {plans.map((plan) => (
                    <Card 
                        key={plan._id} 
                        className={`relative ${
                            isCurrentPlan(plan) 
                                ? 'ring-2 ring-pink-500 bg-pink-50' 
                                : 'hover:shadow-lg transition-shadow'
                        }`}
                    >
                        {plan.isPromotional && (
                            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                <Badge className="bg-gradient-to-r from-pink-500 to-purple-600 text-white">
                                    <Sparkles className="w-3 h-3 mr-1" />
                                    Limited Time
                                </Badge>
                            </div>
                        )}
                        
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <span>{plan.displayName}</span>
                                {isCurrentPlan(plan) && (
                                    <Badge variant="default" className="bg-pink-100 text-pink-800">
                                        Current
                                    </Badge>
                                )}
                            </CardTitle>
                            <p className="text-gray-600 text-sm">{plan.description}</p>
                        </CardHeader>
                        
                        <CardContent>
                            <div className="text-center mb-6">
                                <div className="text-3xl font-bold text-gray-900">
                                    {formatPrice(plan.price, plan.currency, plan.billingCycle, plan.name)}
                                </div>
                                {plan.isPromotional && (
                                    <div className="text-sm text-purple-600 mt-1">
                                        {plan.promotionalDiscount}% off for {plan.promotionalDuration} months
                                    </div>
                                )}
                                {plan.commissionRate > 0 && (
                                    <div className="text-sm text-gray-500 mt-1">
                                        {plan.commissionRate * 100}% commission per booking
                                    </div>
                                )}
                                {plan.commissionRate === 0 && (
                                    <div className="text-sm text-green-600 mt-1">
                                        Keep 100% of your earnings
                                    </div>
                                )}
                            </div>

                            <div className="space-y-3 mb-6">
                                {plan.features.slice(0, 5).map((feature, index) => (
                                    <div key={index} className="flex items-center">
                                        {feature.included ? (
                                            <Check className="w-4 h-4 text-green-500 mr-2" />
                                        ) : (
                                            <X className="w-4 h-4 text-gray-400 mr-2" />
                                        )}
                                        <span className={`text-sm ${feature.included ? 'text-gray-900' : 'text-gray-400'}`}>
                                            {feature.name}
                                        </span>
                                    </div>
                                ))}
                                {plan.features.length > 5 && (
                                    <div className="text-sm text-gray-500">
                                        +{plan.features.length - 5} more features
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                {canStartTrial(plan) && (
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => handleStartTrial(plan)}
                                    >
                                        <Calendar className="w-4 h-4 mr-2" />
                                        Start {plan.trialDays}-Day Trial
                                    </Button>
                                )}
                                
                                {showUpgradeButton && !isCurrentPlan(plan) && (
                                    <Button
                                        className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                                        onClick={() => handleUpgrade(plan)}
                                    >
                                        <Crown className="w-4 h-4 mr-2" />
                                        {plan.price === 0 ? 'Get Started' : 'Upgrade'}
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
