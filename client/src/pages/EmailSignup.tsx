import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft } from 'lucide-react';
import Footer from '@/components/Footer';
import { validatePhoneNumber, formatPhoneNumberForDisplay } from '@/utils/phoneUtils';
import { useLanguage } from '@/contexts/LanguageContext';

export default function EmailSignup() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    subscribeSMS: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      // Format phone number as user types
      const formatted = formatPhoneNumberForDisplay(value);
      setFormData(prev => ({
        ...prev,
        [name]: formatted
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else {
      const phoneValidation = validatePhoneNumber(formData.phone);
      if (!phoneValidation.isValid) {
        newErrors.phone = phoneValidation.error || 'Please enter a valid phone number';
      }
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      // Register user via API 
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: validatePhoneNumber(formData.phone).normalized,
          password: formData.password,
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        // Show phone verification popup
        setShowPhoneVerification(true);
      } else {
        setErrors({ general: data.message || 'Signup failed' });
      }
    } catch (error) {
      setErrors({ general: 'An error occurred during signup' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyPhone = async () => {
    if (verificationCode.length === 4) {
      try {
        // Verify SMS code via API
        const response = await fetch('/api/auth/verify-sms', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phone: formData.phone,
            code: verificationCode,
          }),
        });

        const data = await response.json();
        
        if (response.ok) {
          // Save user data for next step
          if (data.user) {
            localStorage.setItem('userSignupData', JSON.stringify(data.user));
          }
          
          // Redirect to success page like OAuth flow
          window.location.href = '/signup-success';
        } else {
          // Translate error message
          const errorMsg = data.message || '';
          let translatedError = t('notifications.invalidVerificationCodeCheck');
          if (errorMsg.toLowerCase().includes('invalid verification code')) {
            translatedError = t('notifications.invalidVerificationCodeCheck');
          } else if (errorMsg.toLowerCase().includes('expired')) {
            translatedError = t('notifications.verificationCodeExpired');
          } else if (errorMsg.toLowerCase().includes('not found')) {
            translatedError = t('notifications.noVerificationCodeFound');
          } else if (errorMsg) {
            translatedError = errorMsg; // Use original message if it's already translated or custom
          }
          setErrors({ verification: translatedError });
        }
      } catch (error) {
        setErrors({ verification: t('notifications.somethingWentWrongMessage') || 'An error occurred during verification' });
      }
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', backgroundColor: 'white' }}>
      {/* Back Arrow */}
      <div className="absolute top-4 left-4 md:top-8 md:left-8 z-10">
        <button
          onClick={() => window.history.back()}
          className="flex items-center text-gray-800 hover:text-black transition-colors bg-white/80 hover:bg-white rounded-lg px-2 py-1.5 md:px-3 md:py-2 shadow-sm border border-gray-200"
        >
          <ArrowLeft className="w-5 h-5 md:w-6 md:h-6 mr-1.5 md:mr-2" />
          <span className="text-sm md:text-base font-medium">Back</span>
        </button>
      </div>

      <div className="min-h-screen flex items-center justify-center py-4 md:py-6 lg:py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md md:max-w-2xl w-full space-y-4 md:space-y-6 lg:space-y-8">
          <div>
            {/* Header */}
            <div className="text-center mb-4 md:mb-6 lg:mb-8">
              <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 md:mb-4">
                Sign up with email
              </h2>
              <p className="text-sm md:text-base lg:text-lg text-gray-600">
                Already have an account? <a href="/login" className="underline" style={{ color: '#FF63E9' }}>Sign in</a>
              </p>
            </div>

            {/* Signup Form */}
            <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4 lg:space-y-5">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-2 md:gap-3 lg:gap-4">
                <div>
                  <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">
                    First name*
                  </Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    type="text"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`mt-1 h-10 md:h-11 lg:h-12 ${errors.firstName ? 'border-red-500' : ''}`}
                    placeholder="First name"
                  />
                  {errors.firstName && (
                    <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">
                    Last name*
                  </Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    type="text"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`mt-1 h-10 md:h-11 lg:h-12 ${errors.lastName ? 'border-red-500' : ''}`}
                    placeholder="Last name"
                  />
                  {errors.lastName && (
                    <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email address*
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`mt-1 h-10 md:h-11 lg:h-12 ${errors.email ? 'border-red-500' : ''}`}
                  placeholder="your@email.com"
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                  Phone number*
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`mt-1 h-10 md:h-11 lg:h-12 ${errors.phone ? 'border-red-500' : ''}`}
                  placeholder="(555) 123-4567"
                />
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Password*
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`mt-1 h-10 md:h-11 lg:h-12 ${errors.password ? 'border-red-500' : ''}`}
                  placeholder="Strong password"
                />
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                  Confirm password*
                </Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`mt-1 h-10 md:h-11 lg:h-12 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                  placeholder="Confirm password"
                />
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>
                )}
              </div>

              {/* SMS Notification Option */}
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="subscribeSMS"
                    checked={formData.subscribeSMS}
                    onCheckedChange={(checked) => handleCheckboxChange('subscribeSMS', !!checked)}
                    className="mt-0.5"
                  />
                  <Label htmlFor="subscribeSMS" className="text-sm text-gray-600 leading-5">
                    Yes, I would like to receive SMS notifications from TressMee
                  </Label>
                </div>
              </div>

              {/* General Error Display */}
              {errors.general && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-600 text-sm">{errors.general}</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 md:h-12 lg:h-14 text-sm md:text-base lg:text-base font-medium text-white rounded-lg px-4 md:px-5 lg:px-6"
                style={{ backgroundColor: '#FF63E9' }}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Creating account...
                  </div>
                ) : (
                  'Create account'
                )}
              </Button>
            </form>

          </div>
        </div>
      </div>
      
      <Footer />

      {/* Phone Verification Popup */}
      {showPhoneVerification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 md:p-8 max-w-md w-full mx-4">
            <div className="text-center">
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">
                {t('auth.verifyPhoneNumber')}
              </h3>
              <p className="text-sm md:text-base text-gray-600 mb-6">
                {t('auth.weSentCodeToPhone')} ({formData.phone})
              </p>
              
              <div className="mb-6">
                <Label htmlFor="verificationCode" className="text-sm font-medium text-gray-700 block mb-2">
                  {t('auth.enter6DigitCode')}
                </Label>
                <Input
                  id="verificationCode"
                  type="text"
                  maxLength={4}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  className="text-center text-lg md:text-xl font-mono h-12 md:h-14"
                  placeholder="0000"
                />
              </div>

              {/* Verification Error Display */}
              {errors.verification && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-red-600 text-sm">{errors.verification}</p>
                </div>
              )}

              <div className="space-y-3">
                <Button
                  onClick={handleVerifyPhone}
                  disabled={verificationCode.length !== 4}
                  className="w-full h-11 md:h-12 text-sm md:text-base font-medium text-white rounded-lg"
                  style={{ backgroundColor: '#FF63E9' }}
                >
                  Verify
                </Button>
                
                <button
                  onClick={() => setShowPhoneVerification(false)}
                  className="w-full text-sm text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
              </div>

              <div className="mt-4 text-center">
                <p className="text-xs md:text-sm text-gray-500">
                  Didn't receive the code?{' '}
                  <button className="underline" style={{ color: '#FF63E9' }}>
                    Resend
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}