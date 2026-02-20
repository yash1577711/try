import apiClient from './apiClient';

const contactApi = {
    submitContactForm: (data) => apiClient.post('/contact', data),
};

export default contactApi;

