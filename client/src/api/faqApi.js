import apiClient from './apiClient';

const faqApi = {
    /**
     * Get all FAQ items
     * @param {Object} params - Query parameters
     * @param {string} params.category - Filter by category ('client' or 'professional')
     * @param {string} params.group - Filter by group name
     * @returns {Promise} API response
     */
    getFAQItems: (params = {}) => {
        const queryParams = {};
        if (params.category) queryParams.category = params.category;
        if (params.group) queryParams.group = params.group;
        
        return apiClient.get('/admin/faq', { params: queryParams });
    }
};

export default faqApi;
