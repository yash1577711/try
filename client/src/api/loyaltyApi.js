import apiClient from './apiClient';

const loyaltyApi = {
    // Professional endpoints
    getProfessionalConfig: () => apiClient.get('/loyalty/professional/config'),
    
    updateProfessionalConfig: (data) => apiClient.put('/loyalty/professional/config', data),
    
    getAllClientsPoints: () => apiClient.get('/loyalty/professional/clients'),
    
    getProfessionalRewards: () => apiClient.get('/loyalty/professional/rewards'),
    
    deleteReward: (rewardId) => apiClient.delete(`/loyalty/professional/rewards/${rewardId}`),
    
    // Client endpoints
    getClientRewards: () => apiClient.get('/loyalty/client/rewards'),
    
    getAvailableRewards: (professionalId) => apiClient.get(`/loyalty/client/available/${professionalId}`)
};

export default loyaltyApi;

