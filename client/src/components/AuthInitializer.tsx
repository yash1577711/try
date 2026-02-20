import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserProfile } from '@/app/slices/authSlice';

// This component's only job is to trigger the initial auth check.
// It doesn't render anything.
const AuthInitializer = () => {
    const dispatch = useDispatch();
    const token = useSelector(state => state.auth.token); // Assuming you persist the token

    useEffect(() => {
        // If a token exists (from localStorage, via redux-persist),
        // try to fetch the user profile.
        if (token) {
            dispatch(fetchUserProfile());
        }
        // If no token, the app will remain in the unauthenticated state.
    }, [dispatch, token]);

    return null; // This component renders nothing.
};

export default AuthInitializer;