import apiClient from './apiClient';

interface AddPaymentMethodData {
    paymentMethodId: string;
    isPrimary?: boolean;
}

interface UpdatePaymentMethodData {
    billingDetails?: {
        name?: string;
        email?: string;
        phone?: string;
        address?: {
            line1?: string;
            line2?: string;
            city?: string;
            state?: string;
            postalCode?: string;
            country?: string;
        };
    };
}

const paymentMethodApi = {
    // Get all payment methods for the current user
    getPaymentMethods: () => apiClient.get('/payment-methods'),
    
    // Add a new payment method
    addPaymentMethod: (data: AddPaymentMethodData) => apiClient.post('/payment-methods', data),
    
    // Get a specific payment method by ID
    getPaymentMethodById: (id: string) => apiClient.get(`/payment-methods/${id}`),
    
    // Update payment method billing details
    updatePaymentMethod: (id: string, data: UpdatePaymentMethodData) => apiClient.put(`/payment-methods/${id}`, data),
    
    // Set a payment method as primary
    setPrimaryPaymentMethod: (id: string) => apiClient.put(`/payment-methods/${id}/set-primary`),
    
    // Delete a payment method
    deletePaymentMethod: (id: string) => apiClient.delete(`/payment-methods/${id}`)
};

export default paymentMethodApi;
