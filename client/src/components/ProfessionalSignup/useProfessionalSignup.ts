import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation } from 'wouter';
import { resetAuthFlow } from '@/app/slices/authSlice';
import { useProfessionalSignupContext } from './ProfessionalSignupContext';

export function useProfessionalSignup() {
    const dispatch = useDispatch();
    const [, navigate] = useLocation();
    const {
        email,
        phone,
        details,
        agreeToTerms,
        agreeToMarketing,
        isOptionsStep,
        authStatus,
        registrationData,
        isAuthenticated,
        returnUrl,
        setEmail,
        setPhone,
        setDetails,
        setAgreeToTerms,
        setAgreeToMarketing,
        setIsOptionsStep,
        setForcePhoneInputStep,
        setReferralCode,
        setReturnUrl,
        setEmailError,
        setFormErrors,
        setSuccessMessage,
        setOtp,
        setPasswordRules,
        setPasswordStrength,
        setResendCooldown,
    } = useProfessionalSignupContext();

    // Initialize on mount - extract referral code and returnUrl from URL
    useEffect(() => {
        // Extract referral code and returnUrl from URL query parameters
        const urlParams = new URLSearchParams(window.location.search);
        const refCode = urlParams.get('ref');
        const returnUrlParam = urlParams.get('returnUrl');
        
        // Check for referral code in URL first, then localStorage
        const code = refCode || localStorage.getItem('proReferralCode');
        
        if (code) {
            setReferralCode(code);
            // Store in localStorage for persistence
            localStorage.setItem('proReferralCode', code);
        }

        // Extract and store returnUrl
        if (returnUrlParam) {
            const decodedReturnUrl = decodeURIComponent(returnUrlParam);
            setReturnUrl(decodedReturnUrl);
            // Store in sessionStorage to persist through multi-step signup flow
            sessionStorage.setItem('proSignupReturnUrl', decodedReturnUrl);
        } else {
            // Check sessionStorage for returnUrl (in case of page refresh)
            const storedReturnUrl = sessionStorage.getItem('proSignupReturnUrl');
            if (storedReturnUrl) {
                setReturnUrl(storedReturnUrl);
            }
        }
    }, [setReferralCode, setReturnUrl]);

    // Reset auth flow ONLY on actual page reload (when there's no registrationData but status is set)
    // This prevents staying on verification step after page reload, but allows normal flow
    useEffect(() => {
        // Only reset if:
        // 1. User is not authenticated
        // 2. We're in a verification state
        // 3. BUT there's no registrationData (meaning it's a fresh page load, not active flow)
        if (!isAuthenticated && 
            (authStatus === 'awaitingEmailVerification' || 
             authStatus === 'awaitingPhone' || 
             authStatus === 'awaitingPhoneVerification' || 
             authStatus === 'awaitingDetails') &&
            !registrationData?.userId) {
            // This is a page reload with stale state - reset it
            dispatch(resetAuthFlow());
            setEmail('');
            setPhone('');
            setOtp('');
            setDetails({ firstName: '', lastName: '', password: '', confirmPassword: '' });
            setAgreeToTerms(false);
            setAgreeToMarketing(false);
            setIsOptionsStep(true);
            setForcePhoneInputStep(false);
            setSuccessMessage('');
            setEmailError('');
            setFormErrors({ firstName: '', lastName: '', password: '', confirmPassword: '', terms: '', phone: '' });
            setPasswordRules({ minLength: false, uppercase: false, lowercase: false, number: false, specialChar: false });
            setPasswordStrength('');
            setResendCooldown(0);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Only run on mount

    // Handle authentication redirect
    useEffect(() => {
        if (isAuthenticated) {
            // Get returnUrl from state or sessionStorage
            const urlToRedirect = returnUrl || sessionStorage.getItem('proSignupReturnUrl');
            if (urlToRedirect) {
                // Validate that it's an internal path (security check)
                if (urlToRedirect.startsWith('/') && !urlToRedirect.startsWith('//')) {
                    sessionStorage.removeItem('proSignupReturnUrl');
                    navigate(urlToRedirect);
                } else {
                    navigate('/dashboard');
                }
            } else {
                navigate('/dashboard');
            }
        }
    }, [isAuthenticated, navigate, returnUrl]);
}

