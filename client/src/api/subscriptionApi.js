import apiClient from './apiClient';

const subscriptionApi = {
    // Plans
    getPlans: () => apiClient.get('/subscriptions/plans'),
    getPlanByName: (planName) => apiClient.get(`/subscriptions/plans/${planName}`),
    
    // Current subscription
    getCurrentSubscription: () => apiClient.get('/subscriptions/current'),
    getSubscriptionHistory: () => apiClient.get('/subscriptions/history'),
    getEffectivePlan: () => apiClient.get('/subscriptions/effective-plan'),
    
    // Trial management
    startTrial: (planName) => apiClient.post('/subscriptions/start-trial', { planName }),
    handleCheckoutSuccess: (sessionId) => apiClient.post('/subscriptions/checkout-success', { sessionId }),
    
    // Payment setup
    createSetupIntent: () => apiClient.post('/subscriptions/create-setup-intent'),
    createConnectLink: () => apiClient.post('/subscriptions/create-connect-link'),
    
    // Subscription management
    createSubscription: (planName, paymentMethodId) => 
        apiClient.post('/subscriptions/create', { planName, paymentMethodId }),
    cancelSubscription: (subscriptionId) => 
        apiClient.post('/subscriptions/cancel', { subscriptionId }),
    reactivateSubscription: (subscriptionId) => 
        apiClient.post('/subscriptions/reactivate', { subscriptionId }),
};

export default subscriptionApi;
