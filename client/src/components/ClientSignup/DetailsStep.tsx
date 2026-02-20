import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Eye, EyeOff, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';
import { colors } from '@/lib/colors';
import { useClientSignupContext } from './ClientSignupContext';

export function DetailsStep() {
    const {
        details,
        setDetails,
        agreeToTerms,
        setAgreeToTerms,
        agreeToMarketing,
        setAgreeToMarketing,
        showPassword,
        setShowPassword,
        showConfirmPassword,
        setShowConfirmPassword,
        passwordRules,
        passwordStrength,
        formErrors,
        setFormErrors,
        isLoading,
        successMessage,
        handleDetailsSubmit,
        validateField,
        updatePasswordValidationUI,
        allRulesMet,
        handleStepBack,
        t,
    } = useClientSignupContext();

    return (
        <form onSubmit={handleDetailsSubmit} className="space-y-4 text-left">
            <button
                type="button"
                onClick={handleStepBack}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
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
            <h1 className="text-xl font-medium text-gray-800 text-center">{t('auth.completeProfile')}</h1>
            <div className="space-y-4">
                <div className="relative">
                    <Input
                        value={details.firstName}
                        onChange={(e) => {
                            setDetails((d) => ({ ...d, firstName: e.target.value }));
                            setFormErrors((prev) => ({
                                ...prev,
                                firstName: validateField('firstName', e.target.value),
                            }));
                        }}
                        placeholder={t('auth.firstName')}
                        required
                        aria-label="First name"
                        className={`h-11 sm:h-12 border-gray-300 rounded-lg transition-colors ${
                            formErrors.firstName ? 'border-red-500' : ''
                        }`}
                        style={{ borderColor: formErrors.firstName ? '#EF4444' : '#D1D5DB' }}
                        onFocus={(e) => {
                            if (!formErrors.firstName) {
                                e.currentTarget.style.borderColor = colors.pink;
                                e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                            }
                        }}
                        onBlur={(e) => {
                            if (!formErrors.firstName) {
                                e.currentTarget.style.borderColor = '#D1D5DB';
                                e.currentTarget.style.boxShadow = 'none';
                            }
                        }}
                    />
                    {formErrors.firstName && (
                        <p className="text-sm text-red-600 mt-1">{formErrors.firstName}</p>
                    )}
                </div>
                <div className="relative">
                    <Input
                        value={details.lastName}
                        onChange={(e) => {
                            setDetails((d) => ({ ...d, lastName: e.target.value }));
                            setFormErrors((prev) => ({
                                ...prev,
                                lastName: validateField('lastName', e.target.value),
                            }));
                        }}
                        placeholder={t('auth.lastName')}
                        required
                        aria-label="Last name"
                        className={`h-11 sm:h-12 border-gray-300 rounded-lg transition-colors ${
                            formErrors.lastName ? 'border-red-500' : ''
                        }`}
                        style={{ borderColor: formErrors.lastName ? '#EF4444' : '#D1D5DB' }}
                        onFocus={(e) => {
                            if (!formErrors.lastName) {
                                e.currentTarget.style.borderColor = colors.pink;
                                e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                            }
                        }}
                        onBlur={(e) => {
                            if (!formErrors.lastName) {
                                e.currentTarget.style.borderColor = '#D1D5DB';
                                e.currentTarget.style.boxShadow = 'none';
                            }
                        }}
                    />
                    {formErrors.lastName && (
                        <p className="text-sm text-red-600 mt-1">{formErrors.lastName}</p>
                    )}
                </div>
                <div className="relative">
                    <Input
                        type={showPassword ? 'text' : 'password'}
                        value={details.password}
                        onChange={(e) => {
                            const newPassword = e.target.value;
                            setDetails((d) => ({ ...d, password: newPassword }));
                            setFormErrors((prev) => ({
                                ...prev,
                                password: validateField('password', newPassword),
                                confirmPassword:
                                    newPassword === details.confirmPassword
                                        ? ''
                                        : t('validation.passwordMatch'),
                            }));
                            updatePasswordValidationUI(newPassword);
                        }}
                        placeholder={t('auth.createPassword')}
                        required
                        aria-label="Password"
                        className={`h-11 sm:h-12 pr-10 border-gray-300 rounded-lg transition-colors ${
                            formErrors.password ? 'border-red-500' : ''
                        }`}
                        style={{ borderColor: formErrors.password ? '#EF4444' : '#D1D5DB' }}
                        onFocus={(e) => {
                            if (!formErrors.password) {
                                e.currentTarget.style.borderColor = colors.pink;
                                e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                            }
                        }}
                        onBlur={(e) => {
                            if (!formErrors.password) {
                                e.currentTarget.style.borderColor = '#D1D5DB';
                                e.currentTarget.style.boxShadow = 'none';
                            }
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                        style={{ color: '#9CA3AF' }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.color = colors.pink;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.color = '#9CA3AF';
                        }}
                    >
                        {showPassword ? (
                            <EyeOff className="w-5 h-5" />
                        ) : (
                            <Eye className="w-5 h-5" />
                        )}
                    </button>
                    {formErrors.password && (
                        <p className="text-sm text-red-600 mt-1">{formErrors.password}</p>
                    )}
                </div>
                <div className="relative">
                    <Input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={details.confirmPassword}
                        onChange={(e) => {
                            const newConfirmPassword = e.target.value;
                            setDetails((d) => ({ ...d, confirmPassword: newConfirmPassword }));
                            setFormErrors((prev) => ({
                                ...prev,
                                confirmPassword:
                                    newConfirmPassword === details.password
                                        ? ''
                                        : t('validation.passwordMatch'),
                            }));
                        }}
                        placeholder={t('auth.confirmPassword')}
                        required
                        aria-label="Confirm password"
                        className={`h-11 sm:h-12 pr-10 border-gray-300 rounded-lg transition-colors ${
                            formErrors.confirmPassword ? 'border-red-500' : ''
                        }`}
                        style={{ borderColor: formErrors.confirmPassword ? '#EF4444' : '#D1D5DB' }}
                        onFocus={(e) => {
                            if (!formErrors.confirmPassword) {
                                e.currentTarget.style.borderColor = colors.pink;
                                e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                            }
                        }}
                        onBlur={(e) => {
                            if (!formErrors.confirmPassword) {
                                e.currentTarget.style.borderColor = '#D1D5DB';
                                e.currentTarget.style.boxShadow = 'none';
                            }
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                        style={{ color: '#9CA3AF' }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.color = colors.pink;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.color = '#9CA3AF';
                        }}
                    >
                        {showConfirmPassword ? (
                            <EyeOff className="w-5 h-5" />
                        ) : (
                            <Eye className="w-5 h-5" />
                        )}
                    </button>
                    {formErrors.confirmPassword && (
                        <p className="text-sm text-red-600 mt-1">{formErrors.confirmPassword}</p>
                    )}
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                    <p className="font-medium">{t('auth.passwordMustInclude')}</p>
                    <ul className="space-y-1">
                        <li
                            className={`flex items-center ${
                                passwordRules.minLength ? 'text-green-500' : 'text-gray-500'
                            }`}
                        >
                            {passwordRules.minLength ? (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                                <XCircle className="w-4 h-4 mr-2" />
                            )}
                            {t('auth.passwordRuleMinLength')}
                        </li>
                        <li
                            className={`flex items-center ${
                                passwordRules.uppercase ? 'text-green-500' : 'text-gray-500'
                            }`}
                        >
                            {passwordRules.uppercase ? (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                                <XCircle className="w-4 h-4 mr-2" />
                            )}
                            {t('auth.passwordRuleUppercase')}
                        </li>
                        <li
                            className={`flex items-center ${
                                passwordRules.lowercase ? 'text-green-500' : 'text-gray-500'
                            }`}
                        >
                            {passwordRules.lowercase ? (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                                <XCircle className="w-4 h-4 mr-2" />
                            )}
                            {t('auth.passwordRuleLowercase')}
                        </li>
                        <li
                            className={`flex items-center ${
                                passwordRules.number ? 'text-green-500' : 'text-gray-500'
                            }`}
                        >
                            {passwordRules.number ? (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                                <XCircle className="w-4 h-4 mr-2" />
                            )}
                            {t('auth.passwordRuleNumber')}
                        </li>
                        <li
                            className={`flex items-center ${
                                passwordRules.specialChar ? 'text-green-500' : 'text-gray-500'
                            }`}
                        >
                            {passwordRules.specialChar ? (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                                <XCircle className="w-4 h-4 mr-2" />
                            )}
                            {t('auth.passwordRuleSpecial')}
                        </li>
                    </ul>
                    {passwordStrength && (
                        <p
                            className={`font-medium ${
                                passwordStrength === 'Weak'
                                    ? 'text-red-500'
                                    : passwordStrength === 'Medium'
                                    ? 'text-yellow-500'
                                    : 'text-green-500'
                            }`}
                        >
                            {t('auth.passwordStrength')}: {passwordStrength === 'Weak' ? t('auth.weak') : passwordStrength === 'Medium' ? t('auth.medium') : passwordStrength === 'Strong' ? t('auth.strong') : passwordStrength}
                        </p>
                    )}
                </div>
                <div className="space-y-3">
                    <div className="flex items-start gap-2">
                        <Checkbox
                            id="terms"
                            checked={agreeToTerms}
                            onCheckedChange={(checked) => {
                                setAgreeToTerms(checked === true);
                                setFormErrors((prev) => ({
                                    ...prev,
                                    terms: checked
                                        ? ''
                                        : t('auth.agreeToTerms'),
                                }));
                            }}
                            className={`mt-1 h-4 w-4 rounded border-gray-300 ${
                                agreeToTerms ? '!bg-[#FF63E9] !border-[#FF63E9]' : ''
                            }`}
                            style={{ 
                                borderColor: agreeToTerms ? colors.pink : '#D1D5DB',
                                backgroundColor: agreeToTerms ? colors.pink : 'transparent',
                            } as React.CSSProperties}
                        />
                        <label
                            htmlFor="terms"
                            className="text-sm text-gray-600 cursor-pointer"
                        >
                            {t('auth.iAgreeTo')}{' '}
                            <Link
                                to="/terms-and-conditions"
                                className="font-medium hover:underline"
                                style={{ color: colors.pink }}
                            >
                                {t('auth.termsOfService')}
                            </Link>{' '}
                            {t('common.and')}{' '}
                            <Link
                                to="/privacy-policy"
                                className="font-medium hover:underline"
                                style={{ color: colors.pink }}
                            >
                                {t('auth.privacyPolicy')}
                            </Link>
                        </label>
                    </div>
                    <div className="flex items-start gap-2">
                        <Checkbox
                            id="marketing"
                            checked={agreeToMarketing}
                            onCheckedChange={(checked) => setAgreeToMarketing(checked === true)}
                            className={`mt-1 h-4 w-4 rounded border-gray-300 ${
                                agreeToMarketing ? '!bg-[#FF63E9] !border-[#FF63E9]' : ''
                            }`}
                            style={{ 
                                borderColor: agreeToMarketing ? colors.pink : '#D1D5DB',
                                backgroundColor: agreeToMarketing ? colors.pink : 'transparent',
                            } as React.CSSProperties}
                        />
                        <label
                            htmlFor="marketing"
                            className="text-sm text-gray-600 cursor-pointer"
                        >
                            {t('auth.sendPromotionalEmails')}
                        </label>
                    </div>
                    {formErrors.terms && (
                        <p className="text-sm text-red-600">{formErrors.terms}</p>
                    )}
                </div>
            </div>
            {successMessage && <p className="text-sm" style={{ color: colors.pink }}>{successMessage}</p>}
            <Button
                type="submit"
                disabled={isLoading || !allRulesMet()}
                className="w-full h-10 text-white shadow-sm disabled:bg-gray-300 disabled:text-gray-500"
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                    if (!isLoading && allRulesMet()) {
                        e.currentTarget.style.backgroundColor = '#E855D1';
                    }
                }}
                onMouseLeave={(e) => {
                    if (!isLoading && allRulesMet()) {
                        e.currentTarget.style.backgroundColor = colors.pink;
                    }
                }}
            >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('auth.completeRegistration')}
            </Button>
        </form>
    );
}

