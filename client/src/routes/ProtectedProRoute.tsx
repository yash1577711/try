import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Redirect, useLocation } from 'wouter';
import { Loader2 } from 'lucide-react'; // Optional, for a better loading experience
import { fetchUserProfile } from '@/app/slices/authSlice';

const ProtectedProRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, user, status, isOnboardingComplete } = useSelector((state: any) => state.auth);
    const [location] = useLocation();
    const dispatch = useDispatch();

    // Fetch user profile if authenticated but missing onboarding status
    useEffect(() => {
        if (isAuthenticated && user && isOnboardingComplete === undefined) {
            dispatch(fetchUserProfile());
        }
    }, [isAuthenticated, user, isOnboardingComplete, dispatch]);

    // Show loading while auth state is being initialized
    if (status === 'loading' && !isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
            </div>
        );
    }

    // Show loading while fetching onboarding status
    if (isAuthenticated && isOnboardingComplete === undefined) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                <p className="ml-2 text-gray-600">Loading your profile...</p>
            </div>
        );
    }

    // 2. Handle Not Authenticated
    if (!isAuthenticated) {
        // Preserve the original path so the user can be redirected after login
        const from = location !== '/professional-login' ? `?from=${encodeURIComponent(location)}` : '';
        return <Redirect to={`/professional-login${from}`} />;
    }

    // 3. Handle Incorrect Role
    // Use `user.activeRole` if that's your definitive source, otherwise check roles array.
    if (user?.activeRole !== 'professional' && !user?.roles?.includes('professional')) {
        // Redirect non-professionals to the client dashboard or home page
        return <Redirect to="/" />;
    }

    // --- 4. NEW, SIMPLIFIED ONBOARDING LOGIC ---
    const isAtOnboardingWizard = location === '/onboarding';
    const isAtWelcomePage = location === '/free-plan-welcome';
    const isAtSubscriptionSelection = location === '/subscription-selection';
    
    // CASE A: Onboarding is NOT complete
    if (!isOnboardingComplete) {
        // If they are not at the wizard or welcome page, force them to onboarding.
        if (!isAtOnboardingWizard && !isAtWelcomePage) {
            return <Redirect to="/onboarding" />;
        }
    } 
    // CASE B: Onboarding IS complete
    else {
        // If they are fully onboarded and try to go back to the wizard or welcome page, send them to their dashboard.
        if (isAtOnboardingWizard || isAtWelcomePage) {
            return <Redirect to="/dashboard" />;
        }
        // Allow access to subscription selection for completed users
        if (isAtSubscriptionSelection) {
            // Grant access to subscription selection
            return <>{children}</>;
        }
    }
    // --- END OF NEW LOGIC ---

    // 5. Grant Access
    // If the code reaches this point, the user is a logged-in professional
    // who is on the correct page based on their onboarding status.
    return <>{children}</>;
};

export default ProtectedProRoute;