import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useDispatch, useSelector } from "react-redux";
import onboardingApi from "@/api/onboardingApi";
import { saveOnboardingStep1 } from '@/app/slices/authSlice';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const User: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></Icon>;
const Award: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg></Icon>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;

// --- INLINE UI COMPONENTS ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
const Input: React.FC<InputProps> = ({ className, style, onFocus, onBlur, ...props }) => {
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = colors.pink;
    e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
    onFocus?.(e);
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = '#D1D5DB';
    e.currentTarget.style.boxShadow = 'none';
    onBlur?.(e);
  };
  return (
    <input 
      className={`w-full p-2.5 sm:p-3 border rounded-md shadow-sm focus:outline-none transition-colors text-sm sm:text-base ${className}`}
      style={{ borderColor: '#D1D5DB', height: '46px', ...style }}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props} 
    />
  );
};

const Badge: React.FC<{children: React.ReactNode, className?: string}> = ({children, className}) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 ${className}`}>
        {children}
    </span>
);

interface Props {
  onNext: () => void;
  onBack: () => void; // onBack is passed from the wizard
}

// Helper function to extract user-friendly error messages (same logic as toast handler)
const extractErrorMessage = (error: any, t: (key: string) => string): string => {
  // Check if it's an AxiosError or a Redux error with Axios response data
  let response: any;
  
  if (error?.response?.data) {
    response = error.response.data;
  } else if (error?.data) {
    response = error.data;
  }
  
  if (response) {
    // Check for user-friendly message first
    if (response.message) {
      const message = response.message.toLowerCase();
      
      // Check if message is already user-friendly (doesn't contain technical jargon)
      const isAlreadyUserFriendly = !response.message.includes('E11000') && 
                                   !response.message.includes('ValidationError') && 
                                   !response.message.includes('CastError') &&
                                   !response.message.includes('duplicate key') &&
                                   !response.message.includes('collection:') &&
                                   !response.message.includes('index:');
      
      if (isAlreadyUserFriendly) {
        // Try to map through getFriendlyErrorMessage from useApiErrorHandler logic
        // For now, return the message as-is if it's user-friendly
        return response.message;
      }
      
      // Convert technical messages to user-friendly using translations
      if (message.includes('phone') && (message.includes('already') || message.includes('in use') || message.includes('registered'))) {
        return t('notifications.phoneAlreadyRegisteredMessage');
      }
      if (message.includes('duplicate key') || message.includes('duplicate value')) {
        if (message.includes('email')) {
          return t('notifications.emailAlreadyExistsMessage');
        }
        if (message.includes('businessname') || message.includes('displayname')) {
          return t('notifications.businessNameTakenMessage');
        }
        return t('notifications.duplicateInformationMessage');
      }
      if (message.includes('validation failed')) {
        return t('notifications.invalidInformationMessage');
      }
      if (message.includes('network') || message.includes('timeout')) {
        return t('notifications.connectionProblemMessage');
      }
    }
    
    // Handle validation errors array
    if (response.errors && Array.isArray(response.errors) && response.errors.length > 0) {
      const firstError = response.errors[0];
      if (firstError.message) {
        return firstError.message;
      }
    }
    
    // Handle field-specific errors object
    if (response.errors && typeof response.errors === 'object' && !Array.isArray(response.errors)) {
      const fieldErrors = Object.values(response.errors);
      if (fieldErrors.length > 0 && typeof fieldErrors[0] === 'string') {
        return fieldErrors[0] as string;
      }
    }
    
    // Handle HTTP status codes
    const status = error?.response?.status || error?.status;
    switch (status) {
      case 400:
        return t('notifications.invalidRequestMessage');
      case 401:
        return t('notifications.pleaseLogInMessage');
      case 403:
        return t('notifications.accessDeniedMessage');
      case 404:
        return t('notifications.notFoundMessage');
      case 409:
        return t('notifications.conflictMessage');
      case 422:
        return t('notifications.invalidInformationMessage');
      case 429:
        return t('notifications.tooManyRequestsMessage');
      case 500:
        return t('notifications.serverErrorMessage');
      case 502:
      case 503:
      case 504:
        return t('notifications.serviceUnavailableMessage');
    }
  }
  
  // Fallback for Error objects
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    if (message.includes('network') || message.includes('timeout')) {
      return t('notifications.connectionProblemMessage');
    }
    return error.message;
  }
  
  // Final fallback
  return t('notifications.somethingWentWrongMessage');
};

export default function ProfessionalDetails({ onNext, onBack }: Props) {
  const [, navigate] = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const dispatch = useDispatch();
  const { handleSuccess } = useApiErrorHandler();
  const { t } = useLanguage();
  // Remove Redux selector to prevent unnecessary rerenders
  // const { error, status } = useSelector((state: any) => state.auth);
  
  const [formData, setFormData] = useState({
    displayName: '',
    professionalTagline: '',
  });
  
  const [errors, setErrors] = useState({
    displayName: '',
    professionalTagline: '',
  });

  // --- DATA FETCHING (FROM YOUR ORIGINAL CODE) ---
  useEffect(() => {
    const fetchOnboardingData = async () => {
      try {
        const response = await onboardingApi.getStatusAndData();
        const { details } = response.data.data;
        if (details) {
          // Convert array to string (take first element if array, otherwise use string directly)
          const taglineValue = Array.isArray(details.professionalTagline) 
            ? (details.professionalTagline[0] || '')
            : (details.professionalTagline || '');
          setFormData({
            displayName: details.displayName || '',
            professionalTagline: taglineValue,
          });
        }
      } catch (error: any) {
        // Show user-friendly error in displayName field instead of toast
        const friendlyMessage = extractErrorMessage(error, t);
        setErrors(prev => ({ ...prev, displayName: friendlyMessage }));
      } finally {
        setIsLoading(false);
      }
    };
    fetchOnboardingData();
  }, []); // Empty dependency array - only run once on mount

  // --- ALL HANDLERS (FROM YOUR ORIGINAL CODE) ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (value.trim()) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Validate 2-word slogan as user types
    if (name === 'professionalTagline') {
      const words = value.trim().split(/\s+/).filter(word => word.length > 0);
      if (words.length > 2) {
        setErrors(prev => ({ ...prev, professionalTagline: t('onboarding.exactlyTwoWordsRequired') }));
      } else {
        setErrors(prev => ({ ...prev, professionalTagline: '' }));
      }
    }
  };

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = { displayName: '', professionalTagline: '' };
    let hasErrors = false;
    
    if (!formData.displayName.trim()) {
      newErrors.displayName = t('onboarding.profileDisplayNameRequired');
      hasErrors = true;
    }
    
    // Validate 2-word slogan
    const taglineWords = formData.professionalTagline.trim().split(/\s+/).filter(word => word.length > 0);
    if (!formData.professionalTagline.trim()) {
      newErrors.professionalTagline = t('onboarding.taglineRequired');
      hasErrors = true;
    } else if (taglineWords.length !== 2) {
      newErrors.professionalTagline = t('onboarding.exactlyTwoWordsRequired');
      hasErrors = true;
    }
    setErrors(newErrors);
    
    if (hasErrors) {
      return;
    }
    
    setIsSaving(true);
    try {
      // Convert tagline string to array for backend compatibility
      const taglineArray = formData.professionalTagline.trim() ? [formData.professionalTagline.trim()] : [];
      const formDataForBackend = {
        ...formData,
        professionalTagline: taglineArray
      };
      await dispatch(saveOnboardingStep1(formDataForBackend)).unwrap();
      handleSuccess(t('onboarding.detailsSavedSuccessfully'), t('onboarding.step1Complete'));
      onNext(); // Navigate using the wizard's function
    } catch (error: any) {
      // Extract user-friendly error message
      const errorData = error?.data || error?.response?.data;
      
      // Check if error contains field-specific errors
      if (errorData?.errors) {
        const fieldErrors: { displayName?: string; professionalTagline?: string } = {};
        
        // Handle array of errors
        if (Array.isArray(errorData.errors)) {
          errorData.errors.forEach((err: any) => {
            if (err.field === 'displayName' || err.field === 'profileDisplayName') {
              fieldErrors.displayName = err.message || extractErrorMessage(error, t);
            }
            if (err.field === 'professionalTagline' || err.field === 'tagline') {
              fieldErrors.professionalTagline = err.message || extractErrorMessage(error, t);
            }
          });
        } 
        // Handle object with field keys
        else if (typeof errorData.errors === 'object') {
          if (errorData.errors.displayName || errorData.errors.profileDisplayName) {
            fieldErrors.displayName = errorData.errors.displayName || errorData.errors.profileDisplayName || extractErrorMessage(error, t);
          }
          if (errorData.errors.professionalTagline || errorData.errors.tagline) {
            fieldErrors.professionalTagline = errorData.errors.professionalTagline || errorData.errors.tagline || extractErrorMessage(error, t);
          }
        }
        
        // Set field-specific errors if available, otherwise set general error
        if (Object.keys(fieldErrors).length > 0) {
          setErrors(prev => ({ ...prev, ...fieldErrors }));
        } else {
          // If no specific field errors, show general error in the first field
          const friendlyMessage = extractErrorMessage(error, t);
          setErrors(prev => ({ ...prev, displayName: friendlyMessage }));
        }
      } else {
        // If no structured errors, show general user-friendly error message
        const friendlyMessage = extractErrorMessage(error, t);
        setErrors(prev => ({ ...prev, displayName: friendlyMessage }));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleContinueLater = () => {
    navigate('/');
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12" style={{ color: '#FF63E9' }} /></div>;
  }

  // --- NEW DESIGN JSX ---
  return (
    <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 lg:p-8">
      <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 text-center">{t('onboarding.enterYourDetails')}</h2>
      <form onSubmit={handleContinue} className="space-y-5 sm:space-y-6 md:space-y-8">
        <div>
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
            {t('onboarding.profileDisplayName')} *
          </label>
          <p className="text-xs sm:text-sm mb-2 sm:mb-3" style={{ color: '#FF63E9' }}>
            {t('onboarding.chooseNicknameOrBusiness')}
          </p>
          <div className="relative">
            <Input 
              type="text" 
              name="displayName" 
              value={formData.displayName} 
              onChange={handleInputChange} 
              placeholder={t('onboarding.exampleHairStylist')} 
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4"
            />
            <User className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
          </div>
          {errors.displayName && (
            <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.displayName}</p>
          )}
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
            {t('onboarding.professionalTagline')} *
          </label>
          <p className="text-xs sm:text-sm mb-2 sm:mb-3" style={{ color: '#FF63E9' }}>
            {t('onboarding.enterTwoWordSlogan')}
          </p>
          <div className="relative">
            <Input
              type="text"
              name="professionalTagline"
              value={formData.professionalTagline}
              onChange={handleInputChange}
              placeholder={t('onboarding.exampleTwoWordSlogan')}
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4"
              maxLength={50}
            />
            <Award className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
          </div>
          {errors.professionalTagline && (
            <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.professionalTagline}</p>
          )}
        </div>
        <div className="flex flex-col-reverse sm:flex-row justify-end items-stretch sm:items-center gap-3 sm:gap-4 pt-4 sm:pt-6">
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                <button 
                    type="button"
                    onClick={handleContinueLater} 
                    className="px-2 py-1 text-sm text-gray-600 hover:text-gray-800 hover:opacity-80 transition-opacity"
                    style={{
                        backgroundColor: 'transparent',
                    }}
                >
                    {t('onboarding.continueLater')}
                </button>
                <button 
                    type="submit"
                    disabled={isSaving} 
                    className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm sm:text-base min-h-[44px]"
                    style={{
                        backgroundColor: isSaving ? '#E855D1' : '#FF63E9',
                        color: '#FFFFFF',
                    }}
                >
                    {isSaving ? t('onboarding.saving') : t('common.continue')}
                </button>
            </div>
        </div>
      </form>
    </div>
  );
}