import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { 
  CreditCard, 
  Calendar, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import apiClient from '../api/apiClient';
import { useLanguage } from '../contexts/LanguageContext';
import Loader from '../components/Loader';

interface Subscription {
  _id: string;
  plan: {
    _id: string;
    name: string;
    price: number;
    interval: string;
    features: string[];
  };
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEnd?: string;
  stripeSubscriptionId?: string;
  createdAt: string;
}

interface BillingHistory {
  _id: string;
  invoiceNumber?: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'pending' | 'failed';
  description: string;
  createdAt: string;
  invoiceUrl?: string;
  paymentMethod?: {
    type: string;
    last4: string;
  };
}

export default function BillingPage() {
  const { t, language } = useLanguage();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [billingHistory, setBillingHistory] = useState<BillingHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const { user, isAuthenticated } = useSelector((state: any) => state.auth);
  const { addToast } = useToast();

  useEffect(() => {
    if (isAuthenticated && user?._id) {
      loadBillingData();
    }
  }, [isAuthenticated, user]);

  const loadBillingData = async () => {
    try {
      setIsLoading(true);
      const [subscriptionRes, historyRes] = await Promise.all([
        apiClient.get('/subscriptions/current'),
        apiClient.get('/subscriptions/billing-history')
      ]);
      
      const subscriptionData = subscriptionRes.data.data;
      console.log('📋 Subscription data:', subscriptionData);
      console.log('📋 Subscription status:', subscriptionData?.status);
      console.log('📋 Cancel at period end:', subscriptionData?.cancelAtPeriodEnd);
      
      setSubscription(subscriptionData);
      setBillingHistory(historyRes.data.data || []);
    } catch (error) {
      console.error('❌ Error loading billing data:', error);
      addToast({
        type: 'error',
        title: t('billing.error'),
        message: t('billing.failedToLoad')
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number, currency: string = 'CAD') => {
    return new Intl.NumberFormat(language === 'fr' ? 'fr-CA' : 'en-CA', {
      style: 'currency',
      currency: currency
    }).format(amount / 100);
  };

  const formatPaymentMethod = (paymentMethod?: { type: string; last4: string }) => {
    if (!paymentMethod) return 'N/A';
    const brand = paymentMethod.type.charAt(0).toUpperCase() + paymentMethod.type.slice(1);
    return `${brand} •••• ${paymentMethod.last4}`;
  };

  const handleCancelSubscription = async () => {
    if (!subscription) return;
    
    if (!window.confirm(t('billing.confirmCancel') || 'Are you sure you want to cancel your subscription? You will retain access until the end of your billing period.')) {
      return;
    }
    
    try {
      setIsCancelling(true);
      await apiClient.post(`/subscriptions/${subscription._id}/cancel`);
      
      addToast({
        type: 'success',
        title: t('billing.subscriptionCancelled'),
        message: t('billing.subscriptionCancelledDesc')
      });
      
      // Reload billing data
      await loadBillingData();
    } catch (error) {
      addToast({
        type: 'error',
        title: t('billing.error'),
        message: t('billing.failedToCancel')
      });
    } finally {
      setIsCancelling(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">{t('billing.pleaseLogin')}</h3>
          <p className="text-sm sm:text-base text-gray-500 mb-4">{t('billing.loginRequired')}</p>
          <button 
            onClick={() => window.location.href = '/login'}
            className="bg-purple-600 text-white px-4 sm:px-6 py-2 rounded-lg hover:bg-purple-700 text-sm sm:text-base"
          >
            {t('billing.goToLogin')}
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <Loader fullScreen size="lg" text={t('billing.loading')} />;
  }

  const planName = subscription?.plan?.name || 'TressMe Pro - Monthly';
  const planPrice = subscription?.plan?.price || 0;
  const rawPrice = planPrice >= 100 ? planPrice : Math.round(planPrice * 100);
  const formattedPrice = formatCurrency(rawPrice, 'CAD');
  const nextBilling = subscription ? formatDate(subscription.currentPeriodEnd) : '';
  
  // Check if subscription can be cancelled (active or trialing status)
  const canCancel = subscription && (subscription.status === 'active' || subscription.status === 'trialing') && !subscription.cancelAtPeriodEnd;

  return (
    <div className="min-h-screen bg-white py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <p className="text-xs sm:text-sm mb-2" style={{ color: '#FF63E9' }}>
            {t('billing.manageSubscriptionsDesc') || 'Manage your subscriptions and view billing history'}
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">{t('billing.title') || 'Billing & Subscriptions'}</h1>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Left: Current Subscription */}
          <div className="bg-white rounded-lg shadow-sm border" style={{ borderColor: '#FF63E9' }}>
            <div className="px-4 sm:px-6 py-4 sm:py-5 border-b" style={{ borderColor: '#FF63E9' }}>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{t('billing.currentSubscription') || 'Current Subscription'}</h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                {t('billing.currentSubscriptionDesc') || 'Review your active plan and manage your subscription preferences.'}
              </p>
            </div>
            
            <div className="p-4 sm:p-6">
              {subscription ? (
                <div className="space-y-4">
                  {/* Inner Card with Pink Border */}
                  <div className="border-2 rounded-lg p-3 sm:p-4" style={{ borderColor: '#FF63E9', backgroundColor: '#FFF0FC' }}>
                    <div className="flex items-start justify-between mb-2 sm:mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 sm:gap-3 mb-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-bold text-black truncate">{planName}</h3>
                          {subscription.status === 'active' && (
                            <span 
                              className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md text-xs font-medium text-white flex-shrink-0"
                              style={{ backgroundColor: '#FF63E9' }}
                            >
                              {t('billing.active') || 'Active'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 mb-1">
                          {t('billing.nextBilling') || 'Next Billing'}: <span className="font-semibold text-gray-900">{nextBilling}</span>
                        </p>
                        <p className="text-xl sm:text-2xl font-bold text-gray-900">{formattedPrice}</p>
                      </div>
                    </div>
                  </div>

                  {/* Cancel Subscription Button */}
                  {subscription.cancelAtPeriodEnd ? (
                    <div className="text-center py-2">
                      <p className="text-xs sm:text-sm text-gray-600 mb-2">
                        {t('billing.subscriptionWillEnd') || 'Your subscription will end on'} {formatDate(subscription.currentPeriodEnd)}
                      </p>
                    </div>
                  ) : canCancel ? (
                    <button
                      onClick={handleCancelSubscription}
                      disabled={isCancelling}
                      className="w-full py-2.5 sm:py-3 px-4 rounded-lg text-white text-sm sm:text-base font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      style={{ backgroundColor: '#FF63E9' }}
                    >
                      {isCancelling ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {t('billing.cancelling') || 'Cancelling...'}
                        </>
                      ) : (
                        t('billing.cancelSubscription') || 'Cancel Subscription'
                      )}
                    </button>
                  ) : (
                    <div className="text-center py-2">
                      <p className="text-xs sm:text-sm text-gray-500">
                        {subscription.status === 'cancelled' 
                          ? t('billing.subscriptionCancelled') || 'Subscription Cancelled'
                          : t('billing.cannotCancel') || 'Subscription cannot be cancelled at this time'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8">
                  <CreditCard className="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 mx-auto mb-3 sm:mb-4" />
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">{t('billing.noActiveSubscription') || 'No Active Subscription'}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 mb-4">{t('billing.noActiveSubscriptionDesc') || 'You don\'t have an active subscription.'}</p>
                  <button
                    onClick={() => window.location.href = '/subscription-selection'}
                    className="px-4 sm:px-6 py-2 rounded-lg text-white text-sm sm:text-base font-semibold hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: '#FF63E9' }}
                  >
                    {t('billing.viewPlans') || 'View Plans'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Billing History */}
          <div className="bg-white rounded-lg shadow-sm border" style={{ borderColor: '#FF63E9' }}>
            <div className="px-4 sm:px-6 py-4 sm:py-5 border-b" style={{ borderColor: '#FF63E9' }}>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{t('billing.billingHistory') || 'Billing History'}</h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                {t('billing.billingHistoryDesc') || 'Track your past invoices, payments, and billing records.'}
              </p>
            </div>
            
            <div className="p-4 sm:p-6">
              {billingHistory.length > 0 ? (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {billingHistory.map((item) => (
                    <div 
                      key={item._id} 
                      className="bg-gray-50 rounded-lg p-3 sm:p-4 border hover:shadow-sm transition-shadow"
                      style={{ borderColor: '#FF63E9' }}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-gray-900 mb-1 truncate">
                            {item.invoiceNumber || `INV-${item._id.slice(-6).toUpperCase()}`}
                          </p>
                          <p className="text-xs text-gray-600 mb-1">
                            {t('billing.paymentDate') || 'Payment Date'}: {formatDate(item.createdAt)}
                          </p>
                          {item.paymentMethod && (
                            <p className="text-xs text-gray-600">
                              {t('billing.method') || 'Method'}: {formatPaymentMethod(item.paymentMethod)}
                            </p>
                          )}
                        </div>
                        <div className="text-left sm:text-right flex-shrink-0">
                          <p className="text-sm font-semibold mb-1" style={{ color: '#FF63E9' }}>
                            {formatCurrency(item.amount, item.currency)}
                          </p>
                          {item.invoiceUrl && (
                            <a
                              href={item.invoiceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              {t('billing.viewInvoice') || 'View'}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8">
                  <DollarSign className="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 mx-auto mb-3 sm:mb-4" />
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">{t('billing.noBillingHistory') || 'No Billing History'}</h3>
                  <p className="text-xs sm:text-sm text-gray-500">{t('billing.noBillingHistoryDesc') || 'You don\'t have any billing history yet.'}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
