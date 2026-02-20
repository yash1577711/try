import apiClient from './apiClient';

const favoritesApi = {
    /**
     * Get user's favorite services
     */
    getFavorites: () => apiClient.get('/favorites'),

    /**
     * Add service to favorites
     * @param {string} serviceId - The service's ID
     */
    addToFavorites: (serviceId) => apiClient.post(`/favorites/${serviceId}`),

    /**
     * Remove service from favorites
     * @param {string} serviceId - The service's ID
     */
    removeFromFavorites: (serviceId) => apiClient.delete(`/favorites/${serviceId}`),

    /**
     * Toggle favorite status
     * @param {string} serviceId - The service's ID
     */
    toggleFavorite: (serviceId) => apiClient.post(`/favorites/${serviceId}/toggle`),

    /**
     * Check if service is in favorites
     * @param {string} serviceId - The service's ID
     */
    checkFavoriteStatus: (serviceId) => apiClient.get(`/favorites/${serviceId}/status`),
};

export default favoritesApi;
