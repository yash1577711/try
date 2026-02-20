import React from 'react';
import { useSelector } from 'react-redux';
import { Redirect, useLocation } from 'wouter';

// This component wraps routes that require a user to be logged in,
// regardless of their role.
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, status } = useSelector((state) => state.auth);
    const [location] = useLocation();

    // While Redux is rehydrating or checking the token, show a loading state
    if (status === 'loading') {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-500"></div>
            </div>
        );
    }

    // If the check is complete and the user is NOT authenticated, redirect to login
    if (!isAuthenticated) {
        // Preserve the original path so the user can be redirected after login
        const returnUrl = location !== '/login' ? `?returnUrl=${encodeURIComponent(location)}` : '';
        return <Redirect to={`/login${returnUrl}`} />;
    }

    // If the user is authenticated, render the child component (the actual page)
    return <>{children}</>;
};

export default ProtectedRoute;