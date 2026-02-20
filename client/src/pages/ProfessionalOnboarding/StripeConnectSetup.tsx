import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { Shield, CheckCircle, ExternalLink, Loader2 } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { useDispatch } from 'react-redux';
import { finalizeOnboarding } from '@/app/slices/authSlice';
import { useLanguage } from '@/contexts/LanguageContext';
import paymentsApi from '@/api/paymentsApi';

interface StripeConnectSetupProps {
  onNext: () => void;
  onSkip: () => void;
}

const StripeConnectSetup: React.FC<StripeConnectSetupProps> = ({ onNext, onSkip }) => {
  const [location] = useLocation();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { addToast } = useToast();
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  // Check URL parameters for Stripe Connect return
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const refresh = urlParams.get('refresh');
    
    if (success === 'true') {
      setIsConnected(true);
      // Invalidate profile completion query to refresh dashboard
      queryClient.invalidateQueries({ queryKey: ['proSettingsForDashboardCompletion'] });
      queryClient.invalidateQueries({ queryKey: ['professionalProfile'] });
      addToast({
        type: 'success',
        title: t('common.success'),
        message: t('onboarding.stripeConnectedSuccess')
      });
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (refresh === 'true') {
      addToast({
        type: 'warning',
        title: t('onboarding.sessionExpired'),
        message: t('onboarding.tryConnectingAgain')
      });
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [addToast, queryClient, t]);

  const handleConnectStripe = async () => {
    setIsConnecting(true);
    try {
      addToast({
        type: 'info',
        title: t('onboarding.stripeConnect'),
        message: t('onboarding.redirectingToStripe')
      });
      
      // Call the backend to create Stripe Connect onboarding link
      // Pass the current path so it redirects back to onboarding
      const currentPath = location || '/onboarding';
      const response = await paymentsApi.createConnectLink(currentPath, currentPath);
      
      if (response.data.success && response.data.data?.url) {
        // Redirect to Stripe Connect onboarding
        window.location.href = response.data.data.url;
      } else {
        throw new Error(t('onboarding.failedToConnectStripe'));
      }
      
    } catch (error: any) {
      // More specific error handling
      let errorMessage = t('onboarding.failedToConnectStripe');
      let errorTitle = t('common.error');
      
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
        
        // Handle specific Stripe Connect setup error
        if (errorMessage.includes('Stripe Connect is not enabled')) {
          errorTitle = t('payments.stripeConnectSetupRequired');
          errorMessage = t('payments.stripeConnectSetupRequired');
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      addToast({
        type: 'error',
        title: errorTitle,
        message: errorMessage
      });
      setIsConnecting(false);
    }
  };

  const handleContinue = async () => {
    setIsSaving(true);
    try {
      await dispatch(finalizeOnboarding()).unwrap();
      addToast({
        type: 'success',
        title: t('onboarding.welcomeToTressMee'),
        message: t('onboarding.accountReady')
      });
      onNext();
    } catch (error) {
      addToast({
        type: 'error',
        title: t('common.error'),
        message: t('onboarding.failedToCompleteSetup')
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    addToast({
      type: 'warning',
      title: t('onboarding.setupIncomplete'),
      message: t('onboarding.connectStripeLater')
    });
    onSkip();
  };

  return (
    <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6 sm:mb-8">
        {/* Connection Section */}
        <div className="bg-gray-50 rounded-lg p-4 sm:p-6 max-w-2xl mx-auto">
          <div className="text-center">
            <div className="flex justify-center mb-3 sm:mb-4">
              <div className="p-2 sm:p-3 bg-blue-100 rounded-full">
                <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
              </div>
            </div>
            
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">{t('onboarding.stripeConnect')}</h3>
            <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6">
              {t('onboarding.stripeConnectDesc')}
            </p>

            {!isConnected ? (
              <button
                onClick={handleConnectStripe}
                disabled={isConnecting}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 sm:px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2 text-sm sm:text-base"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                    <span>{t('onboarding.connecting')}</span>
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>{t('onboarding.connectStripeAccountButton')}</span>
                  </>
                )}
              </button>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-center space-x-2 text-green-600">
                  <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="font-semibold text-sm sm:text-base">{t('onboarding.stripeAccountConnected')}</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600">
                  {t('onboarding.accountReadyForPayments')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse sm:flex-row gap-4 justify-between items-center pt-6 border-t border-gray-200">
        <button
          onClick={handleSkip}
          className="w-full sm:w-auto px-6 py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors duration-200"
        >
          {t('onboarding.skipForNow')}
        </button>
        
        <button
          onClick={handleContinue}
          disabled={!isConnected || isSaving}
          className="w-full sm:w-auto hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-8 rounded-lg flex items-center justify-center"
          style={{
            backgroundColor: isSaving ? '#E855D1' : '#FF63E9',
            color: '#FFFFFF',
          }}
        >
          {isSaving ? t('onboarding.saving') : t('onboarding.completeSetupButton')}
        </button>
      </div>

      {/* Security Note */}
      <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-2 sm:space-x-3">
          <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-sm sm:text-base text-blue-900">{t('onboarding.securityPrivacy')}</h4>
            <p className="text-blue-800 text-xs sm:text-sm mt-1">
              {t('onboarding.securityPrivacyDesc')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StripeConnectSetup;
