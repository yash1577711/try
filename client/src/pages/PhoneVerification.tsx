import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useDispatch, useSelector } from "react-redux";
import {
  addPhoneAndSendCode,
  verifyPhoneOauth,
  resendVerificationCode,
  clearAuthError,
  resetAuthFlow,
  setAwaitingPhoneNumber,
} from "@/app/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Check, Loader2, AlertCircle } from "lucide-react";
import { validatePhoneNumber, formatPhoneNumberForDisplay } from "@/utils/phoneUtils";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import logoImage from "@assets/image_1752300703792.png";
import { useLanguage } from "@/contexts/LanguageContext";

export default function PhoneVerificationPage() {
  const [, navigate] = useLocation();
  const dispatch = useDispatch();
  const { handleError } = useErrorHandler();
  const { t } = useLanguage();
  const {
    userIdToVerify,
    status,
    error,
    isAuthenticated,
    tempOauthInfo,
    user,
  } = useSelector((state) => state.auth);
  const isLoading = status === 'loading';

  const [phone, setPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [codeError, setCodeError] = useState('');
  // State for editable name fields (when empty from OAuth)
  const [editableFirstName, setEditableFirstName] = useState('');
  const [editableLastName, setEditableLastName] = useState('');

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  // Initialize editable name fields from tempOauthInfo when component mounts
  useEffect(() => {
    if (tempOauthInfo) {
      setEditableFirstName(tempOauthInfo.firstName || '');
      setEditableLastName(tempOauthInfo.lastName || '');
    }
  }, [tempOauthInfo]);

  useEffect(() => {
    if (isAuthenticated) {
      // Check for returnUrl from sessionStorage (set during OAuth flow)
      const returnUrl = sessionStorage.getItem('signupReturnUrl');
      if (returnUrl) {
        // Normalize returnUrl - extract path from full URL if needed
        let normalizedReturnUrl = returnUrl;
        try {
          const url = new URL(returnUrl);
          normalizedReturnUrl = url.pathname + url.search + url.hash;
        } catch (e) {
          // If it's not a valid URL, assume it's already a path
        }
        
        // Validate that it's an internal path (security check)
        if (normalizedReturnUrl.startsWith('/') && !normalizedReturnUrl.startsWith('//')) {
          sessionStorage.removeItem('signupReturnUrl');
          navigate(normalizedReturnUrl);
          return;
        }
      }
      
      // Fallback to default redirects
      const userRole = user?.role;
      if (userRole === 'professional') {
        navigate('/pro-dashboard');
      } else {
        navigate('/');
      }
    } else if (!userIdToVerify && status !== 'verificationPending' && status !== 'awaitingPhoneNumber' && status !== 'failed') {
      // Only navigate to signup if we don't have userIdToVerify AND we're not in the verification flow
      // Don't navigate if status is 'failed' - user should stay on page to retry
      navigate('/signup');
    }
  }, [isAuthenticated, userIdToVerify, user, navigate, status]);

  const validatePhone = (value) => {
    if (!value.trim()) {
      return t('auth.phoneNumberRequired');
    }
    const phoneValidation = validatePhoneNumber(value);
    if (!phoneValidation.isValid) {
      return phoneValidation.error || t('validation.phone');
    }
    return '';
  };

  const validateCode = (value) => {
    const codeRegex = /^[0-9]*$/;
    if (!codeRegex.test(value)) {
      return t('auth.verificationCodeDigitsOnly');
    }
    if (value.length > 0 && value.length !== 6) {
      return t('auth.verificationCode6Digits');
    }
    return '';
  };

  const handleSendCode = async () => {
    
    // Validate phone number
    const phoneValidation = validatePhoneNumber(phone);
    if (!phoneValidation.isValid) {
      setPhoneError(phoneValidation.error || t('validation.phone'));
      return;
    }
    
    if (!userIdToVerify) {
      setPhoneError(t('auth.userIdMissing'));
      return;
    }
    
    setPhoneError('');
    
    // Validate name fields if they're empty (for Apple auth where name might be missing)
    const firstNameToSend = editableFirstName.trim() || tempOauthInfo?.firstName || '';
    const lastNameToSend = editableLastName.trim() || tempOauthInfo?.lastName || '';
    
    if (!firstNameToSend) {
      setPhoneError(t('auth.firstNameRequired') || 'First name is required');
      return;
    }
    
    try {
      await dispatch(addPhoneAndSendCode({ 
        userId: userIdToVerify, 
        phone: phoneValidation.normalized,
        firstName: firstNameToSend,
        lastName: lastNameToSend
      })).unwrap();
    } catch (err) {
      // Extract error message from Redux error
      let errorMessage = '';
      
      // Check if it's an Axios error with response
      if (err && typeof err === 'object') {
        // Handle Redux unwrap() errors that may contain response data
        const response = (err as any)?.response?.data;
        if (response?.message) {
          const message = response.message.toLowerCase();
          // Check for phone number conflicts specifically
          if (message.includes('phone') && (message.includes('already') || message.includes('in use') || message.includes('registered'))) {
            errorMessage = t('auth.phoneAlreadyRegistered');
          }
        } else if ((err as any)?.message) {
          // Fallback to error message if no response data
          const message = (err as any).message.toLowerCase();
          if (message.includes('phone') && (message.includes('already') || message.includes('in use') || message.includes('registered'))) {
            errorMessage = t('auth.phoneAlreadyRegistered');
          }
        }
      }
      
      // Only set error if we found a phone already registered error
      if (errorMessage) {
        setPhoneError(errorMessage);
      }
    }
  };

  const handleVerifyCode = async () => {
    const codeValidationError = validateCode(verificationCode);
    if (codeValidationError || !userIdToVerify) {
      setCodeError(codeValidationError || t('auth.userIdMissing'));
      return;
    }
    setCodeError('');
    
    // Get the final name values (from editable fields or tempOauthInfo)
    const finalFirstName = editableFirstName.trim() || tempOauthInfo?.firstName || '';
    const finalLastName = editableLastName.trim() || tempOauthInfo?.lastName || '';
    
    try {
      await dispatch(verifyPhoneOauth({ 
        userId: userIdToVerify, 
        code: verificationCode,
        firstName: finalFirstName,
        lastName: finalLastName
      }));
    } catch (err) {
      
      // Handle specific error messages from backend and translate them
      const errorMsg = err.message || '';
      const lowerMsg = errorMsg.toLowerCase();
      let errorMessage = t('notifications.invalidVerificationCodeCheck');
      
      if (lowerMsg.includes('invalid verification code') || lowerMsg.includes('invalid phone verification code')) {
        errorMessage = t('notifications.invalidVerificationCodeCheck');
      } else if (lowerMsg.includes('expired')) {
        errorMessage = t('notifications.verificationCodeExpired');
      } else if (lowerMsg.includes('user not found') || lowerMsg.includes('no verification code found')) {
        errorMessage = t('notifications.noVerificationCodeFound');
      } else if (lowerMsg.includes('already verified')) {
        errorMessage = t('auth.phoneAlreadyVerified') || 'Phone number already verified';
      } else if (errorMsg) {
        // Check if it's already a translated message or use original
        errorMessage = errorMsg;
      }
      
      setCodeError(errorMessage);
      
      // Note: We keep status as 'failed' but still show the verification form
      // by checking for both 'verificationPending' and 'failed' status in the render
    }
  };

  const handleResendCode = async () => {
    const phoneToResend = user?.phone || phone;
    
    if (!userIdToVerify) {
      setCodeError(t('auth.userIdMissing'));
      return;
    }
    
    // Clear any previous code errors when resending
    setCodeError('');
    
    // Validate phone number if we have it
    if (phoneToResend) {
      const phoneValidation = validatePhoneNumber(phoneToResend);
      if (!phoneValidation.isValid) {
        setCodeError(phoneValidation.error || t('validation.phone'));
        return;
      }
    }
    
    try {
      await dispatch(resendVerificationCode({ 
        userId: userIdToVerify, 
        phone: phoneToResend ? validatePhoneNumber(phoneToResend).normalized : phoneToResend 
      })).unwrap();
      // Clear any previous errors and reset verification code input
      setCodeError('');
      setVerificationCode('');
    } catch (err) {
      
      // Handle specific error messages from backend
      let errorMessage = t('auth.failedToResendCode');
      
      if (err.message) {
        if (err.message.includes('already verified')) {
          errorMessage = t('auth.phoneAlreadyVerified');
        } else if (err.message.includes('User not found')) {
          errorMessage = t('auth.accountNotFound');
        } else if (err.message.includes('Invalid phone number')) {
          errorMessage = t('validation.phone');
        } else if (err.message.includes('too many requests')) {
          errorMessage = t('auth.tooManyRequests');
        } else {
          errorMessage = err.message;
        }
      }
      
      setCodeError(errorMessage);
    }
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    setPhone(value);
    
    // Clear error when user starts typing
    if (phoneError) {
      setPhoneError('');
    }
    
    // Only validate if user has entered something
    if (value.trim()) {
      const phoneValidation = validatePhoneNumber(value);
      if (!phoneValidation.isValid) {
        setPhoneError(phoneValidation.error || t('validation.phone'));
      }
    }
  };

  const handleVerificationCodeChange = (e) => {
    const value = e.target.value;
    setVerificationCode(value);
    
    // Clear error when user starts typing
    if (codeError) {
      setCodeError('');
    }
    
    // Only validate if user has entered something
    if (value.trim()) {
      const codeValidationError = validateCode(value);
      if (codeValidationError) {
        setCodeError(codeValidationError);
      }
    }
  };

  const handleBack = () => {
    // Always allow going back, regardless of errors
    if (status === 'verificationPending' || status === 'failed' || status === 'awaitingPhoneNumber') {
      // Reset verification code state if we're in verification
      if (status === 'verificationPending' || status === 'failed') {
        setVerificationCode('');
        setCodeError('');
        // Set status back to awaitingPhoneNumber if we have OAuth info
        if (tempOauthInfo && userIdToVerify) {
          dispatch(setAwaitingPhoneNumber({
            userId: userIdToVerify,
            firstName: tempOauthInfo.firstName,
            lastName: tempOauthInfo.lastName,
            email: tempOauthInfo.email,
            provider: tempOauthInfo.provider
          }));
          return; // Don't navigate, just go back to phone input
        }
      }
      // Navigate back to signup page
      dispatch(resetAuthFlow());
      navigate('/signup');
    } else {
      // Fallback: navigate to signup
      navigate('/signup');
    }
  };

  if (status === 'succeeded') {
    const isProfessional = user?.role === 'professional';
    return (
      <div className="min-h-screen bg-white">
        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12">
          <div className="w-full max-w-[95%] sm:max-w-md md:max-w-lg lg:max-w-xl space-y-4 sm:space-y-6 md:space-y-8 p-4 sm:p-6 md:p-8 lg:p-10 bg-white rounded-xl sm:rounded-2xl shadow-lg transition-all duration-300">
            <div className="text-center space-y-2 sm:space-y-3">
              <div className="mx-auto mb-3 sm:mb-4 w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-rose-500 to-violet-500 rounded-full flex items-center justify-center">
                <Check className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight">
                {isProfessional ? t('auth.accountVerified') : t('auth.welcomeToTressMee')}
              </h1>
              <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-600 px-2">
                {isProfessional
                  ? t('auth.continueSettingUpProfile')
                  : t('auth.accountCreatedBrowseBook')}
              </p>
            </div>
            <div className="space-y-3 sm:space-y-4 max-w-md mx-auto">
              <Button
                onClick={() => navigate(isProfessional ? '/pro-dashboard' : '/')}
                className="w-full h-10 sm:h-11 md:h-12 text-sm sm:text-base text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90"
                style={{ backgroundColor: '#FF63E9' }}
              >
                {isProfessional ? t('auth.continueProfileSetup') : t('auth.exploreServices')}
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12">
        <div className="w-full max-w-[95%] sm:max-w-md md:max-w-lg lg:max-w-xl space-y-4 sm:space-y-6 md:space-y-8 p-4 sm:p-6 md:p-8 lg:p-10 bg-white rounded-xl sm:rounded-2xl shadow-lg transition-all duration-300">
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              handleBack();
            }} 
            className="flex items-center text-gray-700 hover:text-gray-900 transition-colors mb-2 sm:mb-4"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
            <span className="text-xs sm:text-sm font-medium">{t('common.back')}</span>
          </button>
          <div className="text-center space-y-2 sm:space-y-3">
            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight">
              {t('auth.verifyPhoneNumber')}
            </h1>
            <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-600 px-2">
              {status === 'awaitingPhoneNumber' 
                ? `${t('common.hi')} ${tempOauthInfo?.firstName || ''}! ${t('auth.addPhoneToComplete')}`
                : `${t('auth.weSentCodeToPhone')}${user?.phone ? ` (${user.phone})` : ''}.`}
            </p>
          </div>

          <div className="space-y-6 max-w-md mx-auto">
            {status === 'awaitingPhoneNumber' && tempOauthInfo && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-gray-600">{t('auth.firstName')}*</Label>
                      <Input 
                        value={editableFirstName} 
                        onChange={(e) => setEditableFirstName(e.target.value)}
                        disabled={!!tempOauthInfo.firstName && tempOauthInfo.firstName.trim() !== ''}
                        className="h-9 sm:h-10 bg-white rounded-lg border-gray-300" 
                        placeholder={t('auth.firstName') || 'First Name'}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-600">{t('auth.lastName')}</Label>
                      <Input 
                        value={editableLastName} 
                        onChange={(e) => setEditableLastName(e.target.value)}
                        disabled={!!tempOauthInfo.lastName && tempOauthInfo.lastName.trim() !== ''}
                        className="h-9 sm:h-10 bg-white rounded-lg border-gray-300" 
                        placeholder={t('auth.lastName') || 'Last Name'}
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-600">{t('auth.email')}</Label>
                    <Input value={tempOauthInfo.email} disabled className="h-9 sm:h-10 bg-white rounded-lg border-gray-300" />
                  </div>
                </div>
              </div>
            )}

            {status === 'awaitingPhoneNumber' && (
              <div className="space-y-3 sm:space-y-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="phone" className="text-xs sm:text-sm font-medium text-gray-700 block">
                    {t('auth.phone')}*
                  </Label>
                  <Input 
                    id="phone" 
                    name="phone" 
                    type="tel" 
                    value={phone} 
                    onChange={handlePhoneChange} 
                    className={`h-10 sm:h-11 md:h-12 text-sm sm:text-base border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${phoneError ? 'border-red-500' : ''}`}
                    placeholder="+1 (555) 123-4567" 
                  />
                  {phoneError && (
                    <div className="flex items-start space-x-2 text-xs sm:text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2 sm:p-3">
                      <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 flex-shrink-0" />
                      <p className="flex-1 break-words">{phoneError}</p>
                    </div>
                  )}
                </div>
                <Button 
                  onClick={handleSendCode} 
                  disabled={!!phoneError || !phone || isLoading} 
                  className="w-full h-10 sm:h-11 md:h-12 text-sm sm:text-base text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#FF63E9' }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3" />
                      <span className="hidden sm:inline">{t('auth.sendVerificationCode')}</span>
                      <span className="sm:hidden">{t('auth.sendCode') || 'Send Code'}</span>
                    </>
                  ) : (
                    t('auth.sendVerificationCode')
                  )}
                </Button>
              </div>
            )}

            {(status === 'verificationPending' || (status === 'failed' && userIdToVerify)) && (
              <div className="space-y-3 sm:space-y-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="verificationCode" className="text-xs sm:text-sm font-medium text-gray-700 block">
                    {t('auth.enter6DigitCode')}
                  </Label>
                  <Input 
                    id="verificationCode" 
                    type="text" 
                    maxLength={6} 
                    value={verificationCode} 
                    onChange={handleVerificationCodeChange} 
                    className={`text-center text-base sm:text-lg md:text-xl font-mono h-10 sm:h-11 md:h-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${codeError ? 'border-red-500' : ''}`}
                    placeholder="000000" 
                  />
                  {codeError && (
                    <div className="flex items-start space-x-2 text-xs sm:text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2 sm:p-3">
                      <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 flex-shrink-0" />
                      <p className="flex-1 break-words">{codeError}</p>
                    </div>
                  )}
                </div>
                <Button 
                  onClick={handleVerifyCode} 
                  disabled={verificationCode.length !== 6 || isLoading} 
                  className="w-full h-10 sm:h-11 md:h-12 text-sm sm:text-base text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#FF63E9' }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3" />
                      <span className="hidden sm:inline">{t('auth.verifyAndContinue')}</span>
                      <span className="sm:hidden">{t('auth.verify') || 'Verify'}</span>
                    </>
                  ) : (
                    t('auth.verifyAndContinue')
                  )}
                </Button>
                <div className="text-center">
                  <button 
                    onClick={handleResendCode} 
                    className="text-xs sm:text-sm font-medium underline text-gray-600 hover:text-pink-600 transition-colors"
                    style={{ color: '#FF63E9' }}
                    disabled={isLoading}
                  >
                    {t('auth.resendSMS')}
                  </button>
                </div>
              </div>
            )}

            {error && (() => {
              // Only show error if it's about phone already registered
              const errorLower = error.toLowerCase();
              if (errorLower.includes('phone') && (errorLower.includes('already') || errorLower.includes('in use') || errorLower.includes('registered'))) {
                return (
                  <div className="flex items-start space-x-2 text-xs sm:text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2 sm:p-3">
                    <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 flex-shrink-0" />
                    <p className="flex-1 break-words">{t('auth.phoneAlreadyRegistered')}</p>
                  </div>
                );
              }
              return null;
            })()}
          </div>
        </div>
      </main>
    </div>
  );
}