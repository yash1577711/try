import { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'wouter';
// @ts-ignore
import {
    startRegistration,
    verifyEmail,
    addPhoneAndSendSms,
    verifyPhone,
    completeRegistration,
    resetAuthFlow,
} from '@/app/slices/authSlice';
import { validatePhoneNumber, formatPhoneNumberForDisplay } from '@/utils/phoneUtils';
import { useLanguage } from '@/contexts/LanguageContext';

// Define a type for your Redux auth state slice for better type safety
interface AuthState {
    auth: {
        status: 'idle' | 'failed' | 'awaitingEmailVerification' | 'awaitingPhone' | 'awaitingPhoneVerification' | 'awaitingDetails' | 'succeeded';
        error: string | null;
        registrationData: { userId: string; email: string };
        isAuthenticated: boolean;
    };
}

interface ProfessionalSignupContextType {
    // Form state
    email: string;
    setEmail: (email: string) => void;
    phone: string;
    setPhone: (phone: string) => void;
    otp: string;
    setOtp: (otp: string) => void;
    details: {
        firstName: string;
        lastName: string;
        password: string;
        confirmPassword: string;
    };
    setDetails: React.Dispatch<React.SetStateAction<{
        firstName: string;
        lastName: string;
        password: string;
        confirmPassword: string;
    }>>;
    agreeToTerms: boolean;
    setAgreeToTerms: (agree: boolean) => void;
    agreeToMarketing: boolean;
    setAgreeToMarketing: (agree: boolean) => void;
    
    // UI state
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    successMessage: string;
    setSuccessMessage: (message: string) => void;
    emailError: string;
    setEmailError: (error: string) => void;
    formErrors: {
        firstName: string;
        lastName: string;
        password: string;
        confirmPassword: string;
        terms: string;
        phone: string;
    };
    setFormErrors: React.Dispatch<React.SetStateAction<{
        firstName: string;
        lastName: string;
        password: string;
        confirmPassword: string;
        terms: string;
        phone: string;
    }>>;
    passwordRules: {
        minLength: boolean;
        uppercase: boolean;
        lowercase: boolean;
        number: boolean;
        specialChar: boolean;
    };
    setPasswordRules: React.Dispatch<React.SetStateAction<{
        minLength: boolean;
        uppercase: boolean;
        lowercase: boolean;
        number: boolean;
        specialChar: boolean;
    }>>;
    passwordStrength: 'Weak' | 'Medium' | 'Strong' | '';
    setPasswordStrength: (strength: 'Weak' | 'Medium' | 'Strong' | '') => void;
    resendCooldown: number;
    setResendCooldown: (cooldown: number) => void;
    showPassword: boolean;
    setShowPassword: (show: boolean) => void;
    showConfirmPassword: boolean;
    setShowConfirmPassword: (show: boolean) => void;
    
    // Redux state
    authStatus: 'idle' | 'failed' | 'awaitingEmailVerification' | 'awaitingPhone' | 'awaitingPhoneVerification' | 'awaitingDetails' | 'succeeded';
    registrationData: { userId: string; email: string } | null;
    authError: string | null;
    isAuthenticated: boolean;
    
    // Navigation state
    isOptionsStep: boolean;
    setIsOptionsStep: (isOptions: boolean) => void;
    forcePhoneInputStep: boolean;
    setForcePhoneInputStep: (force: boolean) => void;
    referralCode: string | null;
    setReferralCode: (code: string | null) => void;
    returnUrl: string | null;
    setReturnUrl: (url: string | null) => void;
    
    // Handlers
    handleEmailSubmit: (e: React.FormEvent) => Promise<void>;
    handleVerifyEmailSubmit: (e: React.FormEvent) => Promise<void>;
    handleResendEmail: () => Promise<void>;
    handlePhoneSubmit: (e: React.FormEvent) => Promise<void>;
    handleVerifyPhoneSubmit: (e: React.FormEvent) => Promise<void>;
    handleResendSMS: () => Promise<void>;
    handleDetailsSubmit: (e: React.FormEvent) => Promise<void>;
    handleGoogleSignup: () => void;
    handleAppleSignup: () => void;
    handleBack: () => void;
    
    // Validation functions
    validateEmail: (value: string) => string;
    validateField: (name: keyof { firstName: string; lastName: string; password: string; confirmPassword: string } | 'phone', value: string) => string;
    updatePasswordValidationUI: (password: string) => void;
    allRulesMet: () => boolean;
    translateErrorMessage: (errorMsg: string) => string;
    
    // Utilities
    formatPhoneNumberForDisplay: (phone: string) => string;
    
    // Translation
    t: (key: string) => string;
}

const ProfessionalSignupContext = createContext<ProfessionalSignupContextType | undefined>(undefined);

export function ProfessionalSignupProvider({ children }: { children: ReactNode }) {
    const dispatch = useDispatch();
    const [, navigate] = useLocation();
    const { status: authStatus, error: authError, registrationData, isAuthenticated } = useSelector(
        (state: AuthState) => state.auth
    );
    const { t } = useLanguage();

    // Form state
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [details, setDetails] = useState({
        firstName: '',
        lastName: '',
        password: '',
        confirmPassword: '',
    });
    const [agreeToTerms, setAgreeToTerms] = useState(false);
    const [agreeToMarketing, setAgreeToMarketing] = useState(false);
    
    // UI state
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [emailError, setEmailError] = useState('');
    const [formErrors, setFormErrors] = useState({
        firstName: '',
        lastName: '',
        password: '',
        confirmPassword: '',
        terms: '',
        phone: '',
    });
    const [passwordRules, setPasswordRules] = useState({
        minLength: false,
        uppercase: false,
        lowercase: false,
        number: false,
        specialChar: false,
    });
    const [passwordStrength, setPasswordStrength] = useState<'Weak' | 'Medium' | 'Strong' | ''>('');
    const [resendCooldown, setResendCooldown] = useState(0);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    // Navigation state
    const [isOptionsStep, setIsOptionsStep] = useState(true);
    const [forcePhoneInputStep, setForcePhoneInputStep] = useState(false);
    const [referralCode, setReferralCode] = useState<string | null>(null);
    const [returnUrl, setReturnUrl] = useState<string | null>(null);

    // Auto-advance step when registrationData is set after email submission
    useEffect(() => {
        if (registrationData?.userId && authStatus === 'awaitingEmailVerification' && isOptionsStep) {
            setIsOptionsStep(false);
        }
    }, [registrationData?.userId, authStatus, isOptionsStep]);

    // Clear email error when entering phone step
    useEffect(() => {
        if (authStatus === 'awaitingPhone' && emailError) {
            setEmailError('');
        }
    }, [authStatus, emailError]);

    // Validation functions
    const validateEmail = (value: string) => {
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? t('validation.emailInvalid') : '';
    };

    const validateField = (name: keyof typeof details | 'phone', value: string) => {
        switch (name) {
            case 'firstName':
                return value.trim().length < 2 ? t('validation.firstNameMinLength') : '';
            case 'lastName':
                return value.trim().length < 2 ? t('validation.lastNameMinLength') : '';
            case 'password':
                if (value.length < 8) return t('validation.passwordMinLength');
                if (!/[A-Z]/.test(value)) return t('validation.passwordUppercase');
                if (!/[a-z]/.test(value)) return t('validation.passwordLowercase');
                if (!/\d/.test(value)) return t('validation.passwordNumber');
                if (!/[!@#$%^&*]/.test(value)) return t('validation.passwordSpecial');
                return '';
            case 'confirmPassword':
                return value !== details.password ? t('auth.passwordsDontMatch') : '';
            case 'phone':
                return value.trim().length < 10 ? t('validation.phone') : '';
            default:
                return '';
        }
    };

    const updatePasswordValidationUI = (password: string) => {
        const rules = {
            minLength: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            specialChar: /[!@#$%^&*]/.test(password),
        };
        setPasswordRules(rules);

        const metRules = Object.values(rules).filter(Boolean).length;
        if (password.length >= 12 && metRules >= 4) {
            setPasswordStrength('Strong');
        } else if (password.length >= 10 && metRules >= 3) {
            setPasswordStrength('Medium');
        } else if (password.length >= 8 && metRules >= 2) {
            setPasswordStrength('Weak');
        } else {
            setPasswordStrength('');
        }
    };

    const allRulesMet = () =>
        details.firstName.trim().length >= 2 &&
        details.lastName.trim().length >= 2 &&
        passwordRules.minLength &&
        passwordRules.uppercase &&
        passwordRules.lowercase &&
        passwordRules.number &&
        passwordRules.specialChar &&
        details.password === details.confirmPassword &&
        agreeToTerms;

    // Function to translate API error messages
    const translateErrorMessage = (errorMsg: string): string => {
        if (!errorMsg) return '';
        
        const lowerMsg = errorMsg.toLowerCase();
        
        // Check for common error patterns and translate them
        if (lowerMsg.includes('already registered') || lowerMsg.includes('already exists') || lowerMsg.includes('email already')) {
            return t('error.emailAlreadyRegistered');
        }
        if (lowerMsg.includes('invalid') && (lowerMsg.includes('code') || lowerMsg.includes('verification'))) {
            return t('notifications.invalidVerificationCodeCheck');
        }
        if (lowerMsg.includes('expired') && lowerMsg.includes('code')) {
            return t('notifications.verificationCodeExpired');
        }
        if (lowerMsg.includes('phone') && (lowerMsg.includes('already') || lowerMsg.includes('exists'))) {
            return t('error.phoneAlreadyRegistered');
        }
        if (lowerMsg.includes('phone number is required')) {
            return t('error.phoneNumberRequired');
        }
        if (lowerMsg.includes('phone number must be at least 10 digits')) {
            return t('error.phoneNumberMinDigits');
        }
        if (lowerMsg.includes('canadian phone number')) {
            return t('error.phoneNumberCanadianOnly');
        }
        if (lowerMsg.includes('invalid') && lowerMsg.includes('phone')) {
            return t('error.invalidPhoneNumber');
        }
        if (lowerMsg.includes('network') || lowerMsg.includes('connection')) {
            return t('error.networkError');
        }
        if (lowerMsg.includes('server error') || lowerMsg.includes('internal server')) {
            return t('error.serverError');
        }
        
        // If no translation found, return original message (it might already be translated or be a custom message)
        return errorMsg;
    };

    // Handlers
    const handleGoogleSignup = () => {
        const codeToUse = referralCode || localStorage.getItem('proReferralCode');
        const returnUrlToUse = returnUrl || sessionStorage.getItem('proSignupReturnUrl');
        const baseUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/google/professional');
        
        if (codeToUse) {
            baseUrl.searchParams.set('ref', codeToUse);
        }
        if (returnUrlToUse) {
            baseUrl.searchParams.set('returnUrl', returnUrlToUse);
        }
        
        window.location.href = baseUrl.toString();
    };

    const handleAppleSignup = () => {
        const codeToUse = referralCode || localStorage.getItem('proReferralCode');
        const returnUrlToUse = returnUrl || sessionStorage.getItem('proSignupReturnUrl');
        const baseUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/login/apple/professional');
        
        if (codeToUse) {
            baseUrl.searchParams.set('ref', codeToUse);
        }
        if (returnUrlToUse) {
            baseUrl.searchParams.set('returnUrl', returnUrlToUse);
        }
        
        window.location.href = baseUrl.toString();
    };

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const emailValidationError = validateEmail(email);
        setEmailError(emailValidationError);
        if (emailValidationError) return;
        setIsLoading(true);
        setSuccessMessage('');
        setEmailError(''); // Clear any previous errors
        try {
            await dispatch(startRegistration({ 
                email, 
                role: 'professional',
                referralCode: referralCode || undefined 
            })).unwrap();
            setSuccessMessage(t('auth.codeSentToEmail'));
            setResendCooldown(30);
            setIsOptionsStep(false); // Make sure we're not on options step
        } catch (err: any) {
            // Extract error message from the rejected action
            const errorMsg = err?.payload || err?.message || '';
            // Only set error if we have a meaningful message (not generic fallback)
            if (errorMsg && !errorMsg.includes('Failed to send verification code') && !errorMsg.includes('Failed to start registration')) {
                setEmailError(translateErrorMessage(errorMsg));
            } else if (authError && authError !== 'Failed to send verification code') {
                // Use authError from Redux state if available, and translate it
                setEmailError(translateErrorMessage(authError));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setSuccessMessage('');
        try {
            await dispatch(verifyEmail({ userId: registrationData!.userId, code: otp })).unwrap();
            setOtp('');
        } catch (err: any) {
            // Translate error message if available
            const errorMsg = err?.payload || err?.message || authError || '';
            if (errorMsg) {
                setEmailError(translateErrorMessage(errorMsg));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendEmail = async () => {
        if (resendCooldown > 0) return;
        setIsLoading(true);
        setSuccessMessage('');
        setEmailError('');
        try {
            await dispatch(startRegistration({ email: registrationData!.email, role: 'professional', activeRole: 'professional' })).unwrap();
            setSuccessMessage(t('auth.codeResentToEmail'));
            setResendCooldown(30);
        } catch (err: any) {
            // Translate error message if available
            const errorMsg = err?.payload || err?.message || authError || '';
            if (errorMsg && !errorMsg.includes('Failed to send verification code') && !errorMsg.includes('Failed to start registration')) {
                setEmailError(translateErrorMessage(errorMsg));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handlePhoneSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Clear any previous errors
        setEmailError('');
        setFormErrors((prev) => ({ ...prev, phone: '' }));
        
        // Validate and normalize phone number
        const phoneValidation = validatePhoneNumber(phone);
        if (!phoneValidation.isValid) {
            // Translate the error message from the validation function
            const rawError = phoneValidation.error || '';
            const errorMsg = rawError 
                ? translateErrorMessage(rawError) || t('error.invalidPhoneNumber')
                : t('error.invalidPhoneNumber');
            setFormErrors((prev) => ({ ...prev, phone: errorMsg }));
            return;
        }
        
        setIsLoading(true);
        setSuccessMessage('');
        setForcePhoneInputStep(false); // Reset the force flag when submitting phone
        try {
            await dispatch(addPhoneAndSendSms({ userId: registrationData!.userId, phone: phoneValidation.normalized })).unwrap();
            setSuccessMessage(t('auth.codeSentToPhone'));
            setResendCooldown(30);
        } catch (err: any) {
            // Translate error message if available
            // Don't use authError as fallback - it might contain stale email errors
            const errorMsg = err?.payload || err?.message || '';
            if (errorMsg) {
                // Only set phone error if it's actually a phone-related error
                // Filter out email-related errors that might be incorrectly returned
                const translatedError = translateErrorMessage(errorMsg);
                // If the error is about email, don't show it as a phone error
                const lowerError = translatedError.toLowerCase();
                if (lowerError.includes('email') || lowerError.includes('courriel') || lowerError.includes('already registered')) {
                    // This shouldn't happen, but if it does, show a generic phone error
                    setFormErrors((prev) => ({ ...prev, phone: t('error.invalidPhoneNumber') }));
                } else {
                    setFormErrors((prev) => ({ ...prev, phone: translatedError }));
                }
            } else {
                // If no specific error, show generic phone error
                setFormErrors((prev) => ({ ...prev, phone: t('error.invalidPhoneNumber') }));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyPhoneSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setSuccessMessage('');
        try {
            await dispatch(verifyPhone({ userId: registrationData!.userId, code: otp })).unwrap();
            setOtp('');
        } catch (err: any) {
            // Translate error message if available
            const errorMsg = err?.payload || err?.message || authError || '';
            if (errorMsg) {
                setFormErrors((prev) => ({ ...prev, phone: translateErrorMessage(errorMsg) }));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendSMS = async () => {
        if (resendCooldown > 0) return;
        setIsLoading(true);
        setSuccessMessage('');
        setFormErrors((prev) => ({ ...prev, phone: '' }));
        try {
            await dispatch(addPhoneAndSendSms({ userId: registrationData!.userId, phone })).unwrap();
            setSuccessMessage(t('auth.codeResentToPhone'));
            setResendCooldown(30);
        } catch (err: any) {
            // Translate error message if available
            const errorMsg = err?.payload || err?.message || authError || '';
            if (errorMsg) {
                setFormErrors((prev) => ({ ...prev, phone: translateErrorMessage(errorMsg) }));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleDetailsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const errors = {
            firstName: validateField('firstName', details.firstName),
            lastName: validateField('lastName', details.lastName),
            password: validateField('password', details.password),
            confirmPassword: validateField('confirmPassword', details.confirmPassword),
            terms: agreeToTerms ? '' : t('auth.agreeToTerms'),
            phone: '', // Clear phone error
        };
        setFormErrors(errors);

        if (Object.values(errors).some((error) => error)) {
            return;
        }

        setIsLoading(true);
        setSuccessMessage('');
        try {
            // Use referral code from state (which comes from URL or localStorage)
            const codeToUse = referralCode || localStorage.getItem('proReferralCode');
            await dispatch(
                completeRegistration({
                    userId: registrationData!.userId,
                    firstName: details.firstName,
                    lastName: details.lastName,
                    password: details.password,
                    role: 'professional',
                    agreeToMarketing,
                    referralCode: codeToUse || undefined, // Pass referral code if exists
                })
            ).unwrap();
            // Clear referral code from localStorage after use
            if (codeToUse) {
                localStorage.removeItem('proReferralCode');
                setReferralCode(null);
            }
        } catch (err: any) {
            // Translate error message if available
            const errorMsg = err?.payload || err?.message || authError || '';
            if (errorMsg) {
                // Set error to the first field that might be relevant, or show a general error
                if (errorMsg.toLowerCase().includes('password')) {
                    setFormErrors((prev) => ({ ...prev, password: translateErrorMessage(errorMsg) }));
                } else if (errorMsg.toLowerCase().includes('email')) {
                    setEmailError(translateErrorMessage(errorMsg));
                } else {
                    // General error - show in first name field as a catch-all
                    setFormErrors((prev) => ({ ...prev, firstName: translateErrorMessage(errorMsg) }));
                }
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        dispatch(resetAuthFlow());
        setEmail('');
        setPhone('');
        setOtp('');
        setDetails({ firstName: '', lastName: '', password: '', confirmPassword: '' });
        setAgreeToTerms(false);
        setAgreeToMarketing(false);
        setSuccessMessage('');
        setPasswordRules({ minLength: false, uppercase: false, lowercase: false, number: false, specialChar: false });
        setPasswordStrength('');
        setResendCooldown(0);
        setEmailError('');
        setFormErrors({ firstName: '', lastName: '', password: '', confirmPassword: '', terms: '', phone: '' });
    };

    // Handle resend cooldown timer
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (resendCooldown > 0) {
            timer = setInterval(() => {
                setResendCooldown((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [resendCooldown]);

    const value: ProfessionalSignupContextType = {
        // Form state
        email,
        setEmail,
        phone,
        setPhone,
        otp,
        setOtp,
        details,
        setDetails,
        agreeToTerms,
        setAgreeToTerms,
        agreeToMarketing,
        setAgreeToMarketing,
        
        // UI state
        isLoading,
        setIsLoading,
        successMessage,
        setSuccessMessage,
        emailError,
        setEmailError,
        formErrors,
        setFormErrors,
        passwordRules,
        setPasswordRules,
        passwordStrength,
        setPasswordStrength,
        resendCooldown,
        setResendCooldown,
        showPassword,
        setShowPassword,
        showConfirmPassword,
        setShowConfirmPassword,
        
        // Redux state
        authStatus,
        registrationData,
        authError,
        isAuthenticated,
        
        // Navigation state
        isOptionsStep,
        setIsOptionsStep,
        forcePhoneInputStep,
        setForcePhoneInputStep,
        referralCode,
        setReferralCode,
        returnUrl,
        setReturnUrl,
        
        // Handlers
        handleEmailSubmit,
        handleVerifyEmailSubmit,
        handleResendEmail,
        handlePhoneSubmit,
        handleVerifyPhoneSubmit,
        handleResendSMS,
        handleDetailsSubmit,
        handleGoogleSignup,
        handleAppleSignup,
        handleBack,
        
        // Validation functions
        validateEmail,
        validateField,
        updatePasswordValidationUI,
        allRulesMet,
        translateErrorMessage,
        
        // Utilities
        formatPhoneNumberForDisplay: formatPhoneNumberForDisplay,
        
        // Translation
        t,
    };

    return (
        <ProfessionalSignupContext.Provider value={value}>
            {children}
        </ProfessionalSignupContext.Provider>
    );
}

export function useProfessionalSignupContext() {
    const context = useContext(ProfessionalSignupContext);
    if (context === undefined) {
        throw new Error('useProfessionalSignupContext must be used within a ProfessionalSignupProvider');
    }
    return context;
}

