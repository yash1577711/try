import apiClient from './apiClient';

const profileVisitApi = {
    /**
     * Record a profile visit
     * @param {string} proId - The professional's ID (userId or professional _id)
     */
    recordVisit: (proId) => apiClient.post(`/profile-visits/${proId}`),

    /**
     * Get list of profile visitors (for professionals with membership)
     */
    getVisitors: () => apiClient.get('/profile-visits/visitors'),
};

export default profileVisitApi;

