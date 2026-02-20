import apiClient from './apiClient';

const appointmentApi = {
    /**
     * Fetches appointments. The backend should filter by the authenticated user.
     * @param {string} startDate - e.g., '2025-01-01'
     * @param {string} endDate - e.g., '2025-01-31'
     */
    getAppointments: ({ startDate, endDate }) => 
        apiClient.get(`/appointments?startDate=${startDate}&endDate=${endDate}`),

    /**
     * Updates an appointment's status.
     * @param {number | string} appointmentId
     * @param {object} data - e.g., { status: 'cancelled', reason: '...' }
     */
    updateAppointmentStatus: (appointmentId, data) => 
        apiClient.patch(`/appointments/${appointmentId}/status`, data),

    /**
     * Sends reschedule options to the client.
     * @param {number | string} appointmentId
     * @param {object} data - e.g., { options: [{ date: '...', time: '...' }] }
     */
    sendRescheduleOptions: (appointmentId, data) => 
        apiClient.post(`/appointments/${appointmentId}/reschedule`, data),
    
    /**
     * Uploads a service photo for an appointment.
     * This needs to handle file uploads (multipart/form-data).
     * @param {number | string} appointmentId
     * @param {FormData} formData - e.g., contains the image file
     */
    addServicePhoto: (appointmentId, formData) => 
        apiClient.post(`/appointments/${appointmentId}/photos`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
};

export default appointmentApi;