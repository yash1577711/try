import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import logoImage from '@assets/image_1752300703792.png';
import { colors } from '@/lib/colors';
import { ClientSignupProvider, useClientSignupContext } from './ClientSignupContext';
import { useClientSignup } from './useClientSignup';
import { ProgressIndicator } from './ProgressIndicator';
import { OptionsStep } from './OptionsStep';
import { EmailInputStep } from './EmailInputStep';
import { EmailVerificationStep } from './EmailVerificationStep';
import { PhoneInputStep } from './PhoneInputStep';
import { PhoneVerificationStep } from './PhoneVerificationStep';
import { DetailsStep } from './DetailsStep';

function ClientSignupContent() {
    const { isOptionsStep, authStatus, registrationData, authError, t } = useClientSignupContext();
    useClientSignup();

    // Translate error message if it exists
    const getTranslatedError = (error: string | null): string => {
        if (!error) return '';
        const lowerMsg = error.toLowerCase();
        if (lowerMsg.includes('invalid') && (lowerMsg.includes('code') || lowerMsg.includes('verification'))) {
            return t('notifications.invalidVerificationCodeCheck');
        }
        if (lowerMsg.includes('expired') && lowerMsg.includes('code')) {
            return t('notifications.verificationCodeExpired');
        }
        if (lowerMsg.includes('no verification code found')) {
            return t('notifications.noVerificationCodeFound');
        }
        return error; // Return original if no translation match
    };

    const steps = ['options', 'idle', 'awaitingEmailVerification', 'awaitingPhone', 'awaitingPhoneVerification', 'awaitingDetails'];
    const stepLabels = [t('common.options'), t('auth.email'), t('auth.verifyEmail'), t('auth.phone'), t('auth.verifyPhone'), t('common.details')];
    const currentStepIndex = isOptionsStep ? 0 : steps.indexOf(authStatus === 'failed' ? 'idle' : authStatus);

    // Determine effective auth status - use registrationData to infer step if authStatus hasn't updated yet
    const effectiveAuthStatus = registrationData?.userId && authStatus !== 'awaitingPhone' && authStatus !== 'awaitingPhoneVerification' && authStatus !== 'awaitingDetails'
        ? 'awaitingEmailVerification'
        : authStatus;

    const renderStepContent = () => {
        if (isOptionsStep) {
            return <OptionsStep />;
        }

        switch (effectiveAuthStatus) {
            case 'awaitingEmailVerification':
                return <EmailVerificationStep />;
            case 'awaitingPhone':
                return <PhoneInputStep />;
            case 'awaitingPhoneVerification':
                return <PhoneVerificationStep />;
            case 'awaitingDetails':
                return <DetailsStep />;
            case 'idle':
            case 'failed':
            default:
                return <EmailInputStep />;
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
                <Card className="bg-white rounded-lg border-0" style={{ 
                    boxShadow: '-4px 4px 6px rgba(0, 0, 0, 0.1), 4px 4px 6px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.1)' // Shadows on left, right, and bottom
                }}>
                    <CardContent className="p-8">
                        {renderStepContent()}
                        {authError && <p className="text-sm text-red-500 pt-4 text-center">{getTranslatedError(authError)}</p>}
                        {/* Login Links - Inside the card */}
                        <div className="text-center mt-6 space-y-2">
                            <p className="text-sm text-gray-600">
                                {t('auth.alreadyHaveClientAccount')}{' '}
                                <Link
                                    to="/login"
                                    className="font-medium hover:underline"
                                    style={{ color: colors.pink }}
                                >
                                    {t('auth.logIn')}
                                </Link>
                            </p>
                            <p className="text-sm text-gray-600">
                                {t('auth.areYouProfessional')}{' '}
                                <Link
                                    to="/professional-login"
                                    className="font-medium hover:underline"
                                    style={{ color: colors.pink }}
                                >
                                    {t('auth.loginAsProfessional')}
                                </Link>
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default function ClientSignup() {
    return (
        <ClientSignupProvider>
            <ClientSignupContent />
        </ClientSignupProvider>
    );
}

