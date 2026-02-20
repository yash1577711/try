import apiClient from './apiClient';

const clientApi = {
    // Fetches the combined list of TressMee clients and manual contacts
    getClientList: () => apiClient.get('/clients'),

    // Manages manual contacts
    addContact: (contactData) => apiClient.post('/clients/contacts', contactData),
    updateContact: (contactId, contactData) => apiClient.put(`/clients/contacts/${contactId}`, contactData),
    deleteContact: (contactId) => apiClient.delete(`/clients/contacts/${contactId}`),

    // Engagement actions
    inviteContact: (contactId, message) => apiClient.post(`/clients/contacts/${contactId}/invite`, { message }),
    sendReminder: (clientId, message) => apiClient.post(`/clients/clients/${clientId}/remind`, { message }),
    sendPromotion: (data) => apiClient.post('/clients/promotions/send', data),
};

export default clientApi;