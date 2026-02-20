import apiClient from './apiClient';

const onboardingApi = {
    // Fetches the user's current onboarding progress and any saved data
    getStatusAndData: async () => {
        try {
            return await apiClient.get('/onboarding/status');
        } catch (error) {
            throw error;
        }
    },
    
    // Saves the data from Step 1
    saveStep1: async (data) => {
        try {
            return await apiClient.post('/onboarding/step1-details', data);
        } catch (error) {
            throw error;
        }
    },
    
    saveStep2: async (data) => {
        try {
            return await apiClient.post('/onboarding/step2-services', data);
        } catch (error) {
            throw error;
        }
    },
    
    saveStep3: async (data) => {
        try {
            return await apiClient.post('/onboarding/step3-profile', data);
        } catch (error) {
            throw error;
        }
    },
    
    saveStep4: async (data) => {
        try {
            return await apiClient.post('/onboarding/step4-availability', data);
        } catch (error) {
            throw error;
        }
    },
    
    saveStep5: async (data) => {
        try {
            return await apiClient.post('/onboarding/step5-plan', data);
        } catch (error) {
            throw error;
        }
    },
    
    finalizeOnboarding: async () => {
        try {
            return await apiClient.post('/onboarding/finalize');
        } catch (error) {
            throw error;
        }
    },
};

export default onboardingApi;