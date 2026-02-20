import { Button } from '@/components/ui/button';
import { FaFacebook, FaGoogle, FaApple } from 'react-icons/fa';
import { colors } from '@/lib/colors';
import { useClientSignupContext } from './ClientSignupContext';

export function OptionsStep() {
    const { handleGoogleSignup, handleAppleSignup, handleFacebookSignup, setIsOptionsStep, t } = useClientSignupContext();

    return (
        <div className="space-y-5 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('auth.joinTressMee')}</h1>
            <p className="text-base text-gray-600 mb-8">{t('auth.createAccountToBook')}</p>
            <Button
                onClick={handleGoogleSignup}
                variant="outline"
                className="w-full h-12 flex items-center justify-center gap-3 px-4 bg-white font-bold text-base hover:bg-white"
                style={{ borderColor: colors.pink, color: colors.pink, borderWidth: '1px' }}
            >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span>{t('auth.signupWithGoogle')}</span>
            </Button>
            <Button
                onClick={handleAppleSignup}
                className="w-full h-12 text-white hover:opacity-90 flex items-center justify-center font-bold text-base rounded-lg"
                style={{ backgroundColor: '#000000' }}
            >
                <FaApple className="h-5 w-5 mr-2" />
                <span>{t('auth.signupWithApple')}</span>
            </Button>
            {/* <Button
                onClick={handleFacebookSignup}
                className="w-full h-12 text-white bg-[#1877F2] hover:bg-[#1877F2] flex items-center justify-center font-bold text-base rounded-lg"
            >
                {t('auth.signupWithFacebook')}
            </Button> */}
            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500 uppercase">{t('auth.or')}</span>
                </div>
            </div>
            <Button
                onClick={() => setIsOptionsStep(false)}
                variant="outline"
                className="w-full h-12 bg-white font-medium text-base hover:bg-gray-50"
                style={{ borderColor: colors.pink, color: colors.pink }}
            >
                {t('auth.continueWithEmail')}
            </Button>
        </div>
    );
}

