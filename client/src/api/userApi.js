import apiClient from './apiClient';

// This file handles API calls related to user data (not auth)
const userApi = {
    // We expect this to be a protected route on the backend
        getCurrentUser: () => apiClient.get('/users/me'),

    updateMyProfile: (profileData) => apiClient.put('/users/me', profileData),
        deleteCurrentUser: () => apiClient.delete('/users/me'),
            switchActiveRole: (data) => apiClient.put('/users/me/switch-role', data),
    becomeProfessional: () => apiClient.post('/users/me/become-professional'),

};

export default userApi;