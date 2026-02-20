import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ArrowLeft } from 'lucide-react';
import { colors } from '@/lib/colors';
import { formatPhoneNumberForDisplay } from '@/utils/phoneUtils';
import { useClientSignupContext } from './ClientSignupContext';

export function PhoneInputStep() {
    const {
        phone,
        setPhone,
        formErrors,
        isLoading,
        successMessage,
        handlePhoneSubmit,
        handleStepBack,
        t,
    } = useClientSignupContext();

    return (
        <form onSubmit={handlePhoneSubmit} className="space-y-4 text-center">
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
            <h1 className="text-xl font-medium text-gray-800">{t('auth.enterPhoneNumber')}</h1>
            <div className="relative">
                <Input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneNumberForDisplay(e.target.value))}
                    placeholder="+1 (555) 123-4567"
                    required
                    aria-label="Phone number"
                    className={`h-11 sm:h-12 border-gray-300 rounded-lg transition-colors ${
                        formErrors.phone ? 'border-red-500' : ''
                    }`}
                    style={{ borderColor: formErrors.phone ? '#EF4444' : '#D1D5DB' }}
                    onFocus={(e) => {
                        if (!formErrors.phone) {
                            e.currentTarget.style.borderColor = colors.pink;
                            e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                        }
                    }}
                    onBlur={(e) => {
                        if (!formErrors.phone) {
                            e.currentTarget.style.borderColor = '#D1D5DB';
                            e.currentTarget.style.boxShadow = 'none';
                        }
                    }}
                />
                {formErrors.phone && <p className="text-sm text-red-600 mt-1">{formErrors.phone}</p>}
            </div>
            {successMessage && <p className="text-sm" style={{ color: colors.pink }}>{successMessage}</p>}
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

