import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authApi from '../../api/authApi';
import userApi from '../../api/userApi';
import onboardingApi from '../../api/onboardingApi';

// ===================================================================
//                        INITIAL STATE
// ===================================================================

const initialState = {
    user: null,
    token: null,
    onboardingStep: null, 
    isOnboardingComplete: false,

    isAuthenticated: false,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed' | 'awaitingEmailVerification' | 'awaitingPhone' | 'awaitingPhoneVerification' | 'awaitingDetails'
    error: null,
    registrationData: {
        userId: null,
        email: null,
        phone: null,
        provider: null,
        firstName: null,
        lastName: null,
    }
};

// ===================================================================
//                        ASYNC THUNKS
// ===================================================================

// --- NEW ASYNC THUNKS FOR ONBOARDING ---
export const saveOnboardingStep1 = createAsyncThunk(
    'auth/saveStep1', 
    async (data, { rejectWithValue }) => { 
        try { 
            const res = await onboardingApi.saveStep1(data); 
            return res.data.data; 
        } catch(e) { 
            // Pass the full error object to preserve response data structure
            return rejectWithValue(e); 
        } 
    }
);

export const saveOnboardingStep2 = createAsyncThunk(
    'auth/saveStep2', 
    async (data, { rejectWithValue }) => { 
        try { 
            const res = await onboardingApi.saveStep2(data); 
            return res.data.data; 
        } catch(e) { 
            // Pass the full error object to preserve response data structure
            return rejectWithValue(e); 
        } 
    }
);

export const saveOnboardingStep3 = createAsyncThunk(
    'auth/saveStep3', 
    async (data, { rejectWithValue }) => { 
        try { 
            const res = await onboardingApi.saveStep3(data); 
            return res.data.data; 
        } catch(e) { 
            // Pass the full error object to preserve response data structure
            return rejectWithValue(e); 
        } 
    }
);

export const saveOnboardingStep4 = createAsyncThunk(
    'auth/saveStep4', 
    async (data, { rejectWithValue }) => { 
        try { 
            const res = await onboardingApi.saveStep4(data); 
            return res.data.data; 
        } catch(e) { 
            // Pass the full error object to preserve response data structure
            return rejectWithValue(e); 
        } 
    }
);

export const saveOnboardingStep5 = createAsyncThunk(
    'auth/saveStep5', 
    async (data, { rejectWithValue }) => { 
        try { 
            const res = await onboardingApi.saveStep5(data); 
            return res.data.data; 
        } catch(e) { 
            // Pass the full error object to preserve response data structure
            return rejectWithValue(e); 
        } 
    }
);

export const finalizeOnboarding = createAsyncThunk(
    'auth/finalizeOnboarding', 
    async (_, { rejectWithValue }) => { 
        try { 
            const res = await onboardingApi.finalizeOnboarding(); 
            return res.data.data; 
        } catch(e) { 
            // Pass the full error object to preserve response data structure
            return rejectWithValue(e); 
        } 
    }
);

// --- Multi-Step Email Registration Flow ---
export const startRegistration = createAsyncThunk('auth/startRegistration', async (data, { rejectWithValue }) => { 
    try { 
        const r = await authApi.startRegistration(data); 
        return { ...r.data.data, email: data.email }; 
    } catch (e) { 
        const errorMessage = e.response?.data?.message || e.message || 'Failed to start registration. Please try again.';
        return rejectWithValue(errorMessage); 
    } 
});
export const verifyEmail = createAsyncThunk('auth/verifyEmail', async (data, { rejectWithValue }) => { 
    try { 
        const r = await authApi.verifyEmail(data); 
        return r.data.data; 
    } catch (e) { 
        const errorMessage = e.response?.data?.message || e.message || 'Failed to verify email. Please try again.';
        return rejectWithValue(errorMessage); 
    } 
});
export const addPhoneAndSendSms = createAsyncThunk('auth/addPhoneAndSendSms', async (data, { rejectWithValue }) => { 
    try { 
        const r = await authApi.addPhoneAndSendSms(data); 
        return { ...r.data.data, phone: data.phone, registrationStep: 'details_pending' }; 
    } catch (e) { 
        const errorMessage = e.response?.data?.message || e.message || 'Failed to add phone number. Please try again.';
        return rejectWithValue(errorMessage); 
    } 
});
export const verifyPhone = createAsyncThunk('auth/verifyPhone', async (data, { rejectWithValue }) => { 
    try { 
        const r = await authApi.verifyPhone(data); 
        return r.data.data; 
    } catch (e) { 
        const errorMessage = e.response?.data?.message || e.message || 'Failed to verify phone number. Please try again.';
        return rejectWithValue(errorMessage); 
    } 
});
export const completeRegistration = createAsyncThunk('auth/completeRegistration', async (data, { rejectWithValue }) => { 
    try { 
        const r = await authApi.completeRegistration(data); 
        return r.data.data; 
    } catch (e) { 
        return rejectWithValue(e.response?.data || { message: e.message }); 
    } 
});

// --- OAuth Phone Step ---
export const addPhoneAndSendCode = createAsyncThunk('auth/addPhoneAndSendCode', async ({ userId, phone, firstName, lastName }, { rejectWithValue }) => { 
    try { 
        const response = await authApi.addPhoneToOauthUser({ userId, phone, firstName, lastName }); 
        return response.data; 
    } catch (error) { 
        if (error.response?.data) { 
            return rejectWithValue(error.response.data.message); 
        } 
        return rejectWithValue(error.message); 
    } 
});
// export const verifyPhoneForOauth = createAsyncThunk('auth/verifyPhoneForOauth', async ({ userId, code, phone, oauthInfo }, { dispatch, rejectWithValue }) => {
//   try {
//     // Verify phone number
//     const verifyResponse = await authApi.verifyPhoneOauth({ userId, code });
//     // Complete registration with OAuth details
//     const completeResponse = await authApi.completeRegistration({
//       userId,
//       phone,
//       firstName: oauthInfo.firstName,
//       lastName: oauthInfo.lastName,
//       email: oauthInfo.email,
//       provider: oauthInfo.provider,
//     });
//     return completeResponse.data.data; // Expect { user, accessToken }
//   } catch (error) {
//     if (error.response?.data) {
//       return rejectWithValue(error.response.data.message);
//     }
//     return rejectWithValue(error.message);
//   }
// });

export const verifyPhoneOauth = createAsyncThunk(
    'auth/verifyPhoneOauth',
    async ({ userId, code, firstName, lastName }, { rejectWithValue }) => {
        try {
            const response = await authApi.verifyPhoneOauth({ userId, code, firstName, lastName });
            // Backend should return { user, accessToken }
            return response.data; 
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);
// --- Standard Login & Profile ---
export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => { try { const r = await authApi.login(credentials); return r.data.data; } catch (e) { return rejectWithValue(e.response.data.message); } });
export const loginClient = createAsyncThunk('auth/loginClient', async (credentials, { rejectWithValue }) => {
    try {
        const response = await authApi.loginClient(credentials);
        return response.data.data; // Returns { user, accessToken, onboardingStep }
    } catch (error) {
        return rejectWithValue(error.response.data.message);
    }
});

export const loginProfessional = createAsyncThunk('auth/loginProfessional', async (credentials, { rejectWithValue }) => {
    try {
        const response = await authApi.loginProfessional(credentials);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.response.data.message);
    }
});

export const fetchUserProfile = createAsyncThunk(
    'auth/fetchUserProfile',
    async (initialData = {}, { rejectWithValue }) => {
        try {
            // This call to /users/me gets the main user object
            const response = await userApi.getCurrentUser();
            
            const { user, onboardingStep, isOnboardingComplete } = response.data.data;
            
            // We return a clean object. We prioritize the onboardingStep from the API
            // but can fall back to the one from the redirect if needed.
            const result = {
                ...user,
                onboardingStep,
                isOnboardingComplete
            };
            return result;
            // --- END OF FIX ---

        } catch (error) {
            return rejectWithValue(error.response.data.message);
        }
    }
);
// --- Role Management ---
export const switchRole = createAsyncThunk('auth/switchRole', async (newRole, { rejectWithValue }) => { try { const r = await userApi.switchActiveRole({ newRole }); return r.data.data; } catch (e) { return rejectWithValue(e); } });
export const becomePro = createAsyncThunk('auth/becomePro', async (_, { rejectWithValue }) => { try { const r = await userApi.becomeProfessional(); return r.data.data; } catch (e) { return rejectWithValue(e); } });

// --- Utilities ---
export const resendVerificationCode = createAsyncThunk('auth/resendCode', async (data, { rejectWithValue }) => { try { await authApi.resendCode(data); return; } catch (e) { return rejectWithValue(e.response.data.message); } });

// ===================================================================
//                        THE SLICE DEFINITION
// ===================================================================

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        resetAuthFlow: (state) => { state.status = 'idle'; state.error = null; state.registrationData = initialState.registrationData; },
        clearAuthError: (state) => { state.error = null; },
        logout: (state) => { Object.assign(state, initialState); },
        setOauthPhonePending: (state, action) => { state.status = 'awaitingPhone'; state.registrationData = { ...initialState.registrationData, ...action.payload }; },
        setCredentials: (state, action) => { state.token = action.payload.accessToken; },
        setAwaitingPhoneNumber: (state, action) => {
            state.status = 'awaitingPhoneNumber';
            state.userIdToVerify = action.payload.userId;
            state.tempOauthInfo = { // Using the name from your original component for consistency
                firstName: action.payload.firstName,
                lastName: action.payload.lastName,
                email: action.payload.email,
                provider: action.payload.provider,
            };
            state.isAuthenticated = false;
        },
        updateUserAvatar: (state, action) => {
            if (state.user) {
                state.user.avatar = action.payload;
            }
        },

    },
    extraReducers: (builder) => {
        const handlePending = (state) => { state.status = 'loading'; state.error = null; };
        const handleRejected = (state, action) => { state.status = 'failed'; state.error = action.payload; };
        const handleLoginSuccess = (state, action) => {
            state.status = 'succeeded';
            state.user = action.payload.user;
            state.token = action.payload.accessToken;
            state.isAuthenticated = true;
            state.onboardingStep = action.payload.onboardingStep; // <-- STORE THE STEP
            state.isOnboardingComplete = action.payload.isOnboardingComplete || false; // <-- STORE THE ONBOARDING COMPLETION STATUS
            state.registrationData = initialState.registrationData; // Clear any pending reg data
        };
         const handleOnboardingStepSuccess = (state, action) => {
            state.onboardingStep = action.payload.onboardingStep;
            state.error = null;
        };

               builder
            .addCase(saveOnboardingStep1.fulfilled, handleOnboardingStepSuccess)
            .addCase(saveOnboardingStep1.rejected, handleRejected)
            .addCase(saveOnboardingStep2.fulfilled, handleOnboardingStepSuccess)
            .addCase(saveOnboardingStep2.rejected, handleRejected)
            .addCase(saveOnboardingStep3.fulfilled, handleOnboardingStepSuccess)
            .addCase(saveOnboardingStep3.rejected, handleRejected)
            .addCase(saveOnboardingStep4.fulfilled, handleOnboardingStepSuccess)
            .addCase(saveOnboardingStep4.rejected, handleRejected)
            .addCase(saveOnboardingStep5.fulfilled, handleOnboardingStepSuccess)
            .addCase(saveOnboardingStep5.rejected, handleRejected)
            .addCase(finalizeOnboarding.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.isOnboardingComplete = action.payload.isOnboardingComplete;
                state.onboardingStep = action.payload.onboardingStep;
                state.user = action.payload.user;
                state.token = action.payload.accessToken;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(finalizeOnboarding.rejected, handleRejected);
        // --- Multi-step Registration Flow ---
        builder
            .addCase(startRegistration.pending, handlePending)
            .addCase(startRegistration.fulfilled, (state, action) => { state.status = 'awaitingEmailVerification'; state.registrationData.userId = action.payload.userId; state.registrationData.email = action.payload.email; })
            .addCase(startRegistration.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })
            .addCase(verifyEmail.pending, handlePending)
            .addCase(verifyEmail.fulfilled, (state) => { state.status = 'awaitingPhone'; })
            .addCase(verifyEmail.rejected, (state, action) => { state.status = 'awaitingEmailVerification'; state.error = action.payload; })
            .addCase(addPhoneAndSendSms.pending, handlePending)
            .addCase(addPhoneAndSendSms.fulfilled, (state, action) => { state.status = 'awaitingPhoneVerification'; state.registrationData.phone = action.payload.phone; })
            .addCase(addPhoneAndSendSms.rejected, (state, action) => { state.status = 'awaitingPhone'; state.error = action.payload; })
            .addCase(verifyPhone.pending, handlePending)
            .addCase(verifyPhone.fulfilled, (state) => { state.status = 'awaitingDetails'; })
            .addCase(verifyPhone.rejected, (state, action) => { state.status = 'awaitingPhoneVerification'; state.error = action.payload; })
            .addCase(completeRegistration.pending, handlePending)
            .addCase(completeRegistration.fulfilled, handleLoginSuccess)
            .addCase(completeRegistration.rejected, (state, action) => { state.status = 'awaitingDetails'; state.error = action.payload; })
            // .addCase(finalizeOnboarding.fulfilled, handleLoginSuccess);
  

        builder // --- Cases for Verification & Login ---
            .addCase(verifyPhoneOauth.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
             .addCase(verifyPhoneOauth.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload.data.user;
                state.token = action.payload.data.accessToken;
                state.isAuthenticated = true;
                state.userIdToVerify = null;
                state.pendingVerificationData = null; // <-- CLEAR PENDING DATA
            })
            .addCase(verifyPhoneOauth.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload.message || 'Invalid verification code.';
            })
        // --- OAuth Phone Step ---
        builder
            .addCase(addPhoneAndSendCode.pending, handlePending)
            .addCase(addPhoneAndSendCode.fulfilled, (state, action) => {
                state.status = 'verificationPending'; // This is the old single-step verify flow
                state.userIdToVerify = action.payload.data.userId;
            })
            .addCase(addPhoneAndSendCode.rejected, (state, action) => { state.status = 'awaitingPhoneNumber'; state.error = action.payload; });
            
        // --- Standard Login and Profile Fetch ---
        builder
            .addCase(loginUser.pending, handlePending)
            .addCase(loginUser.fulfilled, handleLoginSuccess)
            .addCase(loginUser.rejected, handleRejected)
            .addCase(fetchUserProfile.pending, (state) => { state.status = 'loading'; })
            .addCase(fetchUserProfile.fulfilled, (state, action) => { 
                state.user = action.payload; 
                state.isAuthenticated = true; 
                state.status = 'succeeded'; 
                state.onboardingStep = action.payload.onboardingStep;
                state.isOnboardingComplete = action.payload.isOnboardingComplete || false;
            })
            .addCase(fetchUserProfile.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; Object.assign(state, initialState); });
            
        // --- Role Management ---
        builder
            .addCase(switchRole.pending, (state) => { state.status = 'loading'; })
            .addCase(switchRole.fulfilled, (state, action) => { state.user = action.payload.user; state.token = action.payload.accessToken; state.status = 'succeeded'; })
            .addCase(switchRole.rejected, handleRejected)
            .addCase(becomePro.pending, handlePending)
            .addCase(becomePro.fulfilled, handleLoginSuccess)
            .addCase(becomePro.rejected, handleRejected);
            
        // --- Utilities ---
        builder
            .addCase(resendVerificationCode.pending, (state) => { state.status = 'loading'; state.error = null; })
            .addCase(resendVerificationCode.fulfilled, (state) => { state.status = state.status; /* Stay on the same verification page */ }) // Stay on the current verification step
            .addCase(resendVerificationCode.rejected, (state, action) => { state.error = action.payload; state.status = 'failed'; });
    },
});

export const { resetAuthFlow, setAwaitingPhoneNumber, clearAuthError, logout, setOauthPhonePending, setCredentials, updateUserAvatar } = authSlice.actions;
export default authSlice.reducer;