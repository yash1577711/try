import { useEffect, useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation } from 'wouter';
import { resetAuthFlow } from '@/app/slices/authSlice';
import { useClientSignupContext } from './ClientSignupContext';

export function useClientSignup() {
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
        isLoading,
        registrationData,
        isAuthenticated,
        returnUrl,
        setEmail,
        setPhone,
        setDetails,
        setAgreeToTerms,
        setAgreeToMarketing,
        setIsOptionsStep,
        setReferralCode,
        setReturnUrl,
    } = useClientSignupContext();

    const [isInitialized, setIsInitialized] = useState(false);

    // Save form data to sessionStorage
    const saveFormData = useCallback(() => {
        const formData = {
            email,
            phone,
            details,
            agreeToTerms,
            agreeToMarketing,
        };
        sessionStorage.setItem('signupFormData', JSON.stringify(formData));
    }, [email, phone, details, agreeToTerms, agreeToMarketing]);

    // Restore form data from sessionStorage
    const restoreFormData = () => {
        const savedData = sessionStorage.getItem('signupFormData');
        if (savedData) {
            try {
                const formData = JSON.parse(savedData);
                if (formData.email) setEmail(formData.email);
                if (formData.phone) setPhone(formData.phone);
                if (formData.details) setDetails(formData.details);
                if (formData.agreeToTerms !== undefined) setAgreeToTerms(formData.agreeToTerms);
                if (formData.agreeToMarketing !== undefined) setAgreeToMarketing(formData.agreeToMarketing);
            } catch (e) {
                console.error('Failed to restore form data:', e);
            }
        }
    };

    // Helper function to restore step from URL
    const restoreStepFromUrl = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const stepParam = urlParams.get('step');
        
        if (stepParam) {
            // Map URL step to component state
            if (stepParam === 'options') {
                setIsOptionsStep(true);
            } else if (stepParam === 'idle' || stepParam === 'awaitingEmailVerification' || 
                       stepParam === 'awaitingPhone' || stepParam === 'awaitingPhoneVerification' || 
                       stepParam === 'awaitingDetails') {
                setIsOptionsStep(false);
                // Restore form data when restoring step
                restoreFormData();
            }
        }
    };

    // Initialize on mount
    useEffect(() => {
        // Only run initialization once on mount
        if (isInitialized) return;
        
        // Extract referral code and returnUrl from URL query parameters
        const urlParams = new URLSearchParams(window.location.search);
        const refCode = urlParams.get('ref');
        const returnUrlParam = urlParams.get('returnUrl');
        const stepParam = urlParams.get('step');
        
        // Check if we have persisted registrationData in Redux (from localStorage)
        // This means user was in the middle of signup and reloaded the page
        const hasPersistedRegistration = registrationData?.userId && 
                                         authStatus && 
                                         ['awaitingEmailVerification', 'awaitingPhone', 'awaitingPhoneVerification', 'awaitingDetails'].includes(authStatus);
        
        if (hasPersistedRegistration) {
            // User is in the middle of signup - restore their step
            setIsOptionsStep(false);
            restoreFormData();
            
            // Update URL to match the persisted step if URL doesn't have step param
            if (!stepParam) {
                const urlParams = new URLSearchParams(window.location.search);
                urlParams.set('step', authStatus);
                const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
                window.history.replaceState({}, '', newUrl);
            }
        } else if (stepParam) {
            // Restore step from URL if present
            restoreStepFromUrl();
        } else {
            // Only reset auth flow if no step in URL and no persisted registration (fresh visit)
            dispatch(resetAuthFlow());
        }
        
        // Check for referral code in URL first, then localStorage
        const code = refCode || localStorage.getItem('referralCode');
        
        if (code) {
            setReferralCode(code);
            // Store in localStorage for persistence
            localStorage.setItem('referralCode', code);
        }

        // Extract and store returnUrl
        if (returnUrlParam) {
            const decodedReturnUrl = decodeURIComponent(returnUrlParam);
            setReturnUrl(decodedReturnUrl);
            // Store in sessionStorage to persist through multi-step signup flow
            sessionStorage.setItem('signupReturnUrl', decodedReturnUrl);
        } else {
            // Check sessionStorage for returnUrl (in case of page refresh)
            const storedReturnUrl = sessionStorage.getItem('signupReturnUrl');
            if (storedReturnUrl) {
                setReturnUrl(storedReturnUrl);
            }
        }
        
        setIsInitialized(true);
    }, [dispatch, isInitialized, setIsOptionsStep, setReferralCode, setReturnUrl, setEmail, setPhone, setDetails, setAgreeToTerms, setAgreeToMarketing, registrationData, authStatus]);

    // Handle authentication redirect
    useEffect(() => {
        if (isAuthenticated) {
            // Get returnUrl from state or sessionStorage
            const urlToRedirect = returnUrl || sessionStorage.getItem('signupReturnUrl');
            if (urlToRedirect) {
                // Validate that it's an internal path (security check)
                if (urlToRedirect.startsWith('/') && !urlToRedirect.startsWith('//')) {
                    sessionStorage.removeItem('signupReturnUrl');
                    navigate(urlToRedirect);
                } else {
                    navigate('/');
                }
            } else {
                navigate('/');
            }
        }
    }, [isAuthenticated, navigate, returnUrl]);

    // Save form data whenever it changes
    useEffect(() => {
        if (!isOptionsStep && (email || phone || details.firstName || details.lastName)) {
            saveFormData();
        }
    }, [email, phone, details, agreeToTerms, agreeToMarketing, isOptionsStep, saveFormData]);

    // Update URL when step changes (but only for valid, stable steps)
    useEffect(() => {
        // Valid steps that can be in the URL
        const validSteps = ['options', 'idle', 'awaitingEmailVerification', 'awaitingPhone', 'awaitingPhoneVerification', 'awaitingDetails'];
        
        // Don't update URL while loading or if authStatus is invalid
        if (isLoading) return;
        
        // Determine effective auth status - use registrationData to infer step if authStatus hasn't updated yet
        const effectiveAuthStatus = registrationData?.userId && authStatus !== 'awaitingPhone' && authStatus !== 'awaitingPhoneVerification' && authStatus !== 'awaitingDetails'
            ? 'awaitingEmailVerification'
            : authStatus;
        
        // Calculate current step
        let currentStep: string;
        if (isOptionsStep) {
            currentStep = 'options';
        } else if (effectiveAuthStatus === 'failed') {
            currentStep = 'idle';
        } else if (effectiveAuthStatus && validSteps.includes(effectiveAuthStatus)) {
            currentStep = effectiveAuthStatus;
        } else {
            // Don't update URL if authStatus is invalid, undefined, or not in valid steps
            // This prevents setting invalid steps like "loading" or undefined states
            return;
        }
        
        const urlParams = new URLSearchParams(window.location.search);
        const currentStepParam = urlParams.get('step');
        
        // Only update URL if step has actually changed
        if (currentStepParam !== currentStep) {
            urlParams.set('step', currentStep);
            
            // Preserve other query parameters (ref, returnUrl, etc.)
            const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
            window.history.replaceState({}, '', newUrl);
        }
    }, [isOptionsStep, authStatus, isLoading, registrationData]);

    // Clear form data and registration state on successful signup
    useEffect(() => {
        if (isAuthenticated) {
            sessionStorage.removeItem('signupFormData');
            // Clear registration data from localStorage (handled by Redux, but ensure it's cleared)
            // The Redux store will handle clearing registrationData on successful login
        }
    }, [isAuthenticated]);

    return {
        isInitialized,
    };
}

