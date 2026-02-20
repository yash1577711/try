import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
// ... other reducers

// Function to load state from localStorage
const loadState = () => {
  try {
    const serializedState = localStorage.getItem('authState');
    if (serializedState === null) {
      return undefined; // No state in storage
    }
    
    const persistedState = JSON.parse(serializedState);

    // --- THIS IS THE FIX ---
    // Return the persisted data, but FORCE transient states to reset.
    // However, preserve registration status and data if user is in signup flow (and not authenticated)
    const isInSignupFlow = !persistedState.isAuthenticated && 
                          persistedState.registrationData?.userId && 
                          persistedState.status && 
                          ['awaitingEmailVerification', 'awaitingPhone', 'awaitingPhoneVerification', 'awaitingDetails'].includes(persistedState.status);
    
    return {
      ...persistedState,
      // Only reset status to 'idle' if not in signup flow
      status: isInSignupFlow ? persistedState.status : (persistedState.isAuthenticated ? 'succeeded' : 'idle'),
      error: null,
      // Ensure isOnboardingComplete is properly restored
      isOnboardingComplete: persistedState.isOnboardingComplete || false,
      // Preserve registrationData if in signup flow, clear if authenticated
      registrationData: isInSignupFlow ? persistedState.registrationData : (persistedState.isAuthenticated ? { userId: null, email: null, phone: null, provider: null, firstName: null, lastName: null } : (persistedState.registrationData || { userId: null, email: null, phone: null, provider: null, firstName: null, lastName: null })),
    };
    // ----------------------

  } catch (err) {
    // If parsing fails, return undefined to use default initial state
    return undefined;
  }
};
// Function to save state to localStorage
const saveState = (state) => {
  try {
    // --- THIS IS THE FIX ---
    // Create a new object with only the fields you want to persist.
    const stateToPersist = {
      user: state.user,
      token: state.token,
      isAuthenticated: state.isAuthenticated,
      onboardingStep: state.onboardingStep,
      isOnboardingComplete: state.isOnboardingComplete, // Add this to persist onboarding completion status
      userIdToVerify: state.userIdToVerify, // This is useful if they refresh on the verify page
      // Persist registration data and status for signup flow
      registrationData: state.registrationData,
      status: state.status, // Persist status to restore signup step on reload
    };
    // ----------------------
    
    const serializedState = JSON.stringify(stateToPersist);
    localStorage.setItem('authState', serializedState);
  } catch {
    // ignore write errors
  }
};

const preloadedState = {
    auth: loadState()
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    // ...
  },
  preloadedState, // Load the persisted state
});

// Subscribe to store changes to save the auth state
store.subscribe(() => {
  saveState(store.getState().auth);
});