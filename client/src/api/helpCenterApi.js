import apiClient from './apiClient';

const helpCenterApi = {
    // Get all help center items (public endpoint)
    getHelpCenterItems: (params = {}) => {
        const queryParams = {};
        if (params.category) queryParams.category = params.category;
        return apiClient.get('/admin/help-center', { params: queryParams });
    },
};

export default helpCenterApi;
