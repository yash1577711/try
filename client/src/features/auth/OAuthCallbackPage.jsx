import { useEffect } from 'react';
import { useLocation, useSearch } from 'wouter';
import { useDispatch } from 'react-redux';
import { setCredentials, setAwaitingPhoneNumber, fetchUserProfile } from '@/app/slices/authSlice';
import Loader from '@/components/Loader';
import { useLanguage } from '@/contexts/LanguageContext';

/**
 * This component is a "middleman" page that handles the redirect back from the server after a social login (Google/Facebook).
 * It is not meant to be seen by the user for more than a second.
 * Its sole purpose is to parse URL parameters, update the Redux state, and redirect the user.
 */
export default function OAuthCallbackPage() {
    const dispatch = useDispatch();
    const [, navigate] = useLocation();
    const search = useSearch(); // wouter hook to get query parameters from the URL
    const { t } = useLanguage();

    useEffect(() => {
        // Create a URLSearchParams object to easily read the query string
        const params = new URLSearchParams(search);
        
        // The backend tells us if the user is fully verified or not
        const isVerified = params.get('isVerified') === 'true';
        // Extract returnUrl from query parameters (passed by backend)
        const returnUrl = params.get('returnUrl');
        
        console.log('🔍 OAuthCallbackPage - isVerified:', isVerified);
        console.log('🔍 OAuthCallbackPage - returnUrl:', returnUrl);
        console.log('🔍 OAuthCallbackPage - All params:', Array.from(params.entries()));

        if (isVerified) {
            // --- SCENARIO 1: LOGIN SUCCESSFUL (User's phone was already verified) ---
            const accessToken = params.get('accessToken');

            if (accessToken) {
                // 1. Immediately dispatch an action to set the token in our Redux store.
                //    The Axios interceptor will now be able to use this token.
                dispatch(setCredentials({ accessToken }));
                const onboardingStep = params.get('onboardingStep'); // <-- GET THE STEP
                const isOnboardingComplete = params.get('isOnboardingComplete') === 'true'; // <-- GET THE ONBOARDING COMPLETION STATUS

                console.log('🔍 OAuthCallbackPage - Token set, fetching user profile...');
                console.log('🔍 OAuthCallbackPage - onboardingStep:', onboardingStep);
                console.log('🔍 OAuthCallbackPage - isOnboardingComplete:', isOnboardingComplete);

                // 2. Dispatch the async thunk to fetch the full user profile from the `/users/me` endpoint.
                //    The token is already set in Redux state, so the axios interceptor will use it.
                dispatch(fetchUserProfile({ 
                    onboardingStep: onboardingStep ? parseInt(onboardingStep) : null,
                    isOnboardingComplete: isOnboardingComplete
                }))
                    .unwrap() // `.unwrap()` is a Redux Toolkit feature that returns a promise which resolves on success or rejects on failure.
                    .then((userData) => {
                        console.log('✅ OAuthCallbackPage - User profile fetched successfully:', userData);
                        // 3. If fetchUserProfile succeeds, check for returnUrl first, then onboarding status
                        if (returnUrl) {
                            // Normalize returnUrl - extract path from full URL if needed
                            let decodedReturnUrl = decodeURIComponent(returnUrl);
                            
                            // If it's a full URL, extract just the path
                            try {
                                const url = new URL(decodedReturnUrl);
                                decodedReturnUrl = url.pathname + url.search + url.hash;
                            } catch (e) {
                                // If it's not a valid URL, assume it's already a path
                            }
                            
                            // Validate that it's an internal path (security check)
                            if (decodedReturnUrl.startsWith('/') && !decodedReturnUrl.startsWith('//')) {
                                console.log('✅ Navigating to returnUrl:', decodedReturnUrl);
                                navigate(decodedReturnUrl);
                                return;
                            } else {
                                console.log('⚠️ Invalid returnUrl format:', decodedReturnUrl);
                            }
                        }
                        
                        // Fallback to existing logic if no returnUrl or invalid returnUrl
                        if (userData.isOnboardingComplete) {
                            // User has completed onboarding, redirect to dashboard
                            navigate('/dashboard');
                        } else {
                            // User hasn't completed onboarding, redirect to onboarding
                            navigate('/onboarding');
                        }
                    })
                    .catch((error) => {
                        // 4. If fetchUserProfile fails (e.g., token is bad, server error), redirect back to the login page with an error.
                        console.error('❌ OAuthCallbackPage - Failed to fetch user profile:', error);
                        console.error('❌ OAuthCallbackPage - Error details:', error?.response?.data || error?.message || error);
                        navigate('/login?error=profile_fetch_failed');
                    });
            } else {
                // This is an edge case where the user is verified but no token was sent.
                navigate('/login?error=oauth_missing_token');
            }
        } else {
            // --- SCENARIO 2: SIGNUP / PHONE VERIFICATION REQUIRED ---
            const userId = params.get('userId');

            if (userId) {
                // 1. Collect all the user details the backend sent in the URL.
                const verificationData = {
                    userId: userId,
                    firstName: params.get('firstName'),
                    lastName: params.get('lastName'),
                    email: params.get('email'),
                };
                
                // 2. Store returnUrl in sessionStorage if present (for redirect after phone verification)
                if (returnUrl) {
                    // Normalize returnUrl - extract path from full URL if needed
                    let decodedReturnUrl = decodeURIComponent(returnUrl);
                    
                    // If it's a full URL, extract just the path
                    try {
                        const url = new URL(decodedReturnUrl);
                        decodedReturnUrl = url.pathname + url.search + url.hash;
                    } catch (e) {
                        // If it's not a valid URL, assume it's already a path
                    }
                    
                    // Validate that it's an internal path (security check)
                    if (decodedReturnUrl.startsWith('/') && !decodedReturnUrl.startsWith('//')) {
                        sessionStorage.setItem('signupReturnUrl', decodedReturnUrl);
                        console.log('✅ Stored returnUrl in sessionStorage:', decodedReturnUrl);
                    } else {
                        console.log('⚠️ Invalid returnUrl format for storage:', decodedReturnUrl);
                    }
                }
                
                // 3. Dispatch an action to put the app in a "verification pending" state,
                //    storing the user's ID and partial data.
                dispatch(setAwaitingPhoneNumber(verificationData));

                // 4. Redirect the user to the phone verification page to complete their signup.
                navigate('/verify-phone');
            } else {
                // This is an edge case where verification is required but no userId was sent.
                navigate('/login?error=oauth_failed');
            }
        }
    }, [dispatch, navigate, search]); // This effect runs only once when the component loads

    // Render a loading state while the logic in useEffect is processing.
    // The user will see this for a brief moment.
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <Loader 
                    size="lg" 
                    text={t('auth.finalizingLogin')} 
                />
            </div>
        </div>
    );
}