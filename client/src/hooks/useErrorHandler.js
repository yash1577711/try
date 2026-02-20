// src/hooks/useErrorHandler.js
import { useToast } from '@/hooks/use-toast';
import { formatError } from '../utils/errorHandler';

/**
 * Custom hook for handling errors with toast notifications
 * @returns {Object} - Error handling functions
 */
export const useErrorHandler = () => {
    const { toast } = useToast();

    /**
     * Handle error and show appropriate toast notification
     * @param {Object} error - The error object from axios
     * @param {Object} options - Additional options
     * @param {string} options.fallbackMessage - Custom fallback message
     * @param {boolean} options.showToast - Whether to show toast (default: true)
     * @param {string} options.toastType - Type of toast (error, warning, info)
     */
    const handleError = (error, options = {}) => {
        const {
            fallbackMessage,
            showToast = true,
            toastType = 'error'
        } = options;

        const formattedError = formatError(error);
        
        // Use fallback message if provided, otherwise use the formatted error message
        const message = fallbackMessage || formattedError.message;

        if (showToast) {
            toast({
                title: getErrorTitle(formattedError),
                description: message,
                variant: toastType,
                duration: formattedError.isNetwork ? 8000 : 5000, // Longer duration for network errors
            });
        }

        return formattedError;
    };

    /**
     * Handle validation errors specifically
     * @param {Object} error - The error object from axios
     * @param {Object} options - Additional options
     */
    const handleValidationError = (error, options = {}) => {
        const formattedError = formatError(error);
        
        if (formattedError.isValidation && formattedError.validationErrors.length > 0) {
            // Show first validation error
            const firstError = formattedError.validationErrors[0];
            
            toast({
                title: 'Validation Error',
                description: firstError.message,
                variant: 'error',
            });
        } else {
            // Fallback to general error handling
            handleError(error, options);
        }

        return formattedError;
    };

    /**
     * Handle authentication errors
     * @param {Object} error - The error object from axios
     * @param {Function} onAuthError - Callback for auth errors
     */
    const handleAuthError = (error, onAuthError) => {
        const formattedError = formatError(error);
        
        if (formattedError.isAuth) {
            if (onAuthError) {
                onAuthError(formattedError);
            } else {
                // Default behavior: redirect to login
                window.location.href = '/login';
            }
        } else {
            handleError(error);
        }

        return formattedError;
    };

    /**
     * Handle network errors
     * @param {Object} error - The error object from axios
     * @param {Object} options - Additional options
     */
    const handleNetworkError = (error, options = {}) => {
        const formattedError = formatError(error);
        
        if (formattedError.isNetwork) {
            toast({
                title: 'Connection Error',
                description: formattedError.message,
                variant: 'error',
                duration: 8000,
            });
        } else {
            handleError(error, options);
        }

        return formattedError;
    };

    return {
        handleError,
        handleValidationError,
        handleAuthError,
        handleNetworkError,
        formatError
    };
};

/**
 * Get appropriate error title based on error type
 * @param {Object} formattedError - Formatted error object
 * @returns {string} - Error title
 */
const getErrorTitle = (formattedError) => {
    if (formattedError.isNetwork) {
        return 'Connection Error';
    } else if (formattedError.isAuth) {
        return 'Authentication Error';
    } else if (formattedError.isValidation) {
        return 'Validation Error';
    } else if (formattedError.status >= 500) {
        return 'Server Error';
    } else {
        return 'Error';
    }
};
