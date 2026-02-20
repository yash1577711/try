import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useProfessionalSignupContext } from './ProfessionalSignupContext';
import { colors } from '@/lib/colors';

export function EmailInputStep() {
    const {
        email,
        setEmail,
        emailError,
        setEmailError,
        isLoading,
        successMessage,
        isOptionsStep,
        setIsOptionsStep,
        handleEmailSubmit,
        validateEmail,
        t,
    } = useProfessionalSignupContext();

    return (
        <form onSubmit={handleEmailSubmit} className="space-y-4 text-center">
            <button
                type="button"
                onClick={() => setIsOptionsStep(true)}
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('auth.createProfessionalAccount')}</h1>
            <p className="text-base text-gray-600 mb-8">{t('auth.startBuildingBusiness')}</p>
            <div className="relative">
                <Input 
                    id="email" 
                    type="email" 
                    value={email} 
                    onChange={(e) => { 
                        setEmail(e.target.value); 
                        setEmailError(validateEmail(e.target.value)); 
                    }} 
                    placeholder="you@example.com" 
                    required 
                    aria-label="Email address" 
                    className={`h-11 sm:h-12 border-gray-300 rounded-lg transition-colors ${
                        emailError ? 'border-red-500' : ''
                    }`}
                    style={{ borderColor: emailError ? '#EF4444' : '#D1D5DB' }}
                    onFocus={(e) => {
                        if (!emailError) {
                            e.currentTarget.style.borderColor = colors.pink;
                            e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                        }
                    }}
                    onBlur={(e) => {
                        if (!emailError) {
                            e.currentTarget.style.borderColor = '#D1D5DB';
                            e.currentTarget.style.boxShadow = 'none';
                        }
                    }}
                />
                {emailError && <p className="text-sm text-red-600 mt-1 text-left">{emailError}</p>}
            </div>
            {successMessage && <p className="text-sm" style={{ color: colors.pink }}>{successMessage}</p>}
            <Button 
                type="submit" 
                disabled={isLoading || !email || !!emailError} 
                className="w-full h-10 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                    if (!isLoading && email && !emailError) {
                        e.currentTarget.style.backgroundColor = '#E855D1';
                    }
                }}
                onMouseLeave={(e) => {
                    if (!isLoading && email && !emailError) {
                        e.currentTarget.style.backgroundColor = colors.pink;
                    }
                }}
            >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('common.continue')}
            </Button>
        </form>
    );
}

