import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useSelector, useDispatch } from 'react-redux';
import { finalizeOnboarding } from '@/app/slices/authSlice';
import { useLanguage } from '@/contexts/LanguageContext';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const Check: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => <button className={className} {...props}>{children}</button>;
// --- END INLINE UI COMPONENTS ---

const ProfileSaved: React.FC = () => {
    const [, navigate] = useLocation();
    const dispatch = useDispatch();
    const { user } = useSelector((state: any) => state.auth);
    const { t } = useLanguage();
    const [isSaving, setIsSaving] = useState(false);

    // This is the final step, triggering the move to the main dashboard
    const handleAccessDashboard = async () => {
        setIsSaving(true);
        try {
            // This API call might update the user's role or status to 'active'
            await dispatch(finalizeOnboarding()).unwrap();
            navigate("/dashboard");
        } catch (error) {
            alert(t('onboarding.couldNotFinalize'));
            navigate("/dashboard"); // Navigate anyway on error
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="text-center px-2 sm:px-4">
            <div className="relative mb-4 sm:mb-6 md:mb-8 w-32 h-32 sm:w-48 sm:h-40 md:w-56 md:h-48 lg:w-64 lg:h-56 mx-auto">
                {/* Decorative background shapes - hide on very small screens */}
                <div className="hidden sm:block absolute rounded-full" style={{ width: "162px", height: "30px", left: "50%", top: "9px", transform: "translateX(-50%) rotate(-29.56deg)", backgroundColor: "rgba(255, 99, 233, 0.1)" }}></div>
                <div className="hidden sm:block absolute rounded-full" style={{ width: "144px", height: "30px", left: "50%", top: "122px", transform: "translateX(-50%) rotate(-29.56deg)", backgroundColor: "rgba(255, 99, 233, 0.1)" }}></div>
                <div className="hidden md:block absolute rounded-full" style={{ width: "40px", height: "30px", left: "200px", top: "26px", transform: "rotate(-29.56deg)", backgroundColor: "rgba(255, 99, 233, 0.1)" }}></div>
                <div className="hidden sm:block absolute rounded-full" style={{ width: "200px", height: "30px", left: "50%", top: "49px", transform: "translateX(-50%) rotate(-29.56deg)", backgroundColor: "rgba(255, 99, 233, 0.1)" }}></div>
                
                {/* Decorative dots - hide on very small screens */}
                <div className="hidden sm:block absolute left-8 top-2 w-2 h-2 rounded-full" style={{ backgroundColor: '#FF63E9' }}></div>
                <div className="hidden sm:block absolute left-32 top-1 w-1 h-1 rounded-full" style={{ backgroundColor: '#FF63E9', opacity: 0.6 }}></div>
                <div className="hidden sm:block absolute left-28 top-7 w-1 h-1 bg-gray-400 rounded-full"></div>
                <div className="hidden sm:block absolute left-20 top-20 w-1 h-1 rounded-full" style={{ backgroundColor: '#FF63E9', opacity: 0.4 }}></div>
                
                {/* Main Check Icon */}
                <div className="absolute rounded-full flex items-center justify-center" style={{ width: "100px", height: "100px", left: "50%", top: "50%", transform: "translate(-50%, -50%)", backgroundColor: '#FF63E9' }}>
                    <Check className="text-white" style={{ width: "60px", height: "60px", strokeWidth: 5 }}/>
                </div>
                <div className="hidden sm:block absolute rounded-full flex items-center justify-center" style={{ width: "139px", height: "140px", left: "50%", top: "42px", transform: "translateX(-50%)", backgroundColor: '#FF63E9' }}>
                    <Check className="text-white" style={{ width: "80px", height: "80px", strokeWidth: 5 }}/>
                </div>
            </div>
            
            <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-2 sm:mb-3 md:mb-4 px-2" style={{ color: '#FF63E9' }}>{t('onboarding.welcomeToTressMeeWithName').replace('{name}', user?.firstName || t('common.professional'))}</h1>
            <p className="text-gray-600 text-sm sm:text-base md:text-lg mb-4 sm:mb-6 md:mb-8 px-2">{t('onboarding.registrationComplete')}</p>
            
            <Button 
                onClick={handleAccessDashboard} 
                disabled={isSaving} 
                className="w-full max-w-xs sm:max-w-sm mx-auto py-2.5 sm:py-3 text-sm sm:text-base md:text-lg text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center min-h-[44px]"
                style={{
                    backgroundColor: isSaving ? '#E855D1' : '#FF63E9',
                }}
            >
                {isSaving ? t('onboarding.saving') : t('onboarding.accessYourDashboard')}
            </Button>
            
            <p className="text-gray-500 text-xs sm:text-sm mt-4 sm:mt-6 md:mt-8 px-2">
                {t('onboarding.needHelp')} <button onClick={() => navigate("/contact")} className="underline hover:opacity-80 transition-opacity" style={{ color: '#FF63E9' }}>{t('onboarding.contactUs')}</button> {t('onboarding.anytime')}
            </p>
        </div>
    );
};

export default ProfileSaved;