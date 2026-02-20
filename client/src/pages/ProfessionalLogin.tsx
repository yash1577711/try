import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, Link, useSearch } from "wouter";
import { loginUser, clearAuthError } from "@/app/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Facebook, Loader2, Mail } from "lucide-react";
import logoImage from "@assets/image_1752300703792.png";
import { FaFacebook, FaGoogle, FaApple } from "react-icons/fa";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ProfessionalLogin() {
  const dispatch = useDispatch();
  const [, navigate] = useLocation();
  const search = useSearch();
  const { status, error, isAuthenticated, user } = useSelector((state) => state.auth);
  const { t } = useLanguage();
  const isLoading = status === 'loading';

  // Parse URL parameters for returnUrl (ProtectedProRoute uses 'from' parameter)
  const urlParams = new URLSearchParams(search);
  const returnUrl = urlParams.get('from') || urlParams.get('returnUrl');

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [formErrors, setFormErrors] = useState({
    email: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Check for returnUrl first
      if (returnUrl) {
        const decodedReturnUrl = decodeURIComponent(returnUrl);
        // Validate that it's an internal path (security check)
        if (decodedReturnUrl.startsWith('/') && !decodedReturnUrl.startsWith('//')) {
          navigate(decodedReturnUrl);
          return;
        }
      }
      
      // Fallback to default redirects
      if (user.role === 'professional') {
        navigate('/pro-dashboard');
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, user, navigate, returnUrl]);

  const validateField = (name, value) => {
    switch (name) {
      case "email":
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? t('validation.emailInvalid') : "";
      case "password":
        return value.length < 6 ? t('validation.passwordMinLength') : "";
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

    dispatch(loginUser(formData));
  };

  const handleGoogleLogin = () => {
    const googleUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/login/google/professional');
    if (returnUrl) {
      googleUrl.searchParams.set('returnUrl', returnUrl);
    }
    window.location.href = googleUrl.toString();
  };

  const handleAppleLogin = () => {
    const appleUrl = new URL('https://tressme-backend-shwh.onrender.com/api/v1/auth/login/apple/professional');
    if (returnUrl) {
      appleUrl.searchParams.set('returnUrl', returnUrl);
    }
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
              {t('auth.professionalSignIn')}
            </h1>
            <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
              {t('auth.accessProAccount')}
            </p>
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
                <div className="relative">
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    placeholder={t('auth.enterProfessionalEmail')} 
                    value={formData.email} 
                    onChange={handleInputChange} 
                    className={`h-11 sm:h-12 pl-10 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.email ? 'border-red-500' : ''}`}
                    required 
                  />
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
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
                    className={`h-11 sm:h-12 pr-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.password ? 'border-red-500' : ''}`}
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
                    to="/forgot-password" 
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
                  t('auth.signInToProAccount')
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
                className="w-full h-11 sm:h-12 text-sm sm:text-base text-white hover:opacity-90 rounded-lg transition-all duration-200 flex items-center justify-center gap-3 font-medium"
                style={{ backgroundColor: '#000000' }}
              >
                <FaApple className="h-5 sm:h-6 w-5 sm:w-6 text-white" />
                {t('auth.continueWithApple')}
              </Button>
              {/* <Button 
                type="button" 
                onClick={handleFacebookLogin} 
                disabled={isLoading}
                className="w-full h-11 sm:h-12 text-sm sm:text-base text-white hover:opacity-90 rounded-lg transition-all duration-200 flex items-center justify-center gap-3 font-medium"
                style={{ backgroundColor: '#1877F2' }}
              >
                <FaFacebook className="h-5 sm:h-6 w-5 sm:w-6 text-white" />
                {t('auth.continueWithFacebook')}
              </Button> */}
            </div>

            <div className="text-center space-y-3 pt-4">
              <p className="text-sm text-gray-600">
                {t('auth.newToTressMeePro')}{' '}
                <Link 
                  to="/professional-signup" 
                  className="font-medium transition-colors hover:text-pink-600"
                  style={{ color: '#FF63E9' }}
                >
                  {t('auth.joinAsProfessional')}
                </Link>
              </p>
              <p className="text-xs text-gray-500">
                {t('auth.areYouClient')}{' '}
                <Link 
                  to="/login" 
                  className="font-medium text-gray-700 hover:text-gray-900 transition-colors underline"
                >
                  {t('auth.clientSignIn')}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}