import React, { useState } from 'react';
import { useStripe, useElements, CardElement, PaymentRequestButtonElement } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import paymentApi from '@/api/paymentApi';

interface StripePaymentFormProps {
  bookingId: string;
  amount: number;
  onSuccess: () => void;
  onError: (error: string) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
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

export const StripePaymentForm: React.FC<StripePaymentFormProps> = ({
  bookingId,
  amount,
  onSuccess,
  onError,
  isProcessing,
  setIsProcessing,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [cardError, setCardError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentRequest, setPaymentRequest] = useState<any>(null);
  const [canMakePayment, setCanMakePayment] = useState(false);

  React.useEffect(() => {
    // Create payment intent when component mounts
    const createPaymentIntent = async () => {
      try {
        const response = await paymentApi.createPaymentIntent(bookingId);
        setClientSecret(response.data.clientSecret);
      } catch (error) {
        onError('Failed to initialize payment. Please try again.');
      }
    };

    createPaymentIntent();
  }, [bookingId, onError]);

  // Setup Apple Pay
  React.useEffect(() => {
    if (!stripe || !clientSecret) return;

    const pr = stripe.paymentRequest({
      country: 'CA',
      currency: 'cad',
      total: {
        label: 'TressMee Booking',
        amount: Math.round(amount * 100), // Convert to cents
      },
      requestPayerName: true,
      requestPayerEmail: true,
    });

    // Check if Apple Pay is available
    pr.canMakePayment().then((result) => {
      if (result) {
        setCanMakePayment(true);
        setPaymentRequest(pr);
      }
    });

    pr.on('paymentmethod', async (ev) => {
      setIsProcessing(true);
      
      try {
        const { error } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: ev.paymentMethod.id,
        });

        if (error) {
          ev.complete('fail');
          onError(error.message || 'Payment failed');
          setIsProcessing(false);
        } else {
          ev.complete('success');
          onSuccess();
        }
      } catch (err) {
        ev.complete('fail');
        onError('Payment failed. Please try again.');
        setIsProcessing(false);
      }
    });
  }, [stripe, clientSecret, amount, onSuccess, onError, setIsProcessing]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements || !clientSecret) {
      return;
    }

    setIsProcessing(true);
    setCardError(null);

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setIsProcessing(false);
      onError('Card element not found');
      return;
    }

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (error) {
        setCardError(error.message || 'Payment failed');
        setIsProcessing(false);
      } else if (paymentIntent.status === 'succeeded') {
        onSuccess();
      }
    } catch (err) {
      onError('Payment failed. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Apple Pay Button */}
      {canMakePayment && paymentRequest && (
        <div className="mb-4">
          <PaymentRequestButtonElement
            options={{ paymentRequest }}
            className="w-full"
          />
          <div className="text-center text-sm text-gray-500 mt-2">or</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="card-element" className="text-sm font-medium text-gray-700 block mb-2">
            Card Details
          </Label>
          <div className="p-3 border border-gray-300 rounded-md focus-within:ring-2 focus-within:ring-pink-500 focus-within:border-pink-500">
            <CardElement
              id="card-element"
              options={CARD_ELEMENT_OPTIONS}
              onChange={(event) => {
                setCardError(event.error ? event.error.message : null);
              }}
            />
          </div>
          {cardError && (
            <div className="mt-2 flex items-center text-red-500 text-sm">
              <AlertCircle className="w-4 h-4 mr-2" />
              {cardError}
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={!stripe || isProcessing || !clientSecret}
          className="w-full py-3 bg-pink-500 hover:bg-pink-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing Payment...
            </>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              Pay ${amount.toFixed(2)} CAD
            </>
          )}
        </Button>
      </form>
    </div>
  );
};

export default StripePaymentForm;
