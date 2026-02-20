// src/utils/errorHandler.js

/**
 * Extract user-friendly error message from API response
 * @param {Object} error - The error object from axios
 * @returns {string} - User-friendly error message
 */
export const getErrorMessage = (error) => {
    // Only show network error if there's actually no response
    // If there's a response, it's not a network error
    if (!error.response) {
        return 'Unable to connect to the server. Please check your internet connection and try again.';
    }

    const { status, data } = error.response;
    
    // Check for phone number conflict messages first (before generic handling)
    if (status === 409 && data?.message) {
        const message = data.message.toLowerCase();
        // Detect phone number conflicts
        if (message.includes('phone') && (message.includes('already') || message.includes('in use') || message.includes('registered'))) {
            return 'This phone number is already registered. Please use a different number.';
        }
    }
    
    // If the backend provides a specific message, use it (after phone conflict check)
    if (data?.message) {
        return data.message;
    }

    // Fallback messages based on status code
    switch (status) {
        case 400:
            return 'Invalid request. Please check your input and try again.';
        case 401:
            return 'Please log in to continue.';
        case 403:
            return 'You don\'t have permission to perform this action.';
        case 404:
            return 'The requested resource was not found.';
        case 409:
            return 'This information is already in use. Please use different details.';
        case 422:
            return 'Please check your input and make sure all required fields are filled correctly.';
        case 429:
            return 'Too many requests. Please wait a moment before trying again.';
        case 500:
            return 'Something went wrong on our end. Please try again later.';
        case 502:
        case 503:
        case 504:
            return 'Service is temporarily unavailable. Please try again later.';
        default:
            return 'An unexpected error occurred. Please try again.';
    }
};

/**
 * Extract validation errors from API response
 * @param {Object} error - The error object from axios
 * @returns {Array} - Array of validation errors
 */
export const getValidationErrors = (error) => {
    if (!error.response?.data?.errors) {
        return [];
    }

    return error.response.data.errors.map(err => ({
        field: err.field || 'general',
        message: err.message || 'Invalid input'
    }));
};

/**
 * Check if error is a validation error
 * @param {Object} error - The error object from axios
 * @returns {boolean} - True if it's a validation error
 */
export const isValidationError = (error) => {
    return error.response?.status === 422 || error.response?.status === 400;
};

/**
 * Check if error is an authentication error
 * @param {Object} error - The error object from axios
 * @returns {boolean} - True if it's an authentication error
 */
export const isAuthError = (error) => {
    return error.response?.status === 401 || error.response?.status === 403;
};

/**
 * Check if error is a network error
 * @param {Object} error - The error object from axios
 * @returns {boolean} - True if it's a network error
 */
export const isNetworkError = (error) => {
    return !error.response;
};

/**
 * Format error for display in UI
 * @param {Object} error - The error object from axios
 * @returns {Object} - Formatted error object with message and type
 */
export const formatError = (error) => {
    const message = getErrorMessage(error);
    const validationErrors = getValidationErrors(error);
    
    return {
        message,
        validationErrors,
        isValidation: isValidationError(error),
        isAuth: isAuthError(error),
        isNetwork: isNetworkError(error),
        status: error.response?.status,
        originalError: error
    };
};
