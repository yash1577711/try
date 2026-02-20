import apiClient from './apiClient';

const serviceApi = {
    // Fetches the master list of all service definitions for the "Add Service" modal.
    getAllDefinitions: () => apiClient.get('/services/definitions'),

    // Creates a custom service definition for "Other" category
    createCustomServiceDefinition: (data) => apiClient.post('/services/definitions/custom', data),

    // Creates one or more new service instances for the authenticated professional.
    createService: (data) => apiClient.post('/services', data),

    // Updates an existing service's price or duration.
    updateService: (serviceId, data) => apiClient.put(`/services/${serviceId}`, data),

    // Deletes a service instance from the professional's profile.
    deleteService: (serviceId) => apiClient.delete(`/services/${serviceId}`),
    
    // Adds, updates, or removes a promotion for a specific service.
    updatePromotion: (serviceId, data) => apiClient.put(`/services/${serviceId}/promotion`, data),
    
    // Gets all services with promotions/discounts
    getPromotionalServices: () => apiClient.get('/services/promotions'),
};

export default serviceApi;