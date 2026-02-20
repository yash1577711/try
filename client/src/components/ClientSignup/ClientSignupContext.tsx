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

interface ClientSignupContextType {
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
    handleFacebookSignup: () => void;
    handleBack: () => void;
    handleStepBack: () => void;
    
    // Validation functions
    validateEmail: (value: string) => string;
    validateField: (name: keyof { firstName: string; lastName: string; password: string; confirmPassword: string } | 'phone', value: string) => string;
    updatePasswordValidationUI: (password: string) => void;
    allRulesMet: () => boolean;
    
    // Translation
    t: (key: string) => string;
}

const ClientSignupContext = createContext<ClientSignupContextType | undefined>(undefined);

export function ClientSignupProvider({ children }: { children: ReactNode }) {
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
    const [referralCode, setReferralCode] = useState<string | null>(null);
    const [returnUrl, setReturnUrl] = useState<string | null>(null);

    // Auto-advance step when registrationData is set after email submission
    useEffect(() => {
        if (registrationData?.userId && authStatus === 'awaitingEmailVerification' && isOptionsStep) {
            setIsOptionsStep(false);
        }
    }, [registrationData?.userId, authStatus, isOptionsStep, setIsOptionsStep]);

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

    // Handlers
    const handleGoogleSignup = () => {
        const codeToUse = referralCode || localStorage.getItem('referralCode');
        const returnUrlToUse = returnUrl || sessionStorage.getItem('signupReturnUrl');
        const baseUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/google');
        
        if (codeToUse) {
            baseUrl.searchParams.set('ref', codeToUse);
        }
        if (returnUrlToUse) {
            baseUrl.searchParams.set('returnUrl', returnUrlToUse);
        }
        
        window.location.href = baseUrl.toString();
    };

    const handleAppleSignup = () => {
        const codeToUse = referralCode || localStorage.getItem('referralCode');
        const returnUrlToUse = returnUrl || sessionStorage.getItem('signupReturnUrl');
        const baseUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/login/apple/client');
        
        if (codeToUse) {
            baseUrl.searchParams.set('ref', codeToUse);
        }
        if (returnUrlToUse) {
            baseUrl.searchParams.set('returnUrl', returnUrlToUse);
        }
        
        window.location.href = baseUrl.toString();
    };

    const handleFacebookSignup = () => {
        const returnUrlToUse = returnUrl || sessionStorage.getItem('signupReturnUrl');
        const facebookUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/facebook');
        if (returnUrlToUse) {
            facebookUrl.searchParams.set('returnUrl', returnUrlToUse);
        }
        window.location.href = facebookUrl.toString();
    };

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const emailValidationError = validateEmail(email);
        setEmailError(emailValidationError);
        if (emailValidationError) return;
        setIsLoading(true);
        setSuccessMessage('');
        try {
            await dispatch(startRegistration({ 
                email, 
                role: 'client',
                referralCode: referralCode || undefined 
            })).unwrap();
            setSuccessMessage(t('auth.codeSentToEmail'));
            setResendCooldown(30);
            // setIsOptionsStep(false) is now handled by useEffect when registrationData is set
        } catch (err) {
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
        } catch (err) { /* Error handled by Redux state */ } finally {
            setIsLoading(false);
        }
    };

    const handleResendEmail = async () => {
        if (resendCooldown > 0) return;
        setIsLoading(true);
        setSuccessMessage('');
        try {
            await dispatch(startRegistration({ email: registrationData!.email, role: 'client' })).unwrap();
            setSuccessMessage(t('auth.codeResentToEmail'));
            setResendCooldown(30);
        } catch (err) {
        } finally {
            setIsLoading(false);
        }
    };

    const handlePhoneSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validate and normalize phone number
        const phoneValidation = validatePhoneNumber(phone);
        if (!phoneValidation.isValid) {
            setFormErrors((prev) => ({ ...prev, phone: phoneValidation.error || t('auth.invalidPhone') }));
            return;
        }
        
        setIsLoading(true);
        setSuccessMessage('');
        try {
            await dispatch(addPhoneAndSendSms({ userId: registrationData!.userId, phone: phoneValidation.normalized })).unwrap();
            setSuccessMessage(t('auth.codeSentToPhone'));
            setResendCooldown(30);
        } catch (err) { /* Error handled by Redux state */ } finally {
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
        } catch (err) { /* Error handled by Redux state */ } finally {
            setIsLoading(false);
        }
    };

    const handleResendSMS = async () => {
        if (resendCooldown > 0) return;
        setIsLoading(true);
        setSuccessMessage('');
        try {
            await dispatch(addPhoneAndSendSms({ userId: registrationData!.userId, phone })).unwrap();
            setSuccessMessage(t('auth.codeResentToPhone'));
            setResendCooldown(30);
        } catch (err) {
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
            phone: '',
        };
        setFormErrors(errors);

        if (Object.values(errors).some((error) => error)) {
            return;
        }

        setIsLoading(true);
        setSuccessMessage('');
        try {
            // Use referral code from state (which comes from URL or localStorage)
            const codeToUse = referralCode || localStorage.getItem('referralCode');
            await dispatch(
                completeRegistration({
                    userId: registrationData!.userId,
                    firstName: details.firstName,
                    lastName: details.lastName,
                    password: details.password,
                    role: 'client',
                    agreeToMarketing,
                    referralCode: codeToUse || undefined, // Pass referral code if exists
                })
            ).unwrap();
            // Clear referral code from localStorage after use
            if (codeToUse) {
                localStorage.removeItem('referralCode');
                setReferralCode(null);
            }
        } catch (err) { /* Error handled by Redux state */ } finally {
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
        setIsOptionsStep(true);
    };

    const handleStepBack = () => {
        // Save email before any reset operations
        const savedEmail = email || registrationData?.email || '';
        
        if (authStatus === 'awaitingDetails') {
            // Clear details form
            setOtp('');
            setDetails({ firstName: '', lastName: '', password: '', confirmPassword: '' });
            setAgreeToTerms(false);
            setAgreeToMarketing(false);
            setFormErrors({ firstName: '', lastName: '', password: '', confirmPassword: '', terms: '', phone: '' });
            setPasswordRules({ minLength: false, uppercase: false, lowercase: false, number: false, specialChar: false });
            setPasswordStrength('');
            // Reset flow and restore email - user will need to re-verify phone
            dispatch(resetAuthFlow());
            if (savedEmail) {
                setEmail(savedEmail);
            }
        } else if (authStatus === 'awaitingPhoneVerification') {
            // Clear phone verification fields
            setOtp('');
            setPhone('');
            setFormErrors((prev) => ({ ...prev, phone: '' }));
            // Reset flow and restore email - user will need to re-verify email then phone
            dispatch(resetAuthFlow());
            if (savedEmail) {
                setEmail(savedEmail);
            }
        } else if (authStatus === 'awaitingPhone') {
            // Clear phone input
            setPhone('');
            setFormErrors((prev) => ({ ...prev, phone: '' }));
            setOtp('');
            // Reset flow and restore email - user will need to re-verify email
            dispatch(resetAuthFlow());
            if (savedEmail) {
                setEmail(savedEmail);
            }
        } else if (authStatus === 'awaitingEmailVerification') {
            // Go back to email input step
            setOtp('');
            setIsOptionsStep(false);
            // Reset auth flow but keep email
            dispatch(resetAuthFlow());
            if (savedEmail) {
                setEmail(savedEmail);
            }
        } else if (!isOptionsStep && (authStatus === 'idle' || authStatus === 'failed')) {
            // Go back to options step
            setIsOptionsStep(true);
            setEmail('');
            setEmailError('');
        }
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
    }, [resendCooldown, setResendCooldown]);

    const value: ClientSignupContextType = {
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
        handleFacebookSignup,
        handleBack,
        handleStepBack,
        
        // Validation functions
        validateEmail,
        validateField,
        updatePasswordValidationUI,
        allRulesMet,
        
        // Translation
        t,
    };

    return (
        <ClientSignupContext.Provider value={value}>
            {children}
        </ClientSignupContext.Provider>
    );
}

export function useClientSignupContext() {
    const context = useContext(ClientSignupContext);
    if (context === undefined) {
        throw new Error('useClientSignupContext must be used within a ClientSignupProvider');
    }
    return context;
}

