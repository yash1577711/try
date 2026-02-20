import React from 'react';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';

const ErrorHandlingTest: React.FC = () => {
  const { handleError, handleSuccess, handleWarning, handleInfo } = useApiErrorHandler();

  const testSuccess = () => {
    handleSuccess('This is a success message!', 'Success Test');
  };

  const testError = () => {
    handleError(new Error('This is a test error message'), 'Error Test');
  };

  const testWarning = () => {
    handleWarning('This is a warning message', 'Warning Test');
  };

  const testInfo = () => {
    handleInfo('This is an info message', 'Info Test');
  };

  const testApiError = () => {
    const mockAxiosError = {
      response: {
        status: 400,
        data: {
          message: 'Validation failed',
          errors: [
            { field: 'email', message: 'Email is required' },
            { field: 'password', message: 'Password must be at least 8 characters' }
          ]
        }
      }
    };
    handleError(mockAxiosError, 'API Error Test');
  };

  const testNetworkError = () => {
    const networkError = new Error('Network Error');
    handleError(networkError, 'Network Error Test');
  };

  const testDatabaseError = () => {
    // Simulate a database duplicate key error
    const error = new Error('E11000 duplicate key error collection: users index: email_1 dup key: { email: "test@example.com" }');
    handleError(error, 'Database Error Test');
  };

  const testBusinessNameError = () => {
    // Simulate a business name duplicate error
    const error = new Error('E11000 duplicate key error collection: professionals index: businessName_1 dup key: { businessName: "Test Business" }');
    handleError(error, 'Business Name Test');
  };

  const testUserFriendlyError = () => {
    // Simulate the exact error from your screenshot - user-friendly message from backend
    const mockAxiosError = {
      response: {
        status: 409,
        data: {
          success: false,
          message: "This business name is already in use. Please choose a different name.",
          errors: [
            {
              field: "businessName",
              message: "This business name is already in use. Please choose a different name."
            }
          ]
        }
      }
    };
    handleError(mockAxiosError, 'User-Friendly Error Test');
  };

  const testReduxError = () => {
    // Simulate Redux unwrap() error structure (AxiosError from Redux)
    const reduxError = {
      response: {
        status: 409,
        data: {
          success: false,
          message: "This business name is already in use. Please choose a different name.",
          errors: [
            {
              field: "businessName",
              message: "This business name is already in use. Please choose a different name."
            }
          ]
        }
      }
    };
    handleError(reduxError, 'Redux Error Test');
  };

  const testReduxStringError = () => {
    // Simulate old Redux error structure (just string message)
    const reduxStringError = "This business name is already in use. Please choose a different name.";
    handleError(reduxStringError, 'Redux String Error Test');
  };

  const testDirectDataError = () => {
    // Simulate direct response data (no response wrapper)
    const directError = {
      success: false,
      message: "This business name is already in use. Please choose a different name.",
      errors: [
        {
          field: "businessName",
          message: "This business name is already in use. Please choose a different name."
        }
      ]
    };
    handleError(directError, 'Direct Data Error Test');
  };

  const testValidationError = () => {
    // Simulate a validation error
    const error = new Error('ValidationError: Path `email` is required.');
    handleError(error, 'Validation Test');
  };

  const testStripeError = () => {
    // Simulate a Stripe error
    const error = new Error('StripeInvalidRequestError: Your card was declined.');
    handleError(error, 'Payment Test');
  };

  const testJWTError = () => {
    // Simulate a JWT error
    const error = new Error('JsonWebTokenError: invalid token');
    handleError(error, 'Authentication Test');
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Error Handling Test Component</h1>
      <p className="text-gray-600 mb-6">
        Click the buttons below to test different types of toast notifications and error handling.
      </p>
      
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={testSuccess}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Test Success Toast
        </button>
        
        <button
          onClick={testError}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Test Error Toast
        </button>
        
        <button
          onClick={testWarning}
          className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
        >
          Test Warning Toast
        </button>
        
        <button
          onClick={testInfo}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Test Info Toast
        </button>
        
        <button
          onClick={testApiError}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
        >
          Test API Error
        </button>
        
        <button
          onClick={testNetworkError}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Test Network Error
        </button>
        
        <button
          onClick={testDatabaseError}
          className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
        >
          Test Database Error
        </button>
        
        <button
          onClick={testBusinessNameError}
          className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
        >
          Test Business Name Error
        </button>
        
        <button
          onClick={testValidationError}
          className="px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600"
        >
          Test Validation Error
        </button>
        
        <button
          onClick={testStripeError}
          className="px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600"
        >
          Test Stripe Error
        </button>
        
        <button
          onClick={testJWTError}
          className="px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
        >
          Test JWT Error
        </button>
        
        <button
          onClick={testUserFriendlyError}
          className="px-4 py-2 bg-rose-500 text-white rounded hover:bg-rose-600"
        >
          Test User-Friendly Error
        </button>
        
        <button
          onClick={testReduxError}
          className="px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600"
        >
          Test Redux Error
        </button>
        
        <button
          onClick={testDirectDataError}
          className="px-4 py-2 bg-lime-500 text-white rounded hover:bg-lime-600"
        >
          Test Direct Data Error
        </button>
        
        <button
          onClick={testReduxStringError}
          className="px-4 py-2 bg-slate-500 text-white rounded hover:bg-slate-600"
        >
          Test Redux String Error
        </button>
      </div>
      
      <div className="mt-8 p-4 bg-gray-100 rounded">
        <h3 className="font-semibold mb-2">Test Instructions:</h3>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• Success toasts should appear green and auto-dismiss after 4 seconds</li>
          <li>• Error toasts should appear red and auto-dismiss after 8 seconds</li>
          <li>• Warning toasts should appear yellow and auto-dismiss after 5 seconds</li>
          <li>• Info toasts should appear blue and auto-dismiss after 4 seconds</li>
          <li>• <strong>Database Error:</strong> Should show "Email Already Exists" instead of technical MongoDB error</li>
          <li>• <strong>Business Name Error:</strong> Should show "Business Name Taken" instead of technical error</li>
          <li>• <strong>Validation Error:</strong> Should show "Email is required" instead of technical validation message</li>
          <li>• <strong>Stripe Error:</strong> Should show "Payment Error" instead of technical Stripe error</li>
          <li>• <strong>JWT Error:</strong> Should show "Please log in to continue" instead of technical JWT error</li>
          <li>• <strong>User-Friendly Error:</strong> Should show "This business name is already in use" directly from backend</li>
          <li>• <strong>Redux Error:</strong> Should show "This business name is already in use" from Redux action</li>
          <li>• <strong>Redux String Error:</strong> Should show "This business name is already in use" from old Redux format</li>
          <li>• <strong>API Error:</strong> Should show user-friendly field validation messages</li>
          <li>• <strong>Network Error:</strong> Should show "Connection Problem" instead of generic error</li>
        </ul>
      </div>
    </div>
  );
};

export default ErrorHandlingTest;
