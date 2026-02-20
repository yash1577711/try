import apiClient from './apiClient';

const reviewApi = {
    // Fetches reviews AND the new compliment stats for the logged-in professional
    getProReviews: () => apiClient.get('/professionals/me/reviews'),
    
    // Reply to a specific review (new booking-based system)
    replyToReview: (bookingId, data) => apiClient.post(`/bookings/${bookingId}/reply-to-review`, data),
};

export default reviewApi;