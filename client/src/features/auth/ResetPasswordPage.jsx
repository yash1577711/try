import { useState, useEffect } from "react";
import { useLocation, Link, useParams } from "wouter";
import { useToast } from "@/hooks/use-toast";
import authApi from "@/api/authApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Eye, EyeOff, Loader2, CheckCircle } from "lucide-react";
import logoImage from "@assets/image_1752300703792.png";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const params = useParams();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formErrors, setFormErrors] = useState({
    newPassword: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { token } = params;

  useEffect(() => {
    if (!token) {
      setError(t('auth.noResetTokenProvided'));
    }
  }, [token, t]);

  const validateField = (name, value) => {
    if (name === "newPassword") {
      if (value.length < 8) return t('auth.passwordRuleMinLength');
      if (!/[A-Z]/.test(value)) return t('auth.passwordRuleUppercase');
      if (!/[a-z]/.test(value)) return t('auth.passwordRuleLowercase');
      if (!/\d/.test(value)) return t('auth.passwordRuleNumber');
      if (!/[!@#$%^&*]/.test(value)) return t('auth.passwordRuleSpecial');
      return "";
    }
    if (name === "confirmPassword") {
      return value !== newPassword ? t('auth.passwordsDontMatch') : "";
    }
    return "";
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "newPassword") {
      setNewPassword(value);
      setFormErrors(prev => ({ ...prev, newPassword: validateField(name, value) }));
      // Re-validate confirmPassword if it exists
      if (confirmPassword) {
        setFormErrors(prev => ({ ...prev, confirmPassword: validateField("confirmPassword", confirmPassword) }));
      }
    } else if (name === "confirmPassword") {
      setConfirmPassword(value);
      setFormErrors(prev => ({ ...prev, confirmPassword: validateField(name, value) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const errors = {
      newPassword: validateField("newPassword", newPassword),
      confirmPassword: validateField("confirmPassword", confirmPassword)
    };
    setFormErrors(errors);

    if (Object.values(errors).some(error => error)) {
      return;
    }

    setIsLoading(true);
    try {
      await authApi.resetPassword({ token, newPassword });
      setIsSuccess(true);
      toast({
        title: t('auth.success'),
        description: t('auth.passwordHasBeenReset'),
      });
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || t('auth.errorOccurredPleaseTryAgain'));
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <Link to="/">
              <img src={logoImage} alt="TressMee" className="h-20 w-auto mx-auto" />
            </Link>
          </div>
          <Card className="bg-white rounded-lg border-0" style={{ 
            boxShadow: '-4px 4px 6px rgba(0, 0, 0, 0.1), 4px 4px 6px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.1)' // Shadows on left, right, and bottom
          }}>
          <CardHeader className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight">
              {t('auth.passwordResetSuccessful')}
            </CardTitle>
            <CardDescription className="text-sm sm:text-base lg:text-lg text-gray-600">
              {t('auth.canNowLogInWithNewPassword')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => navigate('/login')} 
              className="w-full h-11 sm:h-12 text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90"
              style={{ backgroundColor: '#FF63E9' }}
            >
              {t('auth.backToLogin')}
            </Button>
          </CardContent>
        </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/">
            <img src={logoImage} alt="TressMee" className="h-20 w-auto mx-auto" />
          </Link>
        </div>
        <Card className="bg-white rounded-lg border-0" style={{ 
            boxShadow: '-4px 4px 6px rgba(0, 0, 0, 0.1), 4px 4px 6px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.1)' // Shadows on left, right, and bottom
        }}>
          <CardHeader className="text-center space-y-3">
            <CardTitle className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight">
              {t('auth.createNewPassword')}
            </CardTitle>
            <CardDescription className="text-sm sm:text-base lg:text-lg text-gray-600">
              {t('auth.newPasswordMustBeDifferent')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label 
                  htmlFor="newPassword" 
                  className="text-sm font-medium text-gray-700"
                >
                  {t('auth.newPassword')}
                </Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={handleInputChange}
                    placeholder={t('auth.enterNewPassword')}
                    className={`h-11 sm:h-12 pr-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.newPassword ? 'border-red-500' : ''}`}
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
                {formErrors.newPassword && (
                  <p className="text-xs sm:text-sm text-red-600">{formErrors.newPassword}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label 
                  htmlFor="confirmPassword" 
                  className="text-sm font-medium text-gray-700"
                >
                  {t('auth.confirmNewPassword')}
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={handleInputChange}
                    placeholder={t('auth.confirmNewPasswordPlaceholder')}
                    className={`h-11 sm:h-12 pr-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.confirmPassword ? 'border-red-500' : ''}`}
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
                {formErrors.confirmPassword && (
                  <p className="text-xs sm:text-sm text-red-600">{formErrors.confirmPassword}</p>
                )}
              </div>
              
              {error && <p className="text-xs sm:text-sm text-red-600 text-center">{error}</p>}

              <Button 
                type="submit" 
                disabled={isLoading || !token}
                className="w-full h-11 sm:h-12 text-white font-medium rounded-lg transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#FF63E9' }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-3" />
                    {t('auth.resetting')}
                  </>
                ) : (
                  t('auth.resetPassword')
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}