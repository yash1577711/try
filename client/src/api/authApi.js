import apiClient from './apiClient';

const authApi = {
    // Add this new function
    register: (userData) => apiClient.post('/auth/register', userData),
    
   
    
    // Add this new function for the "Resend" button
    resendCode: (data) => apiClient.post('/auth/resend-code', data),
    verifyPhoneOauth: (data) => apiClient.post('/auth/verify-phone', data),

        // Add this new function for email/password login
    login: (credentials) => apiClient.post('/auth/login', credentials),
    addPhoneAndSendCode: (data) => apiClient.post('/auth/oauth-add-phone', data),
    // --- END OF FIX ---
    
    resendVerificationCode: (data) => apiClient.post('/auth/resend-code', data),
     forgotPassword: (data) => apiClient.post('/auth/forgot-password', data),
    resetPassword: (data) => apiClient.post('/auth/reset-password', data),

      // --- NEW Multi-Step Registration Flow ---
    startRegistration: (data) => apiClient.post('/auth/register/start', data),
    verifyEmail: (data) => apiClient.post('/auth/register/verify-email', data),
    addPhoneAndSendSms: (data) => apiClient.post('/auth/register/add-phone', data),
    verifyPhone: (data) => apiClient.post('/auth/register/verify-phone', data),
    completeRegistration: (data) => apiClient.post('/auth/register/complete', data),
    
    // --- OAuth Phone Step ---
    // Used when a new OAuth user needs to add their phone number.
    addPhoneToOauthUser: (data) => apiClient.post('/auth/oauth-add-phone', data),

    // --- Standard Login & Password Management ---
    login: (credentials) => apiClient.post('/auth/login', credentials),
    loginClient: (credentials) => apiClient.post('/auth/login/client', credentials),
    loginProfessional: (credentials) => apiClient.post('/auth/login/professional', credentials),
    logout: () => apiClient.post('/auth/logout'), // Good practice to have a logout endpoint
    changePassword: (data) => apiClient.post('/auth/change-password', data), // Change password when logged in

};

export default authApi;