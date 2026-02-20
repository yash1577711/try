import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, Link, useSearch } from "wouter";
import { loginUser, clearAuthError,resetAuthFlow } from "@/app/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import logoImage from "@assets/image_1752300703792.png";
import { FaFacebook, FaGoogle, FaApple } from "react-icons/fa";
import { Checkbox } from "@/components/ui/checkbox"; // Added missing import
import { useLanguage } from "@/contexts/LanguageContext";

export default function Login() {
  const dispatch = useDispatch();
  const [, navigate] = useLocation();
  const search = useSearch();
  const { t } = useLanguage();

  const { status, error, isAuthenticated } = useSelector((state) => state.auth);
  const isLoading = status === 'loading';

  // Parse URL parameters
  const urlParams = new URLSearchParams(search);
  const returnUrl = urlParams.get('returnUrl');
  const action = urlParams.get('action');
  const professionalId = urlParams.get('professionalId');
  const serviceId = urlParams.get('serviceId');
  const inspirationId = urlParams.get('inspirationId');

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [formErrors, setFormErrors] = useState({
    email: "",
    password: ""
  });
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    dispatch(clearAuthError());
    dispatch(resetAuthFlow());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      // Record any pending profile visits from localStorage
      const recordPendingVisits = async () => {
        const { recordPendingProfileVisits } = await import('@/utils/recordPendingProfileVisits');
        await recordPendingProfileVisits();
      };
      
      recordPendingVisits();

      // Handle like_inspiration action - automatically like the item after login
      if (action === 'like_inspiration' && inspirationId) {
        // Store the inspiration ID to like after redirect
        localStorage.setItem('pendingLikeInspirationId', inspirationId);
      }

      // Handle redirect based on action
      if (action === 'book' && professionalId && serviceId) {
        navigate(`/booking/${professionalId}/${serviceId}`);
      } else if (action === 'message' && professionalId) {
        navigate(`/chat`);
      } else if (action === 'view_profile' && professionalId) {
        // Redirect back to profile page after recording visit
        navigate(`/beauty-pro/${professionalId}`);
      } else if (action === 'like_inspiration' && returnUrl) {
        // Return to the inspiration page - the like will be handled by the page
        let decodedReturnUrl = decodeURIComponent(returnUrl);
        // Normalize - extract path from full URL if needed
        try {
          const url = new URL(decodedReturnUrl);
          decodedReturnUrl = url.pathname + url.search + url.hash;
        } catch (e) {
          // If it's not a valid URL, assume it's already a path
        }
        navigate(decodedReturnUrl);
      } else if (returnUrl) {
        let decodedReturnUrl = decodeURIComponent(returnUrl);
        // Normalize - extract path from full URL if needed
        try {
          const url = new URL(decodedReturnUrl);
          decodedReturnUrl = url.pathname + url.search + url.hash;
        } catch (e) {
          // If it's not a valid URL, assume it's already a path
        }
        navigate(decodedReturnUrl);
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, navigate, action, professionalId, serviceId, returnUrl, inspirationId]);

  const validateField = (name, value) => {
    switch (name) {
      case "email":
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? t('validation.emailInvalid') : "";
      case "password":
        if (value.length < 8) return t('validation.passwordMinLength');
        if (!/[A-Z]/.test(value)) return t('validation.passwordUppercase');
        if (!/[a-z]/.test(value)) return t('validation.passwordLowercase');
        if (!/\d/.test(value)) return t('validation.passwordNumber');
        if (!/[!@#$%^&*]/.test(value)) return t('validation.passwordSpecial');
        return "";
      default:
        return "";
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {
      email: validateField("email", formData.email),
      password: validateField("password", formData.password)
    };
    setFormErrors(errors);

    if (Object.values(errors).some(error => error)) {
      return;
    }
    
    // Include pendingProfileVisit if action is view_profile
    const loginData = { ...formData };
    if (action === 'view_profile' && professionalId) {
      loginData.pendingProfileVisit = professionalId;
    }
    
    dispatch(loginUser(loginData));
  };
  

  const handleGoogleLogin = () => {
    const googleUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/login/google/client');
    if (returnUrl) {
      // Ensure returnUrl is properly encoded
      googleUrl.searchParams.set('returnUrl', returnUrl);
      console.log('🔍 Frontend - Sending returnUrl to backend:', returnUrl);
    } else {
      console.log('⚠️ Frontend - No returnUrl found in URL params');
    }
    console.log('🔍 Frontend - Google OAuth URL:', googleUrl.toString());
    window.location.href = googleUrl.toString();
  };

  const handleAppleLogin = () => {
    const appleUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/login/apple/client');
    if (returnUrl) {
      appleUrl.searchParams.set('returnUrl', returnUrl);
      console.log('🔍 Frontend - Sending returnUrl to backend (Apple):', returnUrl);
    }
    console.log('🔍 Frontend - Apple OAuth URL:', appleUrl.toString());
    window.location.href = appleUrl.toString();
  };

  const handleFacebookLogin = () => {
    const facebookUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/facebook');
    if (returnUrl) {
      facebookUrl.searchParams.set('returnUrl', returnUrl);
    }
    window.location.href = facebookUrl.toString();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/">
            <img src={logoImage} alt="TressMee" className="h-20 w-auto mx-auto" />
          </Link>
        </div>
        <div className="bg-white rounded-lg border-0 space-y-6 sm:space-y-8 p-6 sm:p-8 lg:p-10 transition-all duration-300" style={{ 
            boxShadow: '-4px 4px 6px rgba(0, 0, 0, 0.1), 4px 4px 6px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.1)' // Shadows on left, right, and bottom
        }}>
          <div className="text-center space-y-3">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight">
              {t('auth.welcomeBack')}
            </h1>
            <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
              {t('auth.signInToAccount')}
            </p>
            {action && (
              <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800 text-sm">
                  {action === 'book' && t('auth.redirectToBook')}
                  {action === 'message' && t('auth.redirectToChat')}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label 
                  htmlFor="email" 
                  className="text-sm font-medium text-gray-700"
                >
                  {t('auth.email')}
                </Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  placeholder={t('auth.enterEmail')} 
                  value={formData.email} 
                  onChange={handleInputChange} 
                  className={`h-11 sm:h-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.email ? 'border-red-500' : ''}`}
                  required 
                />
                {formErrors.email && (
                  <p className="text-xs sm:text-sm text-red-600">{formErrors.email}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label 
                  htmlFor="password" 
                  className="text-sm font-medium text-gray-700"
                >
                  {t('auth.password')}
                </Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    name="password" 
                    type={showPassword ? "text" : "password"} 
                    placeholder={t('auth.enterPassword')} 
                    value={formData.password} 
                    onChange={handleInputChange} 
                    className={`h-11 sm:h-12 pr-10 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.password ? 'border-red-500' : ''}`}
                    required 
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="text-xs sm:text-sm text-red-600">{formErrors.password}</p>
                )}
              </div>
              <div className="flex items-center justify-between flex-row gap-4">
                <div className="flex items-center">
                  <Checkbox 
                    id="remember-me" 
                    checked={rememberMe} 
                    onCheckedChange={(checked) => setRememberMe(checked === true)} 
                    className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                  />
                  <label 
                    htmlFor="remember-me" 
                    className="ml-2 block text-sm text-gray-600"
                  >
                    {t('auth.rememberMe')}
                  </label>
                </div>
                <div className="text-sm">
                  <Link 
                    href="/forgot-password" 
                    className="text-gray-600 hover:text-pink-600 transition-colors"
                  >
                    {t('auth.forgotPassword')}
                  </Link>
                </div>
              </div>
              {error && status === 'failed' && (
                <p className="text-xs sm:text-sm text-red-600 text-center">{error}</p>
              )}
              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full h-11 sm:h-12 text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#FF63E9' }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-3" />
                    {t('auth.signingIn')}
                  </>
                ) : (
                  t('auth.signIn')
                )}
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-medium">{t('common.or')}</span>
              </div>
            </div>

            <div className="space-y-3 max-w-md mx-auto">
              <Button 
                type="button" 
                onClick={handleGoogleLogin} 
                disabled={isLoading}
                variant="outline"
                className="w-full h-12 flex items-center justify-center gap-3 px-4 bg-white font-bold text-base hover:bg-white"
                style={{ borderColor: '#FF63E9', color: '#FF63E9', borderWidth: '1px' }}
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {t('auth.continueWithGoogle')}
              </Button>
              <Button 
                type="button" 
                onClick={handleAppleLogin} 
                disabled={isLoading}
                className="w-full h-11 sm:h-12 text-white hover:opacity-90 transition-all duration-200 flex items-center justify-center gap-3 font-medium text-sm sm:text-base rounded-lg"
                style={{ backgroundColor: '#000000' }}
              >
                <FaApple className="h-5 sm:h-6 w-5 sm:w-6 text-white" />
                {t('auth.continueWithApple')}
              </Button>
              {/* <Button 
                type="button" 
                onClick={handleFacebookLogin} 
                disabled={isLoading}
                className="w-full h-11 sm:h-12 text-white hover:opacity-90 transition-all duration-200 flex items-center justify-center gap-3 font-medium text-sm sm:text-base rounded-lg"
                style={{ backgroundColor: '#1877F2' }}
              >
                <FaFacebook className="h-5 sm:h-6 w-5 sm:w-6 text-white" />
                {t('auth.continueWithFacebook')}
              </Button> */}
            </div>

            <div className="text-center space-y-3 pt-4">
              <p className="text-sm text-gray-600">
                {t('auth.newToTressMee')}{' '}
                <Link 
                  href="/signup" 
                  className="font-medium transition-colors hover:opacity-80"
                  style={{ color: '#FF63E9' }}
                >
                  {t('auth.createAccount')}
                </Link>
              </p>
              <p className="text-xs text-gray-500">
                {t('auth.areYouProfessional')}{' '}
                <Link 
                  href="/become-stylist" 
                  className="font-medium text-gray-700 hover:text-gray-900 transition-colors underline"
                >
                  {t('auth.joinAsPro')}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}