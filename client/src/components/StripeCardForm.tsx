import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, CreditCard, Lock } from 'lucide-react';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_...');

const cardElementOptions = {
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

const cardNumberOptions = {
  ...cardElementOptions,
  placeholder: 'XXXX-XXXX-XXXX-XXXX',
};

const cardExpiryOptions = {
  ...cardElementOptions,
  placeholder: 'MM / YY',
};

const cardCvcOptions = {
  ...cardElementOptions,
  placeholder: 'CVC',
};

interface StripeCardFormProps {
  onSuccess: (paymentMethodId: string) => void;
  onCancel: () => void;
  isPrimary?: boolean;
  onPrimaryChange?: (isPrimary: boolean) => void;
}

const CardForm: React.FC<StripeCardFormProps> = ({ 
  onSuccess, 
  onCancel, 
  isPrimary = false, 
  onPrimaryChange 
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [billingDetails, setBillingDetails] = useState({
    name: '',
    postalCode: '',
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    setError(null);

    const cardNumberElement = elements.getElement(CardNumberElement);
    const cardExpiryElement = elements.getElement(CardExpiryElement);
    const cardCvcElement = elements.getElement(CardCvcElement);

    if (!cardNumberElement || !cardExpiryElement || !cardCvcElement) {
      setError('Card elements not found');
      setIsLoading(false);
      return;
    }

    try {
      // Create payment method
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardNumberElement,
        billing_details: {
          name: billingDetails.name,
          address: {
            postal_code: billingDetails.postalCode,
          }
        },
      });

      if (error) {
        setError(error.message || 'An error occurred');
        setIsLoading(false);
        return;
      }

      if (paymentMethod) {
        onSuccess(paymentMethod.id);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        {/* Name on Card */}
        <div>
          <Label htmlFor="name">Name on Card</Label>
          <Input
            id="name"
            value={billingDetails.name}
            onChange={(e) => setBillingDetails(prev => ({
              ...prev,
              name: e.target.value
            }))}
            placeholder="John Doe"
            required
            className="w-full"
          />
        </div>

        {/* Postal Code */}
        <div>
          <Label htmlFor="postalCode">Postal Code</Label>
          <Input
            id="postalCode"
            value={billingDetails.postalCode}
            onChange={(e) => setBillingDetails(prev => ({
              ...prev,
              postalCode: e.target.value
            }))}
            placeholder="54000"
            required
            className="w-full"
          />
        </div>

        {/* Card Number */}
        <div>
          <Label htmlFor="cardNumber">Card Number</Label>
          <div className="mt-1 p-3 border border-gray-300 rounded-md shadow-sm focus-within:ring-1 focus-within:ring-pink-500">
            <CardNumberElement options={cardNumberOptions} />
          </div>
        </div>

        {/* Expiry and CVC */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="cardExpiry">MM / YY</Label>
            <div className="mt-1 p-3 border border-gray-300 rounded-md shadow-sm focus-within:ring-1 focus-within:ring-pink-500">
              <CardExpiryElement options={cardExpiryOptions} />
            </div>
          </div>
          <div>
            <Label htmlFor="cardCvc">CVC</Label>
            <div className="mt-1 p-3 border border-gray-300 rounded-md shadow-sm focus-within:ring-1 focus-within:ring-pink-500">
              <CardCvcElement options={cardCvcOptions} />
            </div>
          </div>
        </div>

        {/* Primary Payment Method */}
        {onPrimaryChange && (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isPrimary"
              checked={isPrimary}
              onChange={(e) => onPrimaryChange(e.target.checked)}
              className="h-4 w-4 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
            />
            <label htmlFor="isPrimary" className="text-sm font-medium text-gray-700">
              Set as primary payment method
            </label>
          </div>
        )}

        {error && (
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
            {error}
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-3">
        <Button 
          type="button" 
          onClick={onCancel}
          className="!border-2 !border-[#FF63E9] !text-[#FF63E9] !bg-white hover:!bg-[#FF63E9] hover:!text-white"
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={isLoading || !stripe}
          className="!bg-[#FF63E9] hover:!bg-[#E452E1] !text-white"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin h-4 w-4 mr-2" />
              Processing...
            </>
          ) : (
            'Save Card'
          )}
        </Button>
      </div>
    </form>
  );
};

const StripeCardForm: React.FC<StripeCardFormProps> = (props) => {
  return (
    <Elements stripe={stripePromise}>
      <CardForm {...props} />
    </Elements>
  );
};

export default StripeCardForm;
