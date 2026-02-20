import apiClient from './apiClient';

const paymentApi = {
    // Create a payment intent for a booking
    createPaymentIntent: (bookingId) => 
        apiClient.post('/payments/create-payment-intent', { bookingId }),
    
    // Confirm payment (for when using Stripe Elements)
    confirmPayment: (paymentIntentId, paymentMethodId) =>
        apiClient.post('/payments/confirm-payment', { 
            paymentIntentId, 
            paymentMethodId 
        }),
    
    // Get payment status
    getPaymentStatus: (bookingId) =>
        apiClient.get(`/payments/status/${bookingId}`),
    
    // Create Stripe Connect account for professionals
    createStripeConnectAccount: () =>
        apiClient.post('/professionals/me/stripe/create-connect-account'),
    
    // Get Stripe Connect account status
    getStripeConnectStatus: () =>
        apiClient.get('/professionals/me/stripe/status'),
};

export default paymentApi;
