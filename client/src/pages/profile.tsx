import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'wouter';
import userApi from '@/api/userApi';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import Loader from '@/components/Loader';
import { colors } from '@/lib/colors';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const User: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></Icon>;
const Bell: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></Icon>;
const Lock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></Icon>;
const Trash2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></Icon>;
const Camera: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg></Icon>;
const ArrowUp: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="19" y2="5"/><polyline points="5 12 12 5 19 12"/></svg></Icon>;
const AlertTriangle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline'|'destructive'|'ghost', size?: 'sm', children: React.ReactNode }> = ({ children, className, variant, ...props }) => {
    let baseClasses = 'inline-flex items-center justify-center font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 px-4 py-2 text-sm';
    if (variant === 'destructive') baseClasses += ' bg-red-600 text-white hover:bg-red-700';
    else if (variant === 'outline') baseClasses += ' border border-gray-300 bg-transparent hover:bg-gray-100';
    else baseClasses += ' bg-gray-900 text-white hover:bg-gray-800';
    return <button className={`${baseClasses} ${className}`} {...props}>{children}</button>
};
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => <input {...props} className={`w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-pink-500 text-sm ${props.className}`} />;
const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = (props) => <label {...props} className={`block text-sm font-medium text-gray-700 mb-1 ${props.className}`} />;
const Switch: React.FC<{ checked: boolean, onCheckedChange: (checked: boolean) => void }> = ({ checked, onCheckedChange }) => (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onCheckedChange(!checked)} className={`${checked ? 'bg-[#FF63E9]' : 'bg-gray-200'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}>
        <span className={`${checked ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
    </button>
);
// --- END INLINE UI COMPONENTS ---

// navItems will be created inside the component to use translations

const SettingsCard: React.FC<{title: string, description: string, children: React.ReactNode, footerContent?: React.ReactNode}> = ({ title, description, children, footerContent }) => (
    <div className="rounded-lg border border-gray-200" style={{ backgroundColor: '#FAFAFA' }}>
        <div className="p-4 sm:p-6 border-b border-gray-200">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900">{title}</h3>
            <p className="mt-1 text-xs sm:text-sm text-gray-600">{description}</p>
        </div>
        <div className="p-4 sm:p-6">
            {children}
        </div>
        {footerContent && (
            <div className="p-4 sm:p-6 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-end">
                {footerContent}
            </div>
        )}
    </div>
);

const SidebarNavItem: React.FC<{label: string, icon: React.ReactNode, isActive: boolean, onClick: () => void}> = ({ label, icon, isActive, onClick }) => (
    <button 
        onClick={onClick}
        className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-pink-100 text-pink-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

export default function Profile() {
    const { t } = useLanguage();
    const [, navigate] = useLocation();
    const { user } = useSelector((state: any) => state.auth);
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    
    const navItems = [
        { id: 'editProfile', label: t('profile.editProfile') },
        { id: 'security', label: t('profile.passwordSecurity') },
        { id: 'notifications', label: t('profile.notifications') },
    ];

    // Get tab from URL or default to 'editProfile'
    const getTabFromUrl = () => {
        const params = new URLSearchParams(window.location.search);
        const tab = params.get('tab');
        const validTabs = ['editProfile', 'security', 'notifications'];
        return tab && validTabs.includes(tab) ? tab : 'editProfile';
    };
    
    const [activeTab, setActiveTab] = useState(getTabFromUrl);
    
    // Update URL when tab changes
    const handleTabChange = (tabId: string) => {
        setActiveTab(tabId);
        const currentPath = window.location.pathname;
        const url = new URL(window.location.href);
        url.searchParams.set('tab', tabId);
        navigate(currentPath + url.search, { replace: true });
    };
    
    // Sync tab with URL on mount and when URL changes (e.g., browser back/forward)
    useEffect(() => {
        const handlePopState = () => {
            const tab = getTabFromUrl();
            if (tab !== activeTab) {
                setActiveTab(tab);
            }
        };
        
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [activeTab]);
    const [profileData, setProfileData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        profileImage: ''
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [notificationSettings, setNotificationSettings] = useState({
        appointmentReminders: true,
        promotionalOffers: true,
        newsUpdates: false
    });

    // Fetch user data on mount
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setIsLoading(true);
                const response = await userApi.getCurrentUser();
                const userData = response.data.data.user || response.data.data;
                setProfileData({
                    firstName: userData.firstName || '',
                    lastName: userData.lastName || '',
                    email: userData.email || '',
                    phone: userData.phone || '',
                    profileImage: userData.profileImage || userData.avatar || `https://ui-avatars.com/api/?name=${userData.firstName || ''}+${userData.lastName || ''}`
                });
            } catch (error) {
                // Fallback to Redux user data
                if (user) {
                    setProfileData({
                        firstName: user.firstName || '',
                        lastName: user.lastName || '',
                        email: user.email || '',
                        phone: user.phone || '',
                        profileImage: user.profileImage || user.avatar || `https://ui-avatars.com/api/?name=${user.firstName || ''}+${user.lastName || ''}`
                    });
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserData();
    }, []);

    // Update profile data when user changes
    useEffect(() => {
        if (user && !profileData.firstName) {
            setProfileData({
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                phone: user.phone || '',
                profileImage: user.profileImage || user.avatar || `https://ui-avatars.com/api/?name=${user.firstName || ''}+${user.lastName || ''}`
            });
        }
    }, [user]);

    const handleSaveProfile = async () => {
        try {
            setIsLoading(true);
            await userApi.updateMyProfile(profileData);
            toast({
                title: t('profile.profileUpdated'),
                description: t('profile.profileUpdatedDesc'),
            });
        } catch (error: any) {
            toast({
                title: t('profile.error'),
                description: error.response?.data?.message || t('profile.failedToUpdateProfile'),
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdatePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast({
                title: t('profile.error'),
                description: t('profile.passwordsDoNotMatch'),
                variant: "destructive",
            });
            return;
        }

        if (passwordData.newPassword.length < 8) {
            toast({
                title: t('profile.error'),
                description: t('profile.passwordMinLength'),
                variant: "destructive",
            });
            return;
        }

        try {
            setIsLoading(true);
            // TODO: Implement password update API call
            // await userApi.updatePassword(passwordData);
            toast({
                title: t('profile.passwordUpdated'),
                description: t('profile.passwordUpdatedDesc'),
            });
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error: any) {
            toast({
                title: t('profile.error'),
                description: error.response?.data?.message || t('profile.failedToUpdatePassword'),
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveNotifications = async () => {
        try {
            setIsLoading(true);
            // TODO: Implement notification settings API call
            // await userApi.updateNotificationSettings(notificationSettings);
            toast({
                title: t('profile.preferencesUpdated'),
                description: t('profile.preferencesUpdatedDesc'),
            });
        } catch (error: any) {
            toast({
                title: t('profile.error'),
                description: error.response?.data?.message || t('profile.failedToUpdatePreferences'),
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        const confirmMessage = t('profile.deactivateAccountWarning') + '\n\n' + t('profile.confirmDeactivateAccount');
        if (window.confirm(confirmMessage)) {
            try {
                setIsLoading(true);
                await userApi.deleteCurrentUser();
                toast({
                    title: t('profile.accountDeleted'),
                    description: t('profile.accountDeletedDesc'),
                });
                // Redirect to home page after account deletion
                setTimeout(() => {
                    navigate('/');
                    window.location.reload(); // Force reload to clear auth state
                }, 1000);
            } catch (error: any) {
                toast({
                    title: t('profile.error'),
                    description: error.response?.data?.message || t('profile.failedToDeleteAccount'),
                    variant: "destructive",
                });
            } finally {
                setIsLoading(false);
            }
        }
    };

    if (isLoading && !profileData.firstName) {
        return <Loader fullScreen size="lg" text={t('profile.loadingProfile')} />;
    }

    return (
        <div className="min-h-screen bg-white" >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
                {/* Page Header */}
                <div className="mb-6 sm:mb-8 text-center">
                    <p className="text-xs sm:text-sm mb-2" style={{ color: colors.pink }}>
                        {t('profile.manageAccountSettings')}
                    </p>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">
                        {t('profile.settings')}
                    </h1>
                </div>

                {/* Navigation Tabs */}
                <div className="mb-6 sm:mb-8 overflow-x-auto border border-gray-200 rounded-lg" style={{ backgroundColor: '#F3F4F6', padding: '0' }}>
                    <div className="flex min-w-max sm:min-w-0">
                        {navItems.map((item, index) => (
                            <button
                                key={item.id}
                                onClick={() => handleTabChange(item.id)}
                                className={`flex items-center justify-center px-2 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                                    activeTab === item.id
                                        ? 'bg-[#FF63E9] text-white' 
                                        : 'bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                                style={{
                                    borderRadius: activeTab === item.id && index === 0 ? '0.375rem 0 0 0.375rem' : activeTab === item.id && index === navItems.length - 1 ? '0 0.375rem 0.375rem 0' : '0',
                                    borderRight: activeTab !== item.id && index !== navItems.length - 1 ? '1px solid #E5E7EB' : 'none',
                                    flex: '1'
                                }}
                            >
                                <span className="hidden sm:inline">{item.label}</span>
                                <span className="sm:hidden">{item.label.split(' ')[0]}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Content */}
                <main className="space-y-6 sm:space-y-8">
                        {activeTab === 'editProfile' && (
                            <SettingsCard title={t('profile.personalInformation')} description={t('profile.updateProfileDetails')} footerContent={<Button onClick={handleSaveProfile} disabled={isLoading} className="!bg-[#FF63E9] !text-white hover:!bg-[#FF63E9]/90 text-sm sm:text-base touch-manipulation min-h-[44px] w-full sm:w-auto">{isLoading ? t('profile.saving') : t('profile.saveChanges')}</Button>}>
                                <div className="space-y-4 sm:space-y-5 md:space-y-6">
                                    {/* Profile Picture and Upload */}
                                    <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
                                        <div className="flex-shrink-0 self-center sm:self-auto">
                                            <img 
                                                src={profileData.profileImage} 
                                                alt="Profile" 
                                                className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full object-cover" 
                                            />
                                        </div>
                                        <div className="flex-1 w-full">
                                            <div className="border-2 border-dashed border-gray-300 rounded-md p-3 sm:p-4 flex flex-col items-center justify-center cursor-pointer hover:border-[#FF63E9] transition-colors touch-manipulation min-h-[100px]">
                                                <ArrowUp className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500 mb-2" />
                                                <span className="text-xs sm:text-sm text-gray-700 font-medium text-center">{t('profile.changeProfilePicture')}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Input Fields */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                        <div>
                                            <Label htmlFor="firstName" className="text-xs sm:text-sm">{t('profile.firstName')}</Label>
                                            <Input 
                                                id="firstName" 
                                                value={profileData.firstName} 
                                                onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                                                className="text-sm sm:text-base"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="lastName" className="text-xs sm:text-sm">{t('profile.lastName')}</Label>
                                            <Input 
                                                id="lastName" 
                                                value={profileData.lastName} 
                                                onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                                                className="text-sm sm:text-base"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="email" className="text-xs sm:text-sm">{t('profile.emailAddress')}</Label>
                                        <Input 
                                            id="email" 
                                            type="email" 
                                            value={profileData.email} 
                                            onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                                            className="text-sm sm:text-base"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="phone" className="text-xs sm:text-sm">{t('profile.phoneNumber')}</Label>
                                        <Input 
                                            id="phone" 
                                            type="tel" 
                                            value={profileData.phone} 
                                            onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                                            className="text-sm sm:text-base"
                                        />
                                    </div>
                                </div>
                            </SettingsCard>
                        )}
                        {activeTab === 'security' && (
                            <>
                                <SettingsCard title={t('profile.changePassword')} description={t('profile.passwordSecurityDesc')} footerContent={<Button onClick={handleUpdatePassword} disabled={isLoading} className="!bg-[#FF63E9] !text-white hover:!bg-[#FF63E9]/90 text-sm sm:text-base touch-manipulation min-h-[44px] w-full sm:w-auto">{isLoading ? t('profile.updating') : t('profile.updatePassword')}</Button>}>
                                    <div className="space-y-3 sm:space-y-4">
                                        <div>
                                            <Label htmlFor="currentPassword" className="text-xs sm:text-sm">{t('profile.currentPassword')}</Label>
                                            <Input 
                                                id="currentPassword" 
                                                type="password" 
                                                value={passwordData.currentPassword}
                                                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                                className="text-sm sm:text-base"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="newPassword" className="text-xs sm:text-sm">{t('profile.newPassword')}</Label>
                                            <Input 
                                                id="newPassword" 
                                                type="password" 
                                                value={passwordData.newPassword}
                                                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                                className="text-sm sm:text-base"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="confirmPassword" className="text-xs sm:text-sm">{t('profile.confirmNewPassword')}</Label>
                                            <Input 
                                                id="confirmPassword" 
                                                type="password" 
                                                value={passwordData.confirmPassword}
                                                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                                className="text-sm sm:text-base"
                                            />
                                        </div>
                                    </div>
                                </SettingsCard>
                                <div className="bg-red-50 border-l-4 border-red-400 p-4 sm:p-5 md:p-6 rounded-r-lg">
                                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-0">
                                        <div className="flex-shrink-0"><AlertTriangle className="h-5 w-5 text-red-400" /></div>
                                        <div className="sm:ml-3 flex-1 min-w-0">
                                            <h3 className="text-base sm:text-lg font-bold text-red-800">{t('profile.deactivateAccount')}</h3>
                                            <div className="mt-2 text-xs sm:text-sm text-red-700">
                                                <p>{t('profile.deactivateAccountWarning')}</p>
                                            </div>
                                            <div className="mt-4"><Button variant="destructive" onClick={handleDeleteAccount} disabled={isLoading} className="w-full sm:w-auto text-sm sm:text-base touch-manipulation min-h-[44px]">{isLoading ? t('profile.deactivating') : t('profile.deactivateMyAccount')}</Button></div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                        {activeTab === 'notifications' && (
                            <SettingsCard title={t('profile.notificationSettings')} description={t('profile.notificationSettingsDesc')} footerContent={<Button onClick={handleSaveNotifications} disabled={isLoading} className="!bg-[#FF63E9] !text-white hover:!bg-[#FF63E9]/90 text-sm sm:text-base touch-manipulation min-h-[44px] w-full sm:w-auto">{isLoading ? t('profile.saving') : t('profile.savePreferences')}</Button>}>
                                <div className="space-y-2 sm:space-y-3">
                                    <div className="flex items-center justify-between p-2.5 sm:p-3 border border-gray-300 rounded-lg" style={{ backgroundColor: '#FAFAFA' }}>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs sm:text-sm text-gray-700 font-normal">{t('profile.appointmentReminders')}</p>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <Switch 
                                                checked={notificationSettings.appointmentReminders} 
                                                onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, appointmentReminders: checked})} 
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-2.5 sm:p-3 border border-gray-300 rounded-lg" style={{ backgroundColor: '#FAFAFA' }}>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs sm:text-sm text-gray-700 font-normal">{t('profile.promotionalOffers')}</p>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <Switch 
                                                checked={notificationSettings.promotionalOffers} 
                                                onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, promotionalOffers: checked})} 
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-2.5 sm:p-3 border border-gray-300 rounded-lg" style={{ backgroundColor: '#FAFAFA' }}>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs sm:text-sm text-gray-700 font-normal">{t('profile.newsUpdates')}</p>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <Switch 
                                                checked={notificationSettings.newsUpdates} 
                                                onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, newsUpdates: checked})} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </SettingsCard>
                        )}
                    </main>
            </div>
        </div>
    );
}