import apiClient from './apiClient';

const professionalApi = {
    // ... your other functions
    
    getClientList: () => apiClient.get('/professionals/me/clients'),
    // For the "Connect with Stripe" button
    createStripeConnectLink: () => apiClient.post('/professionals/me/stripe/create-connect-account'),
    getPublicProfileById: (id) => apiClient.get(`/professionals/public/${id}`),

    // For the main data load
    getPaymentDetails: () => apiClient.get('/professionals/me/payments'),
    
    // For the "Withdraw Balance" button
    createPayout: () => apiClient.post('/professionals/me/payouts'),
        getMyCompleteProfile: () => apiClient.get('/professionals/me/profile'),
    getProReviews: () => apiClient.get('/professionals/me/reviews'),
    replyToReview: (reviewId, data) => apiClient.post(`/professionals/reviews/${reviewId}/reply`, data),
    updateAvailability: (data) => apiClient.put('/professionals/me/availability', data),
    addGalleryImage: (formData) => apiClient.post('/professionals/me/gallery', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    getProSettings: () => apiClient.get('/professionals/me/settings'),
    updateProfileSettings: (data) => apiClient.put('/professionals/me/settings/profile', data),
    updateProfile: (data) => apiClient.put('/professionals/me/profile', data),
        updateAccountSettings: (data) => apiClient.put('/professionals/me/settings/account', data),

    updateBusinessSettings: (data) => apiClient.put('/professionals/me/settings/business', data),
    updateProfileImage: (formData) => apiClient.post('/professionals/me/settings/profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    
    // Dashboard APIs
    getDashboard: () => apiClient.get('/professionals/me/dashboard'),
    getDashboardSummary: () => apiClient.get('/dashboard/summary'),
    getTodaysAppointments: () => apiClient.get('/dashboard/todays-appointments'),
    deleteGalleryImage: (imageId) => apiClient.delete(`/professionals/me/gallery/${imageId}`),
        getDirectUploadURL: () => apiClient.get('/professionals/me/gallery/upload-url'),

    getPresignedUrl: (data) => apiClient.post('/professionals/me/gallery/presigned-url', data),
    addPortfolioImage: (data) => apiClient.post('/professionals/me/gallery', data),

    // For deleting an image. It should take the objectKey.
    deletePortfolioImage: (objectKey) => apiClient.delete(`/professionals/me/gallery/${objectKey}`),
        updatePortfolioItem: (itemId, data) => apiClient.put(`/professionals/me/gallery/${itemId}`, data),

    // Stories APIs - Direct R2 upload
    getStories: (userId) => apiClient.get(`/professionals/${userId}/stories`),
    getPresignedUploadUrl: (fileName, fileType) => apiClient.post('/professionals/me/stories/presigned-url', { fileName, fileType }),
    confirmStoryUpload: (mediaUrl, mediaType, duration, thumbnailUrl) => {
        return apiClient.post('/professionals/me/stories/confirm', { mediaUrl, mediaType, duration, thumbnailUrl });
    },
    deleteStory: (storyId) => apiClient.delete(`/professionals/me/stories/${storyId}`),
    viewStory: (storyId) => apiClient.post(`/professionals/stories/${storyId}/view`),
    addStoryReaction: (storyId, emoji) => apiClient.post(`/professionals/stories/${storyId}/reactions`, { emoji }),
    addStoryReply: (storyId, message) => apiClient.post(`/professionals/stories/${storyId}/replies`, { message }),

    // Reschedule Proposal APIs
    createRescheduleProposal: (data) => apiClient.post('/reschedule-proposals', data),
    getMyRescheduleProposals: (params = {}) => apiClient.get('/reschedule-proposals/professional', { params }),
    getRescheduleProposalDetails: (proposalId) => apiClient.get(`/reschedule-proposals/${proposalId}`),
    cancelRescheduleProposal: (proposalId) => apiClient.delete(`/reschedule-proposals/${proposalId}`),

    // Professional Cancellation APIs
    cancelBookingByProfessional: (bookingId, data) => apiClient.put(`/professional-cancellation/${bookingId}/cancel-by-professional`, data),
    checkCancellationEligibility: (bookingId) => apiClient.get(`/professional-cancellation/${bookingId}/can-cancel-by-professional`),
    getCancellableBookings: (params = {}) => apiClient.get('/professional-cancellation/cancellable', { params }),

};

export default professionalApi;