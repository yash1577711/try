import apiClient from './apiClient.js';

const paymentsApi = {
    // Get professional's earnings and transactions
    getEarnings: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.startDate) queryParams.append('startDate', params.startDate);
        if (params.endDate) queryParams.append('endDate', params.endDate);
        
        const queryString = queryParams.toString();
        const url = queryString ? `/payments/earnings?${queryString}` : '/payments/earnings';
        
        return apiClient.get(url);
    },

    // Get Stripe Connect status
    getStripeStatus: () => apiClient.get('/payments/stripe-status'),

    // Get payment analytics
    getAnalytics: (period = '30d') => apiClient.get(`/payments/analytics?period=${period}`),

    // Create Stripe Connect link
    createConnectLink: (returnPath, refreshPath) => apiClient.post('/subscriptions/create-connect-link', {
        returnPath,
        refreshPath
    }),

    // Create payout/withdraw funds
    createPayout: (amount) => apiClient.post('/payments/withdraw', { amount })
};

export default paymentsApi;
