import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useProfessionalSignupContext } from './ProfessionalSignupContext';
import { colors } from '@/lib/colors';

export function PhoneVerificationStep() {
    const {
        otp,
        setOtp,
        isLoading,
        successMessage,
        resendCooldown,
        setForcePhoneInputStep,
        handleVerifyPhoneSubmit,
        handleResendSMS,
        t,
    } = useProfessionalSignupContext();

    return (
        <form onSubmit={handleVerifyPhoneSubmit} className="space-y-4 text-center">
            <button
                type="button"
                onClick={() => {
                    // Go back to phone input step
                    setOtp('');
                    setForcePhoneInputStep(true);
                    // Reset the auth status to awaitingPhone
                    // This is handled by the effectiveAuthStatus logic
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
            <h1 className="text-xl font-medium text-gray-800">{t('auth.verifyPhone')}</h1>
            <p className="text-sm text-gray-500">{t('auth.enterCodeSentToPhone')}</p>
            <div className="relative">
                <Input 
                    value={otp} 
                    onChange={(e) => setOtp(e.target.value)} 
                    placeholder="000000" 
                    maxLength={6} 
                    required 
                    aria-label="Phone verification code" 
                    className="h-11 sm:h-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors text-center tracking-widest"
                />
            </div>
            {successMessage && <p className="text-sm text-pink-600">{successMessage}</p>}
            <Button 
                type="submit" 
                disabled={isLoading || otp.length !== 6} 
                className="w-full h-10 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                    if (!isLoading && otp.length === 6) {
                        e.currentTarget.style.backgroundColor = '#E855D1';
                    }
                }}
                onMouseLeave={(e) => {
                    if (!isLoading && otp.length === 6) {
                        e.currentTarget.style.backgroundColor = colors.pink;
                    }
                }}
            >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('auth.verifyPhone')}
            </Button>
            <button 
                type="button" 
                onClick={handleResendSMS} 
                disabled={isLoading || resendCooldown > 0} 
                className="text-sm text-pink-600 hover:text-pink-700 hover:underline disabled:text-gray-400 disabled:cursor-not-allowed"
            >
                {resendCooldown > 0 ? t('auth.resendCodeIn').replace('{seconds}', resendCooldown.toString()) : t('auth.resendCode')}
            </button>
        </form>
    );
}

