import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Loader2, CheckCircle, ArrowLeft } from "lucide-react";
import logoImage from "@assets/image_1752300703792.png";
import authApi from "../../api/authApi";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [, navigate] = useLocation();

  const validateEmail = (value) => {
    return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? t('auth.pleaseEnterValidEmail') : "";
  };

  const handleInputChange = (e) => {
    const { value } = e.target;
    setEmail(value);
    setEmailError(validateEmail(value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailValidationError = validateEmail(email);
    setEmailError(emailValidationError);

    if (emailValidationError) {
      return;
    }

    setStatus('loading');
    setError('');
    try {
      await authApi.forgotPassword({ email });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      // Check if it's a 404 error (user does not exist)
      if (err.response?.status === 404) {
        setError(t('auth.userDoesNotExist'));
      } else {
        setError(err.response?.data?.message || t('auth.errorOccurredPleaseTryAgain'));
      }
    }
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
          {status === 'success' ? (
            // --- SUCCESS VIEW ---
            <div className="text-center space-y-6 max-w-md mx-auto">
              <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight">
                {t('auth.checkYourEmail')}
              </h1>
              <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
                {t('auth.passwordResetLinkSent')} <span className="font-semibold text-gray-800">{email}</span>. {t('auth.checkInboxAndSpam')}
              </p>
              <Button 
                onClick={() => navigate('/login')} 
                className="w-full h-11 sm:h-12 text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90"
                style={{ backgroundColor: '#FF63E9' }}
              >
                {t('auth.backToLogin')}
              </Button>
            </div>
          ) : (
            // --- INITIAL FORM VIEW ---
            <div className="space-y-6 max-w-md mx-auto">
              <div className="text-center space-y-3">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight">
                  {t('auth.forgotPassword')}
                </h1>
                <p className="text-gray-600 text-sm sm:text-base lg:text-lg">
                  {t('auth.noWorriesResetInstructions')}
                </p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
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
                      placeholder={t('auth.enterYourEmail')} 
                      value={email}
                      onChange={handleInputChange}
                      className={`h-11 sm:h-12 pl-10 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${emailError ? 'border-red-500' : ''}`}
                      required 
                    />
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                  {emailError && (
                    <p className="text-xs sm:text-sm text-red-600">{emailError}</p>
                  )}
                </div>
                
                {error && status === 'error' && (
                  <p className="text-xs sm:text-sm text-red-600 text-center">{error}</p>
                )}

                <Button 
                  type="submit" 
                  disabled={status === 'loading'}
                  className="w-full h-11 sm:h-12 text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#FF63E9' }}
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="animate-spin h-5 w-5 mr-3" />
                      {t('auth.sending')}
                    </>
                  ) : (
                    t('auth.sendResetLink')
                  )}
                </Button>
              </form>
              
              <div className="text-center pt-6">
                <Link 
                  href="/login" 
                  className="text-sm font-medium text-gray-600 hover:text-pink-600 transition-colors flex items-center justify-center"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t('auth.backToLogin')}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}