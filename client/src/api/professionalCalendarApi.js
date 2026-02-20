import apiClient from './apiClient';

const professionalCalendarApi = {
    /**
     * Fetches professional appointments for calendar display
     * @param {string} startDate - e.g., '2025-01-01'
     * @param {string} endDate - e.g., '2025-01-31'
     */
    getProfessionalAppointments: ({ startDate, endDate }) => 
        apiClient.get(`/appointments?startDate=${startDate}&endDate=${endDate}`),

    /**
     * Updates an appointment's status
     * @param {number | string} appointmentId
     * @param {object} data - e.g., { status: 'cancelled', reason: '...' }
     */
    updateAppointmentStatus: (appointmentId, data) => 
        apiClient.patch(`/appointments/${appointmentId}/status`, data),

    /**
     * Sends reschedule options to the client
     * @param {number | string} appointmentId
     * @param {object} data - e.g., { options: [{ bookingStartTime: '...', bookingEndTime: '...' }] }
     */
    sendRescheduleOptions: (appointmentId, data) => 
        apiClient.post(`/appointments/${appointmentId}/reschedule`, data),
    
    /**
     * Uploads a service photo for an appointment
     * @param {number | string} appointmentId
     * @param {FormData} formData - e.g., contains the image file
     */
    addServicePhoto: (appointmentId, formData) => 
        apiClient.post(`/appointments/${appointmentId}/photos`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
};

export default professionalCalendarApi;
