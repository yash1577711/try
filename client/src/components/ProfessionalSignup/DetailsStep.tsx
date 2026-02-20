import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Loader2, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'wouter';
import { useDispatch } from 'react-redux';
import { resetAuthFlow } from '@/app/slices/authSlice';
import { useProfessionalSignupContext } from './ProfessionalSignupContext';
import { colors } from '@/lib/colors';

export function DetailsStep() {
    const dispatch = useDispatch();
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
        formErrors,
        setFormErrors,
        passwordRules,
        setPasswordRules,
        passwordStrength,
        setPasswordStrength,
        email,
        registrationData,
        isLoading,
        successMessage,
        setOtp,
        setEmail,
        handleDetailsSubmit,
        validateField,
        updatePasswordValidationUI,
        allRulesMet,
        t,
    } = useProfessionalSignupContext();

    return (
        <form onSubmit={handleDetailsSubmit} className="space-y-4 text-left">
            <button
                type="button"
                onClick={() => {
                    setOtp('');
                    setDetails({ firstName: '', lastName: '', password: '', confirmPassword: '' });
                    setAgreeToTerms(false);
                    setAgreeToMarketing(false);
                    setFormErrors({ firstName: '', lastName: '', password: '', confirmPassword: '', terms: '', phone: '' });
                    setPasswordRules({ minLength: false, uppercase: false, lowercase: false, number: false, specialChar: false });
                    setPasswordStrength('');
                    const savedEmail = registrationData?.email || email;
                    dispatch(resetAuthFlow());
                    if (savedEmail) {
                        setEmail(savedEmail);
                    }
                }}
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
                <span className="text-sm font-medium">{t('common.back')}</span>
            </button>
            <h1 className="text-xl font-medium text-gray-800 text-center">{t('auth.completeProfessionalProfile')}</h1>
            <div className="space-y-4">
                <div className="relative">
                    <Input 
                        value={details.firstName} 
                        onChange={(e) => {
                            setDetails((d) => ({ ...d, firstName: e.target.value })); 
                            setFormErrors((prev) => ({ ...prev, firstName: validateField('firstName', e.target.value)})); 
                        }} 
                        placeholder={t('auth.firstName')} 
                        required 
                        aria-label={t('auth.firstName')} 
                        className={`h-11 sm:h-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.firstName ? 'border-red-500' : ''}`} 
                    />
                    {formErrors.firstName && <p className="text-sm text-red-600 mt-1">{formErrors.firstName}</p>}
                </div>
                <div className="relative">
                    <Input 
                        value={details.lastName} 
                        onChange={(e) => { 
                            setDetails((d) => ({ ...d, lastName: e.target.value })); 
                            setFormErrors((prev) => ({...prev, lastName: validateField('lastName', e.target.value)})); 
                        }} 
                        placeholder={t('auth.lastName')} 
                        required 
                        aria-label={t('auth.lastName')} 
                        className={`h-11 sm:h-12 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.lastName ? 'border-red-500' : ''}`} 
                    />
                    {formErrors.lastName && <p className="text-sm text-red-600 mt-1">{formErrors.lastName}</p>}
                </div>
                <div className="relative">
                    <Input 
                        type={showPassword ? 'text' : 'password'} 
                        value={details.password} 
                        onChange={(e) => {
                            const newPassword = e.target.value;
                            setDetails((d) => ({ ...d, password: newPassword }));
                            setFormErrors((prev) => ({ ...prev, password: validateField('password', newPassword), confirmPassword: newPassword === details.confirmPassword ? '' : t('auth.passwordsDontMatch') }));
                            updatePasswordValidationUI(newPassword);
                        }} 
                        placeholder={t('auth.createPassword')} 
                        required 
                        aria-label="Password" 
                        className={`h-11 sm:h-12 pr-10 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.password ? 'border-red-500' : ''}`} 
                    />
                    <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)} 
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-600"
                    >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    {formErrors.password && <p className="text-sm text-red-600 mt-1">{formErrors.password}</p>}
                </div>
                <div className="relative">
                    <Input 
                        type={showConfirmPassword ? 'text' : 'password'} 
                        value={details.confirmPassword} 
                        onChange={(e) => {
                            const newConfirmPassword = e.target.value;
                            setDetails((d) => ({ ...d, confirmPassword: newConfirmPassword }));
                            setFormErrors((prev) => ({ ...prev, confirmPassword: newConfirmPassword === details.password ? '' : t('auth.passwordsDontMatch') }));
                        }} 
                        placeholder={t('auth.confirmYourPassword')} 
                        required 
                        aria-label="Confirm password" 
                        className={`h-11 sm:h-12 pr-10 border-gray-300 focus:border-pink-500 focus:ring-pink-500 rounded-lg transition-colors ${formErrors.confirmPassword ? 'border-red-500' : ''}`} 
                    />
                    <button 
                        type="button" 
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-600"
                    >
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    {formErrors.confirmPassword && <p className="text-sm text-red-600 mt-1">{formErrors.confirmPassword}</p>}
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                    <p className="font-medium">{t('auth.passwordMustInclude')}</p>
                    <ul className="space-y-1">
                        <li className={`flex items-center ${passwordRules.minLength ? 'text-green-500' : 'text-gray-500'}`}>
                            {passwordRules.minLength ? <CheckCircle className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />} 
                            {t('auth.passwordRuleMinLength')}
                        </li>
                        <li className={`flex items-center ${passwordRules.uppercase ? 'text-green-500' : 'text-gray-500'}`}>
                            {passwordRules.uppercase ? <CheckCircle className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />} 
                            {t('auth.passwordRuleUppercase')}
                        </li>
                        <li className={`flex items-center ${passwordRules.lowercase ? 'text-green-500' : 'text-gray-500'}`}>
                            {passwordRules.lowercase ? <CheckCircle className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />} 
                            {t('auth.passwordRuleLowercase')}
                        </li>
                        <li className={`flex items-center ${passwordRules.number ? 'text-green-500' : 'text-gray-500'}`}>
                            {passwordRules.number ? <CheckCircle className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />} 
                            {t('auth.passwordRuleNumber')}
                        </li>
                        <li className={`flex items-center ${passwordRules.specialChar ? 'text-green-500' : 'text-gray-500'}`}>
                            {passwordRules.specialChar ? <CheckCircle className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />} 
                            {t('auth.passwordRuleSpecial')}
                        </li>
                    </ul>
                    {passwordStrength && (
                        <p className={`font-medium ${passwordStrength === 'Weak' ? 'text-red-500' : passwordStrength === 'Medium' ? 'text-yellow-500' : 'text-green-500'}`}>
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
                                setFormErrors((prev) => ({ ...prev, terms: checked ? '' : t('auth.agreeToTerms') })); 
                            }} 
                            className="mt-1 h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded" 
                        />
                        <label htmlFor="terms" className="text-sm text-gray-600 cursor-pointer">
                            {t('auth.iAgreeTo')}{' '}
                            <Link to="/terms-and-conditions" className="font-medium text-pink-600 hover:underline">
                                {t('auth.termsOfService')}
                            </Link>{' '}
                            {t('auth.and')}{' '}
                            <Link to="/privacy-policy" className="font-medium text-pink-600 hover:underline">
                                {t('auth.privacyPolicy')}
                            </Link>
                        </label>
                    </div>
                    <div className="flex items-start gap-2">
                        <Checkbox 
                            id="marketing" 
                            checked={agreeToMarketing} 
                            onCheckedChange={(checked) => setAgreeToMarketing(checked === true)} 
                            className="mt-1 h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded" 
                        />
                        <label htmlFor="marketing" className="text-sm text-gray-600 cursor-pointer">
                            {t('auth.sendPromotionalEmails')}
                        </label>
                    </div>
                    {formErrors.terms && <p className="text-sm text-red-600">{formErrors.terms}</p>}
                </div>
            </div>
            {successMessage && <p className="text-sm text-pink-600">{successMessage}</p>}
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

