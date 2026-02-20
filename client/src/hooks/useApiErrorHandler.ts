import { useCallback } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { AxiosError } from 'axios';
import { useLanguage } from '@/contexts/LanguageContext';

interface ApiErrorResponse {
  message?: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
  success?: boolean;
}

// Helper function to convert technical error messages to user-friendly ones
const getFriendlyErrorMessage = (errorMessage: string, t: (key: string) => string) => {
  const lowerMessage = errorMessage.toLowerCase();
  
  // Check for phone number conflicts FIRST (before other duplicate checks)
  if (lowerMessage.includes('phone') && (lowerMessage.includes('already') || lowerMessage.includes('in use') || lowerMessage.includes('registered'))) {
    return { title: t('notifications.phoneAlreadyRegistered'), message: t('notifications.phoneAlreadyRegisteredMessage'), type: 'warning' as const };
  }
  
  // Authentication/Registration Errors (check before other errors)
  if (lowerMessage.includes('email address is required to start registration')) {
    return { title: t('notifications.emailRequiredForRegistration'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('please enter a valid email address') || (lowerMessage.includes('invalid email') && !lowerMessage.includes('format'))) {
    return { title: t('notifications.invalidEmailFormat'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('please select a valid role')) {
    return { title: t('notifications.invalidRoleSelection'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('account with this email already exists') || (lowerMessage.includes('already exists') && lowerMessage.includes('please log in instead'))) {
    return { title: t('notifications.accountAlreadyExistsLogin'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('user id is required for email verification')) {
    return { title: t('notifications.userIdRequiredEmailVerification'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('verification code is required') && !lowerMessage.includes('phone')) {
    return { title: t('notifications.verificationCodeRequired'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('verification code must be 6 digits')) {
    return { title: t('notifications.verificationCodeMustBe6Digits'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('user not found') && lowerMessage.includes('start the registration process')) {
    return { title: t('notifications.userNotFoundRestartRegistration'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('no verification code found') || lowerMessage.includes('no phone verification code found')) {
    return { title: t('notifications.noVerificationCodeFound'), message: t('notifications.requestNewCode'), type: 'error' as const };
  }
  if ((lowerMessage.includes('invalid verification code') || lowerMessage.includes('invalid phone verification code')) && !lowerMessage.includes('expired')) {
    return { title: t('notifications.invalidVerificationCodeCheck'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('verification code has expired') || lowerMessage.includes('phone verification code has expired')) {
    return { title: t('notifications.verificationCodeExpired'), message: t('notifications.requestNewCode'), type: 'error' as const };
  }
  if (lowerMessage.includes('failed to complete email verification') || lowerMessage.includes('failed to complete phone verification')) {
    return { title: t('notifications.failedToCompleteEmailVerification'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('invalid registration step')) {
    return { title: t('notifications.invalidRegistrationStep'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('phone number is required')) {
    return { title: t('notifications.phoneNumberRequired'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('invalid phone number format')) {
    return { title: t('notifications.invalidPhoneNumberFormat'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('phone number is already in use')) {
    return { title: t('notifications.phoneNumberAlreadyInUse'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('user id is required for phone verification')) {
    return { title: t('notifications.userIdRequiredPhoneVerification'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('first name is required') || (lowerMessage.includes('name is required') && lowerMessage.includes('complete registration'))) {
    return { title: t('notifications.firstNameRequiredRegistration'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('last name is required')) {
    return { title: t('notifications.lastNameRequiredRegistration'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('password is required to complete registration')) {
    return { title: t('notifications.passwordRequiredRegistration'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('first name must be at least 2 characters') || (lowerMessage.includes('must be at least 2 characters') && lowerMessage.includes('name'))) {
    return { title: t('notifications.firstNameMinLength'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('last name must be at least 2 characters')) {
    return { title: t('notifications.lastNameMinLength'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('password must be at least 8 characters')) {
    return { title: t('notifications.passwordMinLength'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('password must contain at least one uppercase')) {
    return { title: t('notifications.passwordComplexityRequired'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('failed to save user')) {
    return { title: t('notifications.failedToSaveUser'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('failed to create professional profile')) {
    return { title: t('notifications.failedToCreateProfessionalProfile'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('all fields, including phone number, are required')) {
    return { title: t('notifications.allFieldsRequiredIncludingPhone'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('user with this email or phone number already exists')) {
    return { title: t('notifications.userEmailOrPhoneExists'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('account already exists') && lowerMessage.includes('proceed to phone verification')) {
    return { title: t('notifications.accountExistsProceedPhoneVerification'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('user created, but we could not send the verification code')) {
    return { title: t('notifications.userCreatedSmsFailed'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('user id and verification code are required')) {
    return { title: t('notifications.userIdAndCodeRequired'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('phone number is already verified')) {
    return { title: t('notifications.phoneAlreadyVerified'), message: '', type: 'info' as const };
  }
  if (lowerMessage.includes('invalid or expired verification code')) {
    return { title: t('notifications.invalidOrExpiredCode'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('invalid login credentials')) {
    return { title: t('notifications.invalidLoginCredentials'), message: '', type: 'error' as const };
  }
  
  // Booking Errors
  if (lowerMessage.includes('professional not found')) {
    return { title: t('notifications.professionalNotFound'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('booking not found')) {
    return { title: t('notifications.bookingNotFound'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('time slot is already booked') || (lowerMessage.includes('already booked') && lowerMessage.includes('time'))) {
    return { title: t('notifications.timeSlotBooked'), message: t('notifications.timeSlotBookedMessage'), type: 'warning' as const };
  }
  if (lowerMessage.includes('professional is not available on this day')) {
    return { title: t('notifications.professionalNotAvailable'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('you are not authorized') || lowerMessage.includes('not authorized to')) {
    return { title: t('notifications.unauthorizedAction'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('booking is already cancelled')) {
    return { title: t('notifications.bookingAlreadyCancelled'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('cannot cancel a completed booking')) {
    return { title: t('notifications.cannotCancelCompleted'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('cannot reschedule a cancelled booking')) {
    return { title: t('notifications.cannotRescheduleCancelled'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('cannot reschedule a completed booking')) {
    return { title: t('notifications.cannotRescheduleCompleted'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('time slot conflicts') || (lowerMessage.includes('conflicts') && lowerMessage.includes('calendar'))) {
    return { title: t('notifications.timeSlotConflict'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('missing required booking information')) {
    return { title: t('notifications.missingBookingInfo'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('invalid payment method')) {
    return { title: t('notifications.invalidPaymentMethod'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('one or more services not found')) {
    return { title: t('notifications.servicesNotFound'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('one or more products not found')) {
    return { title: t('notifications.productsNotFound'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('cannot book your own services')) {
    return { title: t('notifications.cannotBookOwnServices'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('professionals cannot book services')) {
    return { title: t('notifications.professionalsCannotBook'), message: '', type: 'warning' as const };
  }
  if (lowerMessage.includes('feature is only available for pro plan') || lowerMessage.includes('only available for pro plan subscribers')) {
    return { title: t('notifications.proFeatureOnly'), message: '', type: 'warning' as const };
  }
  
  // General Errors
  if (lowerMessage.includes('date is required')) {
    return { title: t('notifications.dateRequired'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('professional id is required')) {
    return { title: t('notifications.professionalIdRequired'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('booking id is required')) {
    return { title: t('notifications.bookingIdRequired'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('new booking time is required')) {
    return { title: t('notifications.newBookingTimeRequired'), message: '', type: 'error' as const };
  }
  
  // Database errors
  if (lowerMessage.includes('duplicate key') || lowerMessage.includes('duplicate value')) {
    if (lowerMessage.includes('email')) {
      return { title: t('notifications.emailAlreadyExists'), message: t('notifications.emailAlreadyExistsMessage'), type: 'warning' as const };
    }
    if (lowerMessage.includes('businessname')) {
      return { title: t('notifications.businessNameTaken'), message: t('notifications.businessNameTakenMessage'), type: 'warning' as const };
    }
    if (lowerMessage.includes('phone')) {
      return { title: t('notifications.phoneNumberExists'), message: t('notifications.phoneNumberExistsMessage'), type: 'warning' as const };
    }
    return { title: t('notifications.duplicateInformation'), message: t('notifications.duplicateInformationMessage'), type: 'warning' as const };
  }
  
  // Service-related errors (check before general validation)
  if (lowerMessage.includes('service') && (lowerMessage.includes('required') || lowerMessage.includes('missing'))) {
    if (lowerMessage.includes('category')) {
      return { title: t('onboarding.errorServiceCategoryRequired'), message: '', type: 'error' as const };
    }
    if (lowerMessage.includes('name') || lowerMessage.includes('definition')) {
      return { title: t('onboarding.errorServiceNameRequired'), message: '', type: 'error' as const };
    }
    if (lowerMessage.includes('price')) {
      return { title: t('onboarding.errorServicePriceRequired'), message: '', type: 'error' as const };
    }
    if (lowerMessage.includes('duration')) {
      return { title: t('onboarding.errorServiceDurationRequired'), message: '', type: 'error' as const };
    }
    if (lowerMessage.includes('image')) {
      return { title: t('onboarding.errorServiceImageRequired'), message: '', type: 'error' as const };
    }
    return { title: t('onboarding.errorServiceValidationFailed'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('no valid services') || lowerMessage.includes('no services to save')) {
    return { title: t('onboarding.errorNoServicesAdded'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('service') && lowerMessage.includes('validation')) {
    return { title: t('onboarding.errorServiceValidationFailed'), message: '', type: 'error' as const };
  }
  if (lowerMessage.includes('failed to save service') || lowerMessage.includes('could not save service')) {
    return { title: t('onboarding.errorSavingServices'), message: '', type: 'error' as const };
  }
  
  if (lowerMessage.includes('validation failed')) {
    return { title: t('notifications.invalidInformation'), message: t('notifications.invalidInformationMessage'), type: 'error' as const };
  }
  
  if (lowerMessage.includes('cast to objectid failed')) {
    return { title: t('notifications.invalidId'), message: t('notifications.invalidIdMessage'), type: 'error' as const };
  }
  
  if (lowerMessage.includes('jwt') || lowerMessage.includes('token')) {
    return { title: t('notifications.sessionExpired'), message: t('notifications.sessionExpiredMessage'), type: 'warning' as const };
  }
  
  if (lowerMessage.includes('stripe')) {
    return { title: t('notifications.paymentError'), message: t('notifications.paymentErrorMessage'), type: 'error' as const };
  }
  
  if (lowerMessage.includes('network') || lowerMessage.includes('timeout')) {
    return { title: t('notifications.connectionProblem'), message: t('notifications.connectionProblemMessage'), type: 'error' as const };
  }
  
  if (lowerMessage.includes('unauthorized') || lowerMessage.includes('forbidden')) {
    return { title: t('notifications.accessDenied'), message: t('notifications.accessDeniedMessage'), type: 'warning' as const };
  }
  
  // Default fallback
  return { title: t('notifications.somethingWentWrong'), message: t('notifications.somethingWentWrongMessage'), type: 'error' as const };
};

// Helper function for field-specific errors
const getFriendlyFieldError = (field: string, message: string, t: (key: string) => string) => {
  const fieldNames: Record<string, string> = {
    email: t('notifications.fieldEmail'),
    password: t('notifications.fieldPassword'),
    firstName: t('notifications.fieldFirstName'),
    lastName: t('notifications.fieldLastName'),
    phone: t('notifications.fieldPhone'),
    displayName: t('notifications.fieldDisplayName'),
    businessName: t('notifications.fieldBusinessName'),
    address: t('notifications.fieldAddress'),
    city: t('notifications.fieldCity'),
    province: t('notifications.fieldProvince'),
    postalCode: t('notifications.fieldPostalCode'),
    serviceType: t('notifications.fieldServiceType'),
    price: t('notifications.fieldPrice'),
    duration: t('notifications.fieldDuration'),
    description: t('notifications.fieldDescription'),
    // Service-related fields
    category: t('onboarding.category'),
    service: t('onboarding.service'),
    serviceDefinitionId: t('onboarding.service'),
    customServiceName: t('onboarding.customServiceName'),
    specialty: t('onboarding.specialty'),
    images: t('onboarding.addImages')
  };
  
  // Check for service-specific field errors and return specific messages
  if (field === 'category' || field === 'serviceDefinitionId') {
    if (message.includes('required')) {
      return t('onboarding.errorServiceCategoryRequired');
    }
  }
  if (field === 'service' || field === 'customServiceName') {
    if (message.includes('required')) {
      return t('onboarding.errorServiceNameRequired');
    }
  }
  if (field === 'price') {
    if (message.includes('required') || message.includes('minimum')) {
      return t('onboarding.errorServicePriceRequired');
    }
  }
  if (field === 'duration') {
    if (message.includes('required')) {
      return t('onboarding.errorServiceDurationRequired');
    }
  }
  if (field === 'images') {
    if (message.includes('required') || message.includes('at least')) {
      return t('onboarding.errorServiceImageRequired');
    }
  }
  
  const friendlyField = fieldNames[field] || field;
  
  if (message.includes('required')) {
    return t('notifications.fieldRequired').replace('{field}', friendlyField);
  }
  if (message.includes('invalid')) {
    return t('notifications.fieldInvalid').replace('{field}', friendlyField.toLowerCase());
  }
  if (message.includes('too short')) {
    return t('notifications.fieldTooShort').replace('{field}', friendlyField);
  }
  if (message.includes('too long')) {
    return t('notifications.fieldTooLong').replace('{field}', friendlyField);
  }
  if (message.includes('format')) {
    return t('notifications.fieldFormat').replace('{field}', friendlyField.toLowerCase());
  }
  
  return message;
};

// Helper function for HTTP status errors
const getFriendlyStatusError = (status: number | undefined, t: (key: string) => string) => {
  switch (status) {
    case 400:
      return { title: t('notifications.invalidRequest'), message: t('notifications.invalidRequestMessage'), type: 'error' as const };
    case 401:
      return { title: t('notifications.pleaseLogIn'), message: t('notifications.pleaseLogInMessage'), type: 'warning' as const };
    case 403:
      return { title: t('notifications.accessDenied'), message: t('notifications.accessDeniedMessage'), type: 'warning' as const };
    case 404:
      return { title: t('notifications.notFound'), message: t('notifications.notFoundMessage'), type: 'error' as const };
    case 409:
      return { title: t('notifications.conflict'), message: t('notifications.conflictMessage'), type: 'warning' as const };
    case 422:
      return { title: t('notifications.invalidInformation'), message: t('notifications.invalidInformationMessage'), type: 'error' as const };
    case 429:
      return { title: t('notifications.tooManyRequests'), message: t('notifications.tooManyRequestsMessage'), type: 'warning' as const };
    case 500:
      return { title: t('notifications.serverError'), message: t('notifications.serverErrorMessage'), type: 'error' as const };
    case 502:
    case 503:
    case 504:
      return { title: t('notifications.serviceUnavailable'), message: t('notifications.serviceUnavailableMessage'), type: 'error' as const };
    default:
      return { title: t('notifications.connectionProblem'), message: t('notifications.connectionProblemMessage'), type: 'error' as const };
  }
};

export const useApiErrorHandler = () => {
  const { addToast } = useToast();
  const { t } = useLanguage();

  const handleError = useCallback((error: unknown, context?: string) => {

    let title = t('notifications.somethingWentWrong');
    let message = t('notifications.pleaseTryAgainLater');
    let type: 'error' | 'warning' | 'info' = 'error';

    // Check if it's an AxiosError or a Redux error with Axios response data
    let response: ApiErrorResponse | undefined;
    
    if (error instanceof AxiosError) {
      response = error.response?.data as ApiErrorResponse;
    } else if (error && typeof error === 'object' && 'response' in error) {
      // Handle Redux unwrap() errors that contain Axios response
      const axiosError = error as any;
      response = axiosError.response?.data as ApiErrorResponse;
    } else if (error && typeof error === 'object' && 'data' in error) {
      // Handle direct response data
      response = error as ApiErrorResponse;
    }

    if (response) {
      // Check for phone number conflicts FIRST (before other processing)
      if (response?.message) {
        const lowerMessage = response.message.toLowerCase();
        if (lowerMessage.includes('phone') && (lowerMessage.includes('already') || lowerMessage.includes('in use') || lowerMessage.includes('registered'))) {
          title = t('notifications.phoneAlreadyRegistered');
          message = t('notifications.phoneAlreadyRegisteredMessage');
          type = 'warning';
        } else {
          // Always try to map the message through getFriendlyErrorMessage first
          // This ensures all backend messages are properly translated
          const friendlyMessage = getFriendlyErrorMessage(response.message, t);
          
          // Check if we got a translated message (not the default fallback)
          const isTranslated = friendlyMessage.title !== t('notifications.somethingWentWrong') || 
                              friendlyMessage.message !== t('notifications.somethingWentWrongMessage');
          
          if (isTranslated) {
            // Use the translated message
            title = friendlyMessage.title;
            message = friendlyMessage.message;
            type = friendlyMessage.type;
          } else {
            // Check if the message is already user-friendly (doesn't contain technical jargon)
            const isAlreadyUserFriendly = !response.message.includes('E11000') && 
                                         !response.message.includes('ValidationError') && 
                                         !response.message.includes('CastError') &&
                                         !response.message.includes('duplicate key') &&
                                         !response.message.includes('collection:') &&
                                         !response.message.includes('index:');
            
            if (isAlreadyUserFriendly) {
              // Use the message directly as it's already user-friendly
              title = response.message;
              message = '';
              type = 'warning'; // Most user-friendly messages are warnings
            } else {
              // Use the fallback from getFriendlyErrorMessage
              title = friendlyMessage.title;
              message = friendlyMessage.message;
              type = friendlyMessage.type;
            }
          }
        }
      } else if (response?.errors && response.errors.length > 0) {
        // Handle validation errors
        if (response.errors.length === 1) {
          const firstError = response.errors[0];
          title = t('notifications.pleaseCheckInput');
          message = getFriendlyFieldError(firstError.field, firstError.message, t);
        } else {
          title = t('notifications.pleaseCheckInformation');
          const plural = response.errors.length > 1 ? 's' : '';
          message = t('notifications.fixFieldsWithErrors').replace('{count}', response.errors.length.toString()).replace('{plural}', plural);
        }
      } else {
        // Handle HTTP status codes
        const status = error instanceof AxiosError ? error.response?.status : undefined;
        const statusError = getFriendlyStatusError(status, t);
        title = statusError.title;
        message = statusError.message;
        type = statusError.type;
      }
    } else if (error instanceof Error) {
      const friendlyError = getFriendlyErrorMessage(error.message, t);
      title = friendlyError.title;
      message = friendlyError.message;
      type = friendlyError.type;
    } else if (typeof error === 'string') {
      const friendlyError = getFriendlyErrorMessage(error, t);
      title = friendlyError.title;
      message = friendlyError.message;
      type = friendlyError.type;
    }

    // Add context if provided
    if (context) {
      title = `${context}: ${title}`;
    }

    addToast({
      type,
      title,
      message,
      duration: type === 'error' ? 8000 : 5000,
    });
  }, [addToast, t]);

  const handleSuccess = useCallback((message: string, title?: string) => {
    addToast({
      type: 'success',
      title: title || t('notifications.success'),
      message,
      duration: 4000,
    });
  }, [addToast, t]);

  const handleWarning = useCallback((message: string, title?: string) => {
    addToast({
      type: 'warning',
      title: title || t('notifications.warning'),
      message,
      duration: 5000,
    });
  }, [addToast, t]);

  const handleInfo = useCallback((message: string, title?: string) => {
    addToast({
      type: 'info',
      title: title || t('notifications.info'),
      message,
      duration: 4000,
    });
  }, [addToast, t]);

  return {
    handleError,
    handleSuccess,
    handleWarning,
    handleInfo,
  };
};

export default useApiErrorHandler;
