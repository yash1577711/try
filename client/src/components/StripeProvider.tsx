import React from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { STRIPE_CONFIG, isStripeConfigured } from '@/config/stripe';
import { AlertCircle } from 'lucide-react';

// Initialize Stripe with your publishable key
const stripePromise = loadStripe(STRIPE_CONFIG.publishableKey);

interface StripeProviderProps {
  children: React.ReactNode;
}

export const StripeProvider: React.FC<StripeProviderProps> = ({ children }) => {
  if (!isStripeConfigured()) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
          <div>
            <h3 className="text-sm font-medium text-red-800">Stripe Not Configured</h3>
            <p className="text-sm text-red-600">
              Please set your Stripe publishable key in the environment variables.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      {children}
    </Elements>
  );
};

export default StripeProvider;
