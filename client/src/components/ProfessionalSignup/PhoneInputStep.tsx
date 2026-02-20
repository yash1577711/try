import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { startRegistration } from '@/app/slices/authSlice';
import { useProfessionalSignupContext } from './ProfessionalSignupContext';
import { colors } from '@/lib/colors';

export function PhoneInputStep() {
    const dispatch = useDispatch();
    const {
        phone,
        setPhone,
        email,
        registrationData,
        isLoading,
        successMessage,
        formErrors,
        setFormErrors,
        setEmailError,
        setOtp,
        setEmail,
        setIsOptionsStep,
        setIsLoading,
        setSuccessMessage,
        setResendCooldown,
        referralCode,
        handlePhoneSubmit,
        formatPhoneNumberForDisplay,
        t,
    } = useProfessionalSignupContext();

    return (
        <form onSubmit={handlePhoneSubmit} className="space-y-4 text-center">
            <button
                type="button"
                onClick={async () => {
                    // Go back to email verification step
                    // Re-send email verification code to go back to that step
                    const savedEmail = registrationData?.email || email;
                    setPhone('');
                    setFormErrors((prev) => ({ ...prev, phone: '' }));
                    setEmailError(''); // Clear email error when going back
                    setOtp('');
                    
                    if (savedEmail && registrationData) {
                        setEmail(savedEmail);
                        setIsLoading(true);
                        try {
                            // Re-send email verification code to go back to email verification step
                            await dispatch(startRegistration({ 
                                email: savedEmail, 
                                role: 'professional',
                                referralCode: referralCode || undefined 
                            })).unwrap();
                            setSuccessMessage(t('auth.codeSentToEmail'));
                            setResendCooldown(30);
                        } catch (err) {
                            // If re-sending fails, just reset everything
                            setIsOptionsStep(true);
                        } finally {
                            setIsLoading(false);
                        }
                    } else {
                        setIsOptionsStep(true);
                    }
                }}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 self-start"
                style={{ color: colors.pink }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#E855D1';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.color = colors.pink;
                }}
            >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm font-medium">{t('common.back')}</span>
            </button>
            <h1 className="text-xl font-medium text-gray-800">{t('auth.enterPhoneNumber')}</h1>
            <div className="relative">
                <Input 
                    type="tel" 
                    value={phone} 
                    onChange={(e) => setPhone(formatPhoneNumberForDisplay(e.target.value))} 
                    placeholder="+1 (555) 123-4567" 
                    required 
                    aria-label="Phone number" 
                    className={`h-11 sm:h-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.phone ? 'border-red-500' : ''}`} 
                />
                {formErrors.phone && <p className="text-sm text-red-600 mt-1">{formErrors.phone}</p>}
            </div>
            {successMessage && <p className="text-sm text-pink-600">{successMessage}</p>}
            <Button 
                type="submit" 
                disabled={isLoading || !phone} 
                className="w-full h-10 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                    if (!isLoading && phone) {
                        e.currentTarget.style.backgroundColor = '#E855D1';
                    }
                }}
                onMouseLeave={(e) => {
                    if (!isLoading && phone) {
                        e.currentTarget.style.backgroundColor = colors.pink;
                    }
                }}
            >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('auth.sendCode')}
            </Button>
        </form>
    );
}

