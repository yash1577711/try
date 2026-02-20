# Error Handling Guide

This guide explains how to use the improved error handling system in the TressMe application.

## Overview

The application now provides specific, user-friendly error messages instead of generic ones like "Please check your input and try again." The error handling system is designed to:

1. **Provide Context-Aware Messages**: Error messages are tailored based on the API endpoint and operation being performed
2. **Show Specific Validation Errors**: Field-specific validation errors with clear guidance
3. **Handle Different Error Types**: Network errors, authentication errors, validation errors, etc.
4. **Improve User Experience**: Clear, actionable error messages that help users understand what went wrong

## Backend Error Handling

### Error Middleware

The backend error middleware (`src/middleware/error.middleware.js`) now provides context-aware error messages based on:

- **API Endpoint**: Different messages for `/auth/`, `/booking/`, `/payment/`, etc.
- **Error Type**: Specific handling for validation, authentication, network errors
- **HTTP Status Code**: Appropriate messages for 400, 401, 403, 404, 409, 422, 500, etc.

### Example Error Messages

**Before (Generic):**
```json
{
  "success": false,
  "message": "Please check your input and try again.",
  "errors": []
}
```

**After (Specific):**
```json
{
  "success": false,
  "message": "This email is already registered. Please use a different email or try logging in.",
  "errors": [
    {
      "field": "email",
      "message": "This email address is already registered. Please use a different email or try logging in."
    }
  ]
}
```

## Frontend Error Handling

### Error Handler Utility

The `useErrorHandler` hook provides several functions for handling different types of errors:

```javascript
import { useErrorHandler } from '@/hooks/useErrorHandler';

const { handleError, handleValidationError, handleAuthError, handleNetworkError } = useErrorHandler();
```

### Usage Examples

#### 1. General Error Handling

```javascript
try {
  await apiCall();
} catch (error) {
  const formattedError = handleError(error, {
    fallbackMessage: 'Custom fallback message',
    showToast: true,
    toastType: 'error'
  });
  
  // formattedError contains:
  // - message: User-friendly error message
  // - validationErrors: Array of validation errors
  // - isValidation: Boolean
  // - isAuth: Boolean
  // - isNetwork: Boolean
  // - status: HTTP status code
}
```

#### 2. Validation Error Handling

```javascript
try {
  await submitForm();
} catch (error) {
  const formattedError = handleValidationError(error);
  
  // Shows first validation error in toast
  // Returns formatted error object
}
```

#### 3. Authentication Error Handling

```javascript
try {
  await protectedApiCall();
} catch (error) {
  const formattedError = handleAuthError(error, (authError) => {
    // Custom auth error handling
    console.log('Auth error:', authError.message);
  });
  
  // Default behavior: redirects to login
}
```

#### 4. Network Error Handling

```javascript
try {
  await apiCall();
} catch (error) {
  const formattedError = handleNetworkError(error);
  
  // Shows connection error toast with longer duration
}
```

### Error Handler Options

```javascript
const options = {
  fallbackMessage: 'Custom error message', // Override default message
  showToast: true, // Show toast notification (default: true)
  toastType: 'error' // Toast type: 'error', 'warning', 'info' (default: 'error')
};
```

## Error Types and Messages

### Authentication Errors (401, 403)
- **401**: "Please log in to continue."
- **403**: "You don't have permission to perform this action."

### Validation Errors (422)
- **General**: "Please check your input and make sure all required fields are filled correctly."
- **Auth**: "Please fill in all required fields correctly."
- **Booking**: "Please check your booking details and try again."

### Not Found Errors (404)
- **Professional**: "Professional profile not found."
- **Service**: "Service not found."
- **Booking**: "Booking not found."

### Conflict Errors (409)
- **Email**: "This email is already registered. Please use a different email or try logging in."
- **Business Name**: "This business name is already in use. Please choose a different name."

### Server Errors (500+)
- **Payment**: "Payment processing is temporarily unavailable. Please try again later."
- **Auth**: "Authentication service is temporarily unavailable. Please try again later."
- **General**: "Something went wrong on our end. Please try again later."

## Best Practices

### 1. Use Specific Error Messages
```javascript
// ❌ Bad
throw new ApiError(400, "Invalid input");

// ✅ Good
throw new ApiError(400, "Invalid email format. Please enter a valid email address.");
```

### 2. Provide Field-Specific Validation Errors
```javascript
// ✅ Good
throw new ApiError(422, "Validation failed", [
  { field: "email", message: "Please enter a valid email address." },
  { field: "password", message: "Password must be at least 8 characters long." }
]);
```

### 3. Use Context-Aware Messages
```javascript
// ✅ Good - Different messages for different endpoints
if (path.includes('/auth/')) {
  message = 'Invalid login credentials. Please check your email and password.';
} else if (path.includes('/booking')) {
  message = 'Invalid booking details. Please check your information and try again.';
}
```

### 4. Handle Errors Gracefully in Components
```javascript
// ✅ Good
const handleSubmit = async () => {
  try {
    await submitData();
    toast({ title: "Success", description: "Data saved successfully!" });
  } catch (error) {
    handleError(error, {
      fallbackMessage: "Failed to save data. Please try again."
    });
  }
};
```

## Migration Guide

### Updating Existing Components

1. **Import the error handler**:
```javascript
import { useErrorHandler } from '@/hooks/useErrorHandler';
```

2. **Replace generic error handling**:
```javascript
// ❌ Old way
catch (error) {
  toast({ title: "Error", description: "Something went wrong" });
}

// ✅ New way
catch (error) {
  handleError(error);
}
```

3. **Use specific error handlers when appropriate**:
```javascript
// For validation errors
catch (error) {
  handleValidationError(error);
}

// For auth errors
catch (error) {
  handleAuthError(error);
}
```

## Testing Error Scenarios

To test the error handling system:

1. **Network Errors**: Disconnect internet and try API calls
2. **Validation Errors**: Submit forms with invalid data
3. **Authentication Errors**: Try accessing protected routes without login
4. **Server Errors**: Trigger 500 errors (in development)

## Debugging

In development mode, the error handler logs detailed error information to the console:

```javascript
console.error('API Error:', {
  status: error.response?.status,
  message: error.response?.data?.message,
  path: originalRequest?.url,
  method: originalRequest?.method
});
```

This helps developers understand what went wrong and improve error handling.
