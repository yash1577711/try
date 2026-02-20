import apiClient from './apiClient';

const searchApi = {
    
    search: (params) => apiClient.get(`/search?${params.toString()}`),
};

export default searchApi;