import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "wouter";
// @ts-ignore - authSlice is a JavaScript file
import { loginUser, clearAuthError, resetAuthFlow } from "@/app/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { FaFacebook, FaApple } from "react-icons/fa";
import { useLanguage } from "@/contexts/LanguageContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  returnUrl?: string;
  action?: string;
  professionalId?: string;
  serviceId?: string;
  inspirationId?: string;
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onSuccess,
  returnUrl,
  action,
  professionalId,
  serviceId,
  inspirationId 
}: AuthModalProps) {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const { status, error, isAuthenticated } = useSelector((state: any) => state.auth);
  const isLoading = status === 'loading';

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [formErrors, setFormErrors] = useState({
    email: "",
    password: ""
  });

  useEffect(() => {
    if (isOpen) {
      dispatch(clearAuthError());
      dispatch(resetAuthFlow());
    }
  }, [isOpen, dispatch]);

  useEffect(() => {
    if (isAuthenticated && isOpen) {
      // Close modal and call success callback
      onClose();
      if (onSuccess) {
        onSuccess();
      }
    }
  }, [isAuthenticated, isOpen, onClose, onSuccess]);

  const validateField = (name: string, value: string) => {
    switch (name) {
      case "email":
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "Please enter a valid email" : "";
      case "password":
        if (value.length < 8) return "Password must be at least 8 characters";
        if (!/[A-Z]/.test(value)) return "Password must contain at least 1 uppercase letter";
        if (!/[a-z]/.test(value)) return "Password must contain at least 1 lowercase letter";
        if (!/\d/.test(value)) return "Password must contain at least 1 number";
        if (!/[!@#$%^&*]/.test(value)) return "Password must contain at least 1 special character (!@#$%^&*)";
        return "";
      default:
        return "";
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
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
    const currentUrl = returnUrl || window.location.href;
    const encodedReturnUrl = encodeURIComponent(currentUrl);
    const params = new URLSearchParams({
      returnUrl: encodedReturnUrl
    });
    if (action) params.set('action', action);
    if (professionalId) params.set('professionalId', professionalId);
    if (serviceId) params.set('serviceId', serviceId);
    if (inspirationId) params.set('inspirationId', inspirationId);
    
    window.location.href = `https://tressme-backend-shwh.onrender.com/api/v1/auth/login/google/client?${params.toString()}`;
  };

  const handleAppleLogin = () => {
    const currentUrl = returnUrl || window.location.href;
    const encodedReturnUrl = encodeURIComponent(currentUrl);
    const params = new URLSearchParams({
      returnUrl: encodedReturnUrl
    });
    if (action) params.set('action', action);
    if (professionalId) params.set('professionalId', professionalId);
    if (serviceId) params.set('serviceId', serviceId);
    if (inspirationId) params.set('inspirationId', inspirationId);
    
    window.location.href = `https://tressme-backend-shwh.onrender.com/api/v1/auth/login/apple/client?${params.toString()}`;
  };

  const handleFacebookLogin = () => {
    const currentUrl = returnUrl || window.location.href;
    const encodedReturnUrl = encodeURIComponent(currentUrl);
    const params = new URLSearchParams({
      returnUrl: encodedReturnUrl
    });
    if (action) params.set('action', action);
    if (professionalId) params.set('professionalId', professionalId);
    if (serviceId) params.set('serviceId', serviceId);
    if (inspirationId) params.set('inspirationId', inspirationId);
    
    window.location.href = `https://tressme-backend-shwh.onrender.com/api/v1/auth/facebook?${params.toString()}`;
  };

  const handleSignupClick = () => {
    onClose();
    // Navigate to signup with return URL
    const currentUrl = returnUrl || window.location.href;
    const encodedReturnUrl = encodeURIComponent(currentUrl);
    const params = new URLSearchParams({
      returnUrl: encodedReturnUrl
    });
    if (action) params.set('action', action);
    if (professionalId) params.set('professionalId', professionalId);
    if (serviceId) params.set('serviceId', serviceId);
    if (inspirationId) params.set('inspirationId', inspirationId);
    window.location.href = `/signup?${params.toString()}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center text-gray-900">
            Sign In
          </DialogTitle>
          <DialogDescription className="text-center pt-2 text-gray-600">
            Sign in to like and save your favorite styles
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleInputChange}
                className={`h-11 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${
                  formErrors.email ? 'border-red-500' : ''
                }`}
                required
              />
              {formErrors.email && (
                <p className="text-xs text-red-600">{formErrors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`h-11 pr-10 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${
                    formErrors.password ? 'border-red-500' : ''
                  }`}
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
                <p className="text-xs text-red-600">{formErrors.password}</p>
              )}
            </div>

            {error && status === 'failed' && (
              <p className="text-xs text-red-600 text-center">{error}</p>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#FF63E9' }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin h-5 w-5 mr-3" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500 font-medium">or</span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              variant="outline"
              className="w-full h-11 text-gray-700 bg-white border-gray-300 hover:bg-gray-50 hover:border-pink-300 transition-all duration-200 flex items-center justify-center gap-3 font-medium text-sm rounded-lg"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
            <Button
              type="button"
              onClick={handleAppleLogin}
              disabled={isLoading}
              className="w-full h-11 text-white hover:opacity-90 transition-all duration-200 flex items-center justify-center gap-3 font-medium text-sm rounded-lg"
              style={{ backgroundColor: '#000000' }}
            >
              <FaApple className="h-5 w-5 text-white" />
              {t('auth.continueWithApple')}
            </Button>
            {/* <Button
              type="button"
              onClick={handleFacebookLogin}
              disabled={isLoading}
              className="w-full h-11 text-white hover:opacity-90 transition-all duration-200 flex items-center justify-center gap-3 font-medium text-sm rounded-lg"
              style={{ backgroundColor: '#1877F2' }}
            >
              <FaFacebook className="h-5 w-5 text-white" />
              Continue with Facebook
            </Button> */}
          </div>

          <div className="text-center space-y-2 pt-2">
            <p className="text-sm text-gray-600">
              New to TressMee?{' '}
              <button
                onClick={handleSignupClick}
                className="font-medium transition-colors hover:opacity-80"
                style={{ color: '#FF63E9' }}
              >
                Create your account
              </button>
            </p>
            <Link
              href="/forgot-password"
              className="text-xs text-gray-500 hover:text-pink-600 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

