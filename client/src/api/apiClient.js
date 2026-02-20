import axios from 'axios';
import config from '../config/environment';

// Get backend URL, checking for runtime override first
const getBackendUrl = () => {
  // Allow manual override from browser console: window.__BACKEND_URL__ = '...'
  if (typeof window !== 'undefined' && window.__BACKEND_URL__) {
    return window.__BACKEND_URL__;
  }
  return config.backendUrl;
};

const apiClient = axios.create({
baseURL: `${getBackendUrl()}/api/v1`,
timeout: 30000, // 30 second timeout (increased to match other requests)
});

// REMOVE the interceptor logic from here.
// INSTEAD, export a setup function that accepts the store.

export const setupInterceptors = (store) => {
    apiClient.interceptors.request.use(
        (config) => {
            // Get token from Redux state using the passed-in store
            const token = store.getState().auth.token; 
            
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
            
            // Prevent request cancellation for like requests
            if (config.url && config.url.includes('/inspiration') && config.url.includes('/like')) {
                // Explicitly remove cancellation signal for like requests
                delete config.signal;
                // Also ensure timeout is set
                if (!config.timeout) {
                    config.timeout = 30000;
                }
            }
            
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    // Response interceptor for handling token expiration and better error formatting
    apiClient.interceptors.response.use(
        (response) => {
            return response;
        },
        async (error) => {
            const originalRequest = error.config;
            
            // List of public endpoints that don't require authentication
            const publicEndpointPatterns = [
                /\/professionals\/public\//,
                /\/professionals\/search/,
                /\/professionals\/[0-9a-fA-F]{24}\/stories/, // MongoDB ObjectId pattern for stories
                /\/professionals\/[0-9a-fA-F]{24}$/, // Professional profile by ID
                /\/professionals\/[0-9a-fA-F]{24}\/availability/, // Professional availability
                /\/bookings\/availability\/[0-9a-fA-F]{24}/, // Booking availability
                /\/admin\/help-center$/, // Help center public endpoint
                /\/admin\/faq$/, // FAQ public endpoint
                /\/content\/blog/, // Blog posts public endpoint
                /\/auth\//,
                /\/login/,
                /\/signup/
            ];
            
            // Check if this is a public endpoint
            const isPublicEndpoint = publicEndpointPatterns.some(pattern => 
                pattern.test(originalRequest?.url)
            );
            
            // If token expired and we haven't already tried to refresh
            // AND it's not a public endpoint
            if (error.response?.status === 401 && !originalRequest._retry && !isPublicEndpoint) {
                originalRequest._retry = true;
                
                // Clear the expired token and redirect to login
                store.dispatch({ type: 'auth/logout' });
                
                // Redirect to login page
                window.location.href = '/login';
                
                return Promise.reject(error);
            }
            
            return Promise.reject(error);
        }
    );
};

// Payment details API
export const getPaymentDetails = async (sessionId) => {
    try {
        const response = await apiClient.get(`/checkout/payment-details/${sessionId}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export default apiClient;