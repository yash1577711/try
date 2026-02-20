import apiClient from './apiClient';

interface PaymentIntentResponse {
  data: {
    clientSecret: string;
    amount: number;
    commissionAmount: number;
    professionalAmount: number;
    travelFee: number;
    stripeFee: number;
    taxes: number;
    isDepositOnly: boolean;
    paymentMethod: string;
    message: string;
  };
}

interface PaymentStatusResponse {
  data: {
    status: string;
    amount: number;
    currency: string;
  };
}

interface StripeConnectResponse {
  data: {
    url: string;
    accountId: string;
  };
}

const paymentApi = {
    // Create a payment intent for a booking
    createPaymentIntent: (bookingId: string): Promise<PaymentIntentResponse> => 
        apiClient.post('/payments/create-payment-intent', { bookingId }),
    
    // Confirm payment (for when using Stripe Elements)
    confirmPayment: (paymentIntentId: string, paymentMethodId: string) =>
        apiClient.post('/payments/confirm-payment', { 
            paymentIntentId, 
            paymentMethodId 
        }),
    
    // Get payment status
    getPaymentStatus: (bookingId: string): Promise<PaymentStatusResponse> =>
        apiClient.get(`/payments/status/${bookingId}`),
    
    // Create Stripe Connect account for professionals
    createStripeConnectAccount: (): Promise<StripeConnectResponse> =>
        apiClient.post('/professionals/me/stripe/create-connect-account'),
    
    // Get Stripe Connect account status
    getStripeConnectStatus: () =>
        apiClient.get('/professionals/me/stripe/status'),
};

export default paymentApi;
