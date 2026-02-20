import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ArrowLeft } from 'lucide-react';
import { colors } from '@/lib/colors';
import { useClientSignupContext } from './ClientSignupContext';

export function EmailVerificationStep() {
    const {
        otp,
        setOtp,
        registrationData,
        isLoading,
        successMessage,
        resendCooldown,
        handleVerifyEmailSubmit,
        handleResendEmail,
        handleStepBack,
        setIsOptionsStep,
        authStatus,
        t,
    } = useClientSignupContext();

    return (
        <form onSubmit={handleVerifyEmailSubmit} className="space-y-4 text-center">
            <button
                type="button"
                onClick={handleStepBack}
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
                <span className="text-sm font-medium">Back</span>
            </button>
            <h1 className="text-xl font-medium text-gray-800">{t('auth.verifyEmail')}</h1>
            <p className="text-sm text-gray-500">
                {t('auth.enterCodeSentTo').replace('{email}', registrationData?.email || '')}
            </p>
            <div className="relative">
                <Input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="000000"
                    maxLength={6}
                    required
                    aria-label="Email verification code"
                    className="h-11 sm:h-12 border-gray-300 rounded-lg transition-colors text-center tracking-widest"
                    style={{ 
                        borderColor: '#D1D5DB',
                    }}
                    onFocus={(e) => {
                        e.currentTarget.style.borderColor = colors.pink;
                        e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                    }}
                    onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#D1D5DB';
                        e.currentTarget.style.boxShadow = 'none';
                    }}
                />
            </div>
            {successMessage && <p className="text-sm" style={{ color: colors.pink }}>{successMessage}</p>}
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
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('auth.verifyEmail')}
            </Button>
            {resendCooldown > 0 ? (
                <p className="text-sm text-gray-500 mt-2">
                    {t('auth.resendCodeIn').replace('{seconds}', resendCooldown.toString())}
                </p>
            ) : (
                <button
                    type="button"
                    onClick={handleResendEmail}
                    disabled={isLoading || resendCooldown > 0}
                    className="text-sm hover:underline disabled:text-gray-400 disabled:cursor-not-allowed"
                    style={{ color: colors.pink }}
                    onMouseEnter={(e) => {
                        if (!isLoading && resendCooldown === 0) {
                            e.currentTarget.style.color = '#E855D1';
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (!isLoading && resendCooldown === 0) {
                            e.currentTarget.style.color = colors.pink;
                        }
                    }}
                >
                    {t('auth.resendCode')}
                </button>
            )}
        </form>
    );
}

