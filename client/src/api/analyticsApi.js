import apiClient from './apiClient';

const analyticsApi = {
    // ... your other functions
    
    getBusinessInsights: () => apiClient.get('/analytics/business-insights'),
};

export default analyticsApi;