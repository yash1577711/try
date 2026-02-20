import apiClient from './apiClient';

const productApi = {
    createProduct: (data) => apiClient.post('/products', data, {
        headers: {
            'Content-Type': 'application/json'
        }
    }),
    getProducts: () => apiClient.get('/products'),
    updateProduct: (productId, data) => apiClient.put(`/products/${productId}`, data, {
        headers: {
            'Content-Type': 'application/json'
        }
    }),
    deleteProduct: (productId) => apiClient.delete(`/products/${productId}`),
};

export default productApi;