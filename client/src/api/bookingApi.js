import apiClient from './apiClient';

// @ts-ignore
const bookingApi = {
    // Fetches all data needed to render the booking page
    getBookingData: (professionalId) => apiClient.get(`/bookings/data/${professionalId}`),
    getCheckoutDetails: (bookingId) => apiClient.get(`/bookings/checkout/${bookingId}`),
    getBookingById: (bookingId) => apiClient.get(`/bookings/${bookingId}`),
    getMyBookings: () => apiClient.get('/bookings/my-bookings'),

    // Check for booking conflicts
    checkConflicts: (conflictData) => apiClient.post('/bookings/check-conflicts', conflictData),

    // Creates the new booking
    createBooking: (bookingData) => apiClient.post('/bookings', bookingData),

    // Reschedule booking
    rescheduleBooking: (bookingId, rescheduleData) => apiClient.post(`/bookings/${bookingId}/reschedule`, rescheduleData),

    // Get professional availability
    getProfessionalAvailability: (professionalId, date) => apiClient.get(`/professionals/${professionalId}/availability?date=${date}`),

    // Client Reschedule Proposal APIs
    getMyRescheduleProposals: (params = {}) => apiClient.get('/reschedule-proposals/client', { params }),
    respondToRescheduleProposal: (proposalId, data) => apiClient.put(`/reschedule-proposals/${proposalId}/respond`, data),
    getRescheduleProposalDetails: (proposalId) => apiClient.get(`/reschedule-proposals/${proposalId}`),
};

export default bookingApi;