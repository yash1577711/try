import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { CheckCircle, Loader2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import subscriptionApi from '@/api/subscriptionApi';
import { useToast } from '@/contexts/ToastContext';
import { fetchUserProfile } from '@/app/slices/authSlice';

const CheckoutSuccess: React.FC = () => {
  const [, navigate] = useLocation();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const [isProcessing, setIsProcessing] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const processCheckoutSuccess = async () => {
      try {
        // Get session_id from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const sessionId = urlParams.get('session_id');

        if (!sessionId) {
          throw new Error('No session ID found in URL');
        }

        // Call the backend to process the successful checkout
        const response = await subscriptionApi.handleCheckoutSuccess(sessionId);
        
        // Invalidate all relevant queries to force refetch
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['effectivePlan'] }),
          queryClient.invalidateQueries({ queryKey: ['professionalProfile'] }),
          queryClient.invalidateQueries({ queryKey: ['currentSubscription'] }),
          queryClient.invalidateQueries({ queryKey: ['subscription'] }),
          // Refetch user profile to update Redux state with new plan
          dispatch(fetchUserProfile()).unwrap()
        ]);
        
        setIsSuccess(true);
        addToast({
          type: 'success',
          title: 'Success',
          message: 'Subscription activated successfully! Welcome to your Pro plan!'
        });
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate('/dashboard-pro');
        }, 2000);

      } catch (error) {
        addToast({
          type: 'error',
          title: 'Error',
          message: 'Failed to activate subscription. Please contact support.'
        });
        
        // Redirect to onboarding plan selection
               setTimeout(() => {
                 navigate('/professional-plan');
               }, 3000);
      } finally {
        setIsProcessing(false);
      }
    };

    processCheckoutSuccess();
  }, [navigate, addToast]);

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: '#FF63E9' }} />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Processing Your Subscription</h2>
            <p className="text-gray-600">Please wait while we activate your Pro plan...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Subscription Activated!</h2>
            <p className="text-gray-600 mb-4">Your Pro plan is now active. Redirecting to your dashboard...</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-brand-pink h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-600">Redirecting you back to plan selection...</p>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccess;
