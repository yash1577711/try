// src/pages/ProSettings.tsx

import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useSelector, useDispatch } from 'react-redux';
import professionalApi from "@/api/professionalApi";
import userApi from "@/api/userApi";
import loyaltyApi from "@/api/loyaltyApi";
import authApi from "@/api/authApi";
import { updateUserAvatar } from "@/app/slices/authSlice";
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AddressAutocomplete, AddressDetails } from "@/components/AddressAutocomplete";
import { useProfessionalPlan } from "@/hooks/useProfessionalPlan";
import { useLanguage } from "@/contexts/LanguageContext";
import Loader from "@/components/Loader";
import { colors } from '@/lib/colors';
import imageCompression from 'browser-image-compression';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const User: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></Icon>;
const Briefcase: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg></Icon>;
const Calendar: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg></Icon>;
const Bell: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></Icon>;
const Lock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></Icon>;
const Camera: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg></Icon>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Mail: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg></Icon>;
const Phone: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg></Icon>;
const Instagram: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></Icon>;
const Facebook: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></Icon>;
const TikTok: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.85 2.85 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"></path></svg></Icon>;
const Upload: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline'|'destructive'|'ghost', size?: 'sm'|'icon', children: React.ReactNode }> = ({ children, className = '', variant, size, ...props }) => {
    let baseClasses = 'inline-flex items-center justify-center font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500';
    if (size === 'sm') baseClasses += ' px-3 py-1.5 text-sm';
    else if (size === 'icon') baseClasses += ' h-9 w-9';
    else baseClasses += ' px-4 py-2 text-base';
    
    if (variant === 'destructive') baseClasses += ' bg-red-600 text-white hover:bg-red-700';
    else if (variant === 'outline') baseClasses += ' border border-gray-300 bg-transparent hover:bg-gray-100';
    else if (variant === 'ghost') baseClasses += ' hover:bg-gray-100';
    else if (!className.includes('bg-')) baseClasses += ' bg-gray-900 text-white hover:bg-gray-800';
    
    return <button className={`${baseClasses} ${className}`} {...props}>{children}</button>
};
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => <input {...props} className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-sm ${props.className}`} />;
const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = (props) => <label {...props} className={`block text-sm font-medium text-gray-700 mb-1 ${props.className}`} />;
const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => <textarea {...props} className={`w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-sm ${props.className}`} />;
const Switch: React.FC<{ checked: boolean, onCheckedChange: (checked: boolean) => void }> = ({ checked, onCheckedChange }) => (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onCheckedChange(!checked)} className={`${checked ? 'bg-[#FF63E9]' : 'bg-gray-200'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}>
        <span className={`${checked ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
    </button>
);
const Badge: React.FC<{ children: React.ReactNode, className?: string}> = ({children, className}) => <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 ${className}`}>{children}</span>;
// --- END INLINE UI COMPONENTS ---

// --- HOOKS & HELPERS ---
const useToast = () => ({ toast: (options: { title: string; description?: string; variant?: string }) => alert(`${options.title}\n${options.description || ''}`) });

const SettingsCard: React.FC<{title: string, description: string, children: React.ReactNode, footerContent?: React.ReactNode}> = ({ title, description, children, footerContent }) => (
    <div className="rounded-lg border border-gray-200 shadow-sm" style={{ backgroundColor: '#FAFAFA' }}>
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

const TabNavItem: React.FC<{label: string, isActive: boolean, onClick: () => void, isFirst?: boolean, isLast?: boolean}> = ({ label, isActive, onClick, isFirst, isLast }) => (
    <button 
        onClick={onClick}
        className={`flex items-center justify-center px-2 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium transition-colors ${
            isActive 
                ? 'bg-[#FF63E9] text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-50'
        }`}
        style={{
            borderRadius: isActive && isFirst ? '0.375rem 0 0 0.375rem' : isActive && isLast ? '0 0.375rem 0.375rem 0' : '0',
            borderRight: !isActive && !isLast ? '1px solid #E5E7EB' : 'none',
            flex: '1'
        }}
    >
        <span className="hidden sm:inline">{label}</span>
        <span className="sm:hidden">{label.split(' ')[0]}</span>
    </button>
);

const getNavItems = (t: (key: string) => string) => [
    { id: 'profile', label: t('proSettings.profile') },
    { id: 'business', label: t('proSettings.business') },
    { id: 'account', label: t('proSettings.accountSecurity') },
    { id: 'notifications', label: t('proSettings.notifications') },
];
// --- END HELPER & CHILD COMPONENTS ---


export default function ProSettings() {
    const { t, language } = useLanguage();
    const { toast } = useToast();
    const [, navigate] = useLocation();
    const dispatch = useDispatch();
    const queryClient = useQueryClient();
    const { isPro } = useProfessionalPlan();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const navItems = getNavItems(t);
    
    // Get tab from URL or default to 'profile'
    const getTabFromUrl = () => {
        const params = new URLSearchParams(window.location.search);
        const tab = params.get('tab');
        const validTabs = ['profile', 'business', 'account', 'notifications'];
        return tab && validTabs.includes(tab) ? tab : 'profile';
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
    
    const [profileData, setProfileData] = useState<any>({location: {}, socialMedia: {}});
    const [businessData, setBusinessData] = useState<any>({});
    const [serviceLocations, setServiceLocations] = useState<string[]>([]);
    const [accountData, setAccountData] = useState<any>({ paymentMethods: [], notificationSettings: {} });
    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loyaltyData, setLoyaltyData] = useState<any>({
        pointsPerBooking: 0,
        pointsThreshold: 10,
        rewardType: 'fixed_amount',
        rewardValue: 10,
        rewardValidityDays: 90,
        isActive: false
    });
    
    const [currentTag, setCurrentTag] = useState("");
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    const [selectedImagePreview, setSelectedImagePreview] = useState<string | null>(null);
    const [fullAddress, setFullAddress] = useState("");
    const [isAddressSelected, setIsAddressSelected] = useState(false);
    const addressInputRef = React.useRef<HTMLInputElement>(null);
    
    // Fetch loyalty program
    const { data: loyaltyProgramData, isLoading: isLoadingLoyalty } = useQuery({
        queryKey: ['loyaltyProgram'],
        queryFn: async () => {
            const response = await loyaltyApi.getProfessionalConfig();
            return response.data.data;
        },
        staleTime: 5 * 60 * 1000,
    });

    // Fetch professional rewards list
    const { data: rewardsData, isLoading: isLoadingRewards, refetch: refetchRewards } = useQuery({
        queryKey: ['professionalRewards'],
        queryFn: async () => {
            const response = await loyaltyApi.getProfessionalRewards();
            return response.data.data;
        },
        enabled: loyaltyData.isActive, // Only fetch if loyalty program is active
        staleTime: 2 * 60 * 1000,
    });
    
    useEffect(() => {
        if (loyaltyProgramData?.loyaltyProgram) {
            const program = loyaltyProgramData.loyaltyProgram;
            setLoyaltyData({
                pointsPerBooking: program.pointsPerBooking || 0,
                pointsThreshold: program.pointsThreshold || 10,
                rewardType: program.rewardType || 'fixed_amount',
                rewardValue: program.rewardValue || 10,
                rewardValidityDays: program.rewardValidityDays || 90,
                isActive: program.isActive !== undefined ? program.isActive : false
            });
        }
    }, [loyaltyProgramData]);

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            try {
                const response = await professionalApi.getProSettings();
                const data = response.data.data;
                
                const location = data.location || {};
                setProfileData({
                    firstName: data.firstName || '', lastName: data.lastName || '', businessName: data.businessName || '',
                    email: data.email || '', phone: data.phone || '', specialties: data.specialties || [], bio: data.bio || '',
                    location: location, socialMedia: { instagram: '', facebook: '', tiktok: '', ...(data.socialMedia || {}) }, profileImage: data.profileImage || `https://ui-avatars.com/api/?name=${data.firstName}+${data.lastName}`
                });
                
                // Set full address from location data if available
                if (location.address) {
                    const addressParts = [location.address, location.city, location.province, location.postalCode].filter(Boolean);
                    setFullAddress(addressParts.join(', '));
                    setIsAddressSelected(true);
                } else {
                    setFullAddress('');
                    setIsAddressSelected(false);
                }

                const availabilityObject = (data.workingHours || []).reduce((acc: any, day: any) => {
                    acc[day.day.toLowerCase()] = { isAvailable: day.isAvailable, startTime: day.startTime || '', endTime: day.endTime || '' };
                    return acc;
                }, {});
                setBusinessData({
                    experienceLevel: data.experienceLevel || 'beginner', availableAt: data.availableAt || 'salon',
                    serviceRadius: data.serviceRadius || '', travelFee: data.travelFee || 0,
                    travelMethod: data.travelMethod || '',
                });

                // Load service locations from backend
                setServiceLocations(data.serviceLocationOptions || []);

                console.log('🔧 Account data received:', data);
                console.log('🔧 Payment methods type:', typeof data.paymentMethods, data.paymentMethods);
                
                // Ensure paymentMethods is always an array
                let paymentMethodsArray = [];
                if (Array.isArray(data.paymentMethods)) {
                    paymentMethodsArray = data.paymentMethods;
                } else if (data.paymentMethods && typeof data.paymentMethods === 'object') {
                    // Transform object format to array format
                    if (data.paymentMethods.acceptsCash) paymentMethodsArray.push('cash');
                    if (data.paymentMethods.acceptsInterac) paymentMethodsArray.push('interac');
                    if (data.paymentMethods.acceptsCard) paymentMethodsArray.push('credit-debit');
                }
                
                // Create a new object to ensure React detects the state change
                setAccountData({
                    paymentMethods: [...paymentMethodsArray], // Create new array reference
                    notificationSettings: { ...(data.notificationSettings || { email: false, sms: false }) },
                });

            } catch (error) { 
                toast({ title: t('proSettings.error'), description: t('proSettings.couldNotLoad'), variant: "destructive" });
            } finally { 
                setIsLoading(false); 
            }
        };
        fetchSettings();
    }, []);
    
    const handleSave = async (apiCall: Function, data: any, successMessage: string, section: 'profile' | 'business' | 'account') => {
        setIsSaving(true);
        try {
            const response = await apiCall(data);
            
            // If saving loyalty program, refresh the data
            if (section === 'business' && data.hasOwnProperty('isActive')) {
                queryClient.invalidateQueries({ queryKey: ['loyaltyProgram'] });
            }
            
            // If saving account settings, update UI from response data (no need to refetch)
            if (section === 'account') {
                try {
                    // The backend now returns the updated payment methods in the response
                    const responseData = response.data?.data || {};
                    
                    if (responseData.paymentMethods) {
                        // Use the payment methods from the response
                        const paymentMethodsArray = Array.isArray(responseData.paymentMethods) 
                            ? responseData.paymentMethods 
                            : [];
                        
                        console.log('💳 Updated payment methods from response:', paymentMethodsArray);
                        setAccountData((prev: any) => ({
                            ...prev,
                            paymentMethods: [...paymentMethodsArray], // Create new array reference
                        }));
                    }
                    
                    if (responseData.notificationSettings) {
                        setAccountData((prev: any) => ({
                            ...prev,
                            notificationSettings: { ...responseData.notificationSettings },
                        }));
                    }
                } catch (updateError) {
                    console.error('Error updating UI from response:', updateError);
                    // Fallback: refetch if response doesn't have the data
                    try {
                        await new Promise(resolve => setTimeout(resolve, 500));
                        const settingsResponse = await professionalApi.getProSettings();
                        const settingsData = settingsResponse.data.data;
                        
                        let paymentMethodsArray = [];
                        if (Array.isArray(settingsData.paymentMethods)) {
                            paymentMethodsArray = settingsData.paymentMethods;
                        } else if (settingsData.paymentMethods && typeof settingsData.paymentMethods === 'object') {
                            if (settingsData.paymentMethods.acceptsCash) paymentMethodsArray.push('cash');
                            if (settingsData.paymentMethods.acceptsInterac) paymentMethodsArray.push('interac');
                            if (settingsData.paymentMethods.acceptsCard) paymentMethodsArray.push('credit-debit');
                        }
                        
                        console.log('💳 Refetched payment methods (fallback):', paymentMethodsArray);
                        setAccountData((prev: any) => ({
                            ...prev,
                            paymentMethods: [...paymentMethodsArray],
                            notificationSettings: { ...(settingsData.notificationSettings || { email: false, sms: false }) },
                        }));
                    } catch (refetchError) {
                        console.error('Error refetching settings:', refetchError);
                    }
                }
            }
            
            // Settings saved successfully - no toast notification
        } catch (error: any) {
            // Silently handle errors - no toast notification
            console.error('Error saving settings:', error);
        } finally {
            setIsSaving(false);
        }
    };
    
    const handlePaymentMethodChange = async (method: string) => {
        const currentMethods = Array.isArray(accountData.paymentMethods) ? accountData.paymentMethods : [];
        const newMethods = currentMethods.includes(method)
            ? currentMethods.filter((m: string) => m !== method)
            : [...currentMethods, method];
        
        const newAccountData = { ...accountData, paymentMethods: newMethods };
        console.log('💳 Saving payment methods:', newMethods);
        
        // Don't update state optimistically - wait for save to complete
        // The refetch in handleSave will update the state with the correct values
        await handleSave(professionalApi.updateAccountSettings, newAccountData, t('proSettings.paymentMethodsUpdated'), "account");
    };

    const handleNotificationChange = (type: 'email' | 'sms', value: boolean) => {
        const newSettings = { ...accountData.notificationSettings, [type]: value };
        const newAccountData = { ...accountData, notificationSettings: newSettings };
        setAccountData(newAccountData);
        handleSave(professionalApi.updateAccountSettings, newAccountData, t('proSettings.notificationSettingsUpdated'), "account");
    };

    const handleServiceLocationChange = (location: string) => {
        const updatedLocations = serviceLocations.includes(location)
            ? serviceLocations.filter(loc => loc !== location)
            : [...serviceLocations, location];
        setServiceLocations(updatedLocations);
        
        // Clear travelMethod if "travel_to_client" is unchecked
        if (location === 'travel_to_client' && !updatedLocations.includes('travel_to_client')) {
            setBusinessData({...businessData, travelMethod: ''});
        }
    };

    const handleAddressSelect = (details: AddressDetails) => {
        setProfileData({
            ...profileData,
            location: {
                address: details.street,
                city: details.city,
                province: details.province,
                postalCode: details.postalCode,
                coordinates: details.lat && details.lng ? {
                    type: 'Point',
                    coordinates: [details.lng, details.lat]
                } : undefined
            }
        });
        setFullAddress(details.fullAddress);
        setIsAddressSelected(true);
    };

    const clearAddress = () => {
        setFullAddress('');
        setIsAddressSelected(false);
        setProfileData({
            ...profileData,
            location: {
                address: '',
                city: '',
                province: '',
                postalCode: ''
            }
        });
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast({ title: t('proSettings.error'), description: t('proSettings.selectValidImage'), variant: "destructive" });
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast({ title: t('proSettings.error'), description: t('proSettings.imageSizeLimit'), variant: "destructive" });
            return;
        }

        setIsUploadingImage(true);
        try {
            // Compress image before upload (matches backend resizing: 400x400)
            const options = {
                maxSizeMB: 1,
                maxWidthOrHeight: 400,
                useWebWorker: true,
                initialQuality: 0.85
            };
            
            const compressedFile = await imageCompression(file, options);
            
            // Create preview URL from compressed file
            const previewUrl = URL.createObjectURL(compressedFile);
            setSelectedImagePreview(previewUrl);

            // Create a new File object with proper name and type for FormData
            // Preserve the mimetype from the compressed file (imageCompression sets it correctly)
            // Use the original file's extension or default to jpg/jpeg
            const originalExtension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
            const mimeType = compressedFile.type || (originalExtension === 'png' ? 'image/png' : 'image/jpeg');
            // Ensure the filename has a valid extension matching the mimetype
            const extension = mimeType.includes('png') ? 'png' : 'jpg';
            const fileName = `profile-image.${extension}`;
            
            const fileToUpload = new File([compressedFile], fileName, { 
                type: mimeType,
                lastModified: Date.now()
            });

            const formData = new FormData();
            formData.append('profileImage', fileToUpload);

            const response = await professionalApi.updateProfileImage(formData);
            
            // Update the profile image in state
            setProfileData({ ...profileData, profileImage: response.data.data.avatarUrl });
            
            // Update the user avatar in Redux state (for header update)
            dispatch(updateUserAvatar(response.data.data.avatarUrl));
            
            // Clear preview
            setSelectedImagePreview(null);
            URL.revokeObjectURL(previewUrl);
            
            toast({ title: t('proSettings.success'), description: t('proSettings.profileImageUpdated') });
        } catch (error) {
            console.error('Error uploading image:', error);
            toast({ title: t('proSettings.error'), description: t('proSettings.failedToUpload'), variant: "destructive" });
            
            // Clear preview on error
            setSelectedImagePreview(null);
        } finally {
            setIsUploadingImage(false);
        }
    };

    const handleSpecialtyKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') { 
        e.preventDefault(); 
        const newTag = currentTag.trim(); 
        const specialties = profileData.specialties || []; 
        if (newTag && specialties.length < 3 && !specialties.includes(newTag)) { 
            setProfileData({ ...profileData, specialties: [...specialties, newTag] }); 
            setCurrentTag(""); 
        } 
      }
    };
    
    const removeSpecialty = (tagToRemove: string) => setProfileData({ ...profileData, specialties: profileData.specialties.filter((tag: string) => tag !== tagToRemove) });
    
    const handleUpdatePassword = async () => {
        if (!passwordData.oldPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            toast({ title: t('proSettings.error'), description: t('proSettings.fillAllPasswordFields'), variant: "destructive" });
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast({ title: t('proSettings.error'), description: t('proSettings.passwordsDoNotMatch'), variant: "destructive" });
            return;
        }

        if (passwordData.newPassword.length < 8) {
            toast({ title: t('proSettings.error'), description: t('proSettings.passwordMinLength'), variant: "destructive" });
            return;
        }

        try {
            setIsSaving(true);
            await authApi.changePassword({
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword
            });
            toast({ title: t('proSettings.success'), description: t('proSettings.passwordUpdated') });
            setPasswordData({
                oldPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error: any) {
            console.error('Failed to update password:', error);
            toast({ 
                title: t('proSettings.error'), 
                description: error.response?.data?.message || t('proSettings.failedToUpdatePassword'), 
                variant: "destructive" 
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm(t('proSettings.confirmDeleteAccount'))) {
            try {
                await userApi.deleteCurrentUser();
                toast({ title: t('proSettings.accountDeleted') });
                navigate("/");
            } catch (error) {
                toast({ title: t('proSettings.error'), description: t('proSettings.couldNotDeleteAccount'), variant: "destructive" });
            }
        }
    };

    if (isLoading) return <Loader fullScreen size="lg" />;

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
                <div className="mb-6 sm:mb-8 text-center">
                    <p className="text-xs sm:text-sm mb-2" style={{ color: colors.pink }}>{t('proSettings.description')}</p>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">{t('proSettings.title')}</h1>
                </div>
                
                {/* Horizontal Tabs */}
                <div className="mb-6 sm:mb-8 overflow-x-auto border border-gray-200 rounded-lg" style={{ backgroundColor: '#F3F4F6', padding: '0' }}>
                    <div className="flex min-w-max sm:min-w-0">
                        {navItems.map((item, index) => (
                            <TabNavItem 
                                key={item.id} 
                                label={item.label} 
                                isActive={activeTab === item.id} 
                                onClick={() => handleTabChange(item.id)}
                                isFirst={index === 0}
                                isLast={index === navItems.length - 1}
                            />
                        ))}
                    </div>
                </div>

                <main className="space-y-6 sm:space-y-8">
                        {activeTab === 'profile' && (
                            <SettingsCard 
                                title={t('proSettings.publicProfileInformation')} 
                                description={t('proSettings.publicProfileDescription')} 
                                footerContent={
                                    <Button 
                                        disabled={isSaving} 
                                        onClick={() => handleSave(professionalApi.updateProfileSettings, profileData, t('proSettings.profileUpdated'), "profile")}
                                        className="w-full sm:w-auto text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white"
                                        style={{
                                            backgroundColor: isSaving ? '#E855D1' : '#FF63E9',
                                        }}
                                    >
                                        {isSaving ? t('onboarding.saving') : t('proSettings.saveChanges')}
                                    </Button>
                                }
                            >
                                <div className="space-y-4 sm:space-y-6">
                                    {/* Profile Picture Section */}
                                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                                        <img 
                                            src={selectedImagePreview || profileData.profileImage} 
                                            alt="Profile" 
                                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover flex-shrink-0" 
                                        />
                                        <div className="relative flex-1 w-full sm:w-auto">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                disabled={isUploadingImage}
                                            />
                                            <div className="border border-gray-300 rounded-lg p-3 sm:p-4 flex items-center justify-center space-x-2 bg-white">
                                                <Upload className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                                                <span className="text-xs sm:text-sm text-gray-400">{t('proSettings.changeProfilePicture')}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Form Fields Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                        <div>
                                            <Label htmlFor="firstName" className="text-xs sm:text-sm">{t('proSettings.firstName')}</Label>
                                            <Input id="firstName" value={profileData.firstName} onChange={e => setProfileData({...profileData, firstName: e.target.value})} className="text-xs sm:text-sm" />
                                        </div>
                                        <div>
                                            <Label htmlFor="lastName" className="text-xs sm:text-sm">{t('proSettings.lastName')}</Label>
                                            <Input id="lastName" value={profileData.lastName} onChange={e => setProfileData({...profileData, lastName: e.target.value})} className="text-xs sm:text-sm" />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <Label htmlFor="businessName" className="text-xs sm:text-sm">{t('proSettings.businessName')}</Label>
                                        <Input id="businessName" value={profileData.businessName} onChange={e => setProfileData({...profileData, businessName: e.target.value})} className="text-xs sm:text-sm" />
                                    </div>
                                    
                                    <div>
                                        <Label htmlFor="email" className="text-xs sm:text-sm">{t('proSettings.emailAddress')}</Label>
                                        <Input id="email" type="email" value={profileData.email} onChange={e => setProfileData({...profileData, email: e.target.value})} className="text-xs sm:text-sm" />
                                    </div>
                                    
                                    <div>
                                        <Label htmlFor="fullAddress" className="text-xs sm:text-sm">{t('proSettings.fullAddress')}</Label>
                                        <AddressAutocomplete
                                            value={fullAddress}
                                            onChange={(val) => {
                                                setFullAddress(val);
                                                setIsAddressSelected(false);
                                            }}
                                            onAddressSelect={handleAddressSelect}
                                            inputRef={addressInputRef}
                                            placeholder={t('proSettings.enterFullAddress')}
                                            className="h-[42px] sm:h-[46px] text-xs sm:text-sm"
                                        />
                                    </div>
                                    
                                    <div>
                                        <Label htmlFor="phone" className="text-xs sm:text-sm">{t('proSettings.phoneNumber')}</Label>
                                        <Input id="phone" type="tel" value={profileData.phone} onChange={e => setProfileData({...profileData, phone: e.target.value})} className="text-xs sm:text-sm" />
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                                        <div>
                                            <Label htmlFor="city" className="text-xs sm:text-sm">{t('proSettings.city')}</Label>
                                            <Input id="city" value={profileData.location.city || ''} onChange={e => setProfileData({...profileData, location: {...profileData.location, city: e.target.value}})} className="text-xs sm:text-sm" />
                                        </div>
                                        <div>
                                            <Label htmlFor="province" className="text-xs sm:text-sm">{t('proSettings.province')}</Label>
                                            <Input id="province" value={profileData.location.province || ''} onChange={e => setProfileData({...profileData, location: {...profileData.location, province: e.target.value}})} className="text-xs sm:text-sm" />
                                        </div>
                                        <div>
                                            <Label htmlFor="postalCode" className="text-xs sm:text-sm">{t('proSettings.postalCode')}</Label>
                                            <Input id="postalCode" value={profileData.location.postalCode || ''} onChange={e => setProfileData({...profileData, location: {...profileData.location, postalCode: e.target.value}})} className="text-xs sm:text-sm" />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <Label htmlFor="bio" className="text-xs sm:text-sm">{t('proSettings.bio')}</Label>
                                        <Textarea id="bio" value={profileData.bio} onChange={e => setProfileData({...profileData, bio: e.target.value})} rows={4} placeholder={t('proSettings.bioPlaceholder')} className="text-xs sm:text-sm"/>
                                    </div>
                                    
                                    <div>
                                        <Label className="text-xs sm:text-sm">{t('proSettings.specialties')}</Label>
                                        <Input value={currentTag} onChange={e => setCurrentTag(e.target.value)} onKeyDown={handleSpecialtyKeyDown} placeholder={t('proSettings.specialtyPlaceholder')} className="text-xs sm:text-sm" />
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {(profileData.specialties || []).map((tag: string) => (
                                                <Badge key={tag} className="text-xs">
                                                    {tag} 
                                                    <button onClick={() => removeSpecialty(tag)} className="ml-1">
                                                        <X className="w-3"/>
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <Label className="text-xs sm:text-sm">{t('proSettings.instagramUrl')}</Label>
                                        <Input value={profileData.socialMedia.instagram || ''} onChange={e => setProfileData({...profileData, socialMedia: {...profileData.socialMedia, instagram: e.target.value}})} placeholder={t('proSettings.instagramPlaceholder')} className="text-xs sm:text-sm" />
                                    </div>
                                    
                                    <div>
                                        <Label className="text-xs sm:text-sm">{t('proSettings.facebookUrl')}</Label>
                                        <Input value={profileData.socialMedia.facebook || ''} onChange={e => setProfileData({...profileData, socialMedia: {...profileData.socialMedia, facebook: e.target.value}})} placeholder={t('proSettings.facebookPlaceholder')} className="text-xs sm:text-sm" />
                                    </div>
                                    
                                    <div>
                                        <Label className="text-xs sm:text-sm">{t('proSettings.tiktokUrl')}</Label>
                                        <Input value={profileData.socialMedia.tiktok || ''} onChange={e => setProfileData({...profileData, socialMedia: {...profileData.socialMedia, tiktok: e.target.value}})} placeholder={t('proSettings.tiktokPlaceholder')} className="text-xs sm:text-sm" />
                                    </div>
                                </div>
                            </SettingsCard>
                        )}
                         {activeTab === 'business' && (
                            <>
                            <SettingsCard title={t('proSettings.businessSettings')} description={t('proSettings.businessDescription')} footerContent={<Button disabled={isSaving} className="w-full sm:w-auto text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white" style={{ backgroundColor: isSaving ? '#E855D1' : '#FF63E9' }} onClick={async () => {
                                setIsSaving(true);
                                try {
                                    // Save business settings
                                    await professionalApi.updateBusinessSettings({
                                        ...businessData, 
                                        serviceLocationOptions: serviceLocations,
                                        travelMethod: serviceLocations.includes('travel_to_client') ? businessData.travelMethod : undefined
                                    });
                                    
                                    // Invalidate search results cache so service cards reflect updated homeService status
                                    queryClient.invalidateQueries({ queryKey: ['searchResults'] });
                                    queryClient.invalidateQueries({ queryKey: ['topProfessionals'] });
                                    
                                    // Save loyalty program settings if active
                                    if (loyaltyData.isActive) {
                                        await loyaltyApi.updateProfessionalConfig(loyaltyData);
                                        queryClient.invalidateQueries({ queryKey: ['loyaltyProgram'] });
                                    }
                                    
                                    // Settings saved successfully - no toast notification
                                } catch (error: any) {
                                    // Silently handle errors - no toast notification
                                    console.error('Error saving business settings:', error);
                                } finally {
                                    setIsSaving(false);
                                }
                            }}>{isSaving ? t('onboarding.saving') : t('proSettings.saveChanges')}</Button>}>
                                <div className="space-y-4 sm:space-y-6">
                                    <div><Label className="text-xs sm:text-sm">{t('proSettings.experienceLevel')}</Label><select value={businessData.experienceLevel} onChange={e => setBusinessData({...businessData, experienceLevel: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-xs sm:text-sm"><option value="beginner">{t('proSettings.beginner')}</option><option value="intermediate">{t('proSettings.intermediate')}</option><option value="expert">{t('proSettings.expert')}</option></select></div>
                                    <div>
                                        <Label className="text-xs sm:text-sm">{t('proSettings.serviceLocationOptions')}</Label>
                                        <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">{t('proSettings.serviceLocationDescription')}</p>
                                        <div className="space-y-2 sm:space-y-3">
                                            {/* Checkbox for traveling to client */}
                                            <label className={`flex items-center p-2.5 sm:p-3 rounded-lg cursor-pointer ${serviceLocations.includes('travel_to_client') ? '' : 'border-2 border-gray-200 hover:border-gray-300'}`} style={serviceLocations.includes('travel_to_client') ? { backgroundColor: 'rgba(255, 99, 233, 0.1)' } : {}}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={serviceLocations.includes('travel_to_client')} 
                                                    onChange={() => handleServiceLocationChange('travel_to_client')} 
                                                    className="w-4 h-4 border-gray-300 rounded flex-shrink-0"
                                                    style={{ accentColor: '#FF63E9' }}
                                                />
                                                <span className="ml-2 sm:ml-3 text-xs sm:text-sm text-gray-700 font-medium">{t('proSettings.travelToClient')}</span>
                                            </label>

                                            {/* Checkbox for client coming to home */}
                                            <label className={`flex items-center p-2.5 sm:p-3 rounded-lg cursor-pointer ${serviceLocations.includes('client_comes_home') ? '' : 'border-2 border-gray-200 hover:border-gray-300'}`} style={serviceLocations.includes('client_comes_home') ? { backgroundColor: 'rgba(255, 99, 233, 0.1)' } : {}}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={serviceLocations.includes('client_comes_home')} 
                                                    onChange={() => handleServiceLocationChange('client_comes_home')} 
                                                    className="w-4 h-4 border-gray-300 rounded flex-shrink-0"
                                                    style={{ accentColor: '#FF63E9' }}
                                                />
                                                <span className="ml-2 sm:ml-3 text-xs sm:text-sm text-gray-700 font-medium">{t('proSettings.clientComesHome')}</span>
                                            </label>

                                            {/* Checkbox for client coming to salon */}
                                            <label className={`flex items-center p-2.5 sm:p-3 rounded-lg cursor-pointer ${serviceLocations.includes('client_comes_salon') ? '' : 'border-2 border-gray-200 hover:border-gray-300'}`} style={serviceLocations.includes('client_comes_salon') ? { backgroundColor: 'rgba(255, 99, 233, 0.1)' } : {}}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={serviceLocations.includes('client_comes_salon')} 
                                                    onChange={() => handleServiceLocationChange('client_comes_salon')} 
                                                    className="w-4 h-4 border-gray-300 rounded flex-shrink-0"
                                                    style={{ accentColor: '#FF63E9' }}
                                                />
                                                <span className="ml-2 sm:ml-3 text-xs sm:text-sm text-gray-700 font-medium">{t('proSettings.clientComesSalon')}</span>
                                            </label>
                                        </div>
                                    </div>
                                    {serviceLocations.includes('travel_to_client') && (
                                        <div className="space-y-4 sm:space-y-6">
                                            <div>
                                                <Label className="text-xs sm:text-sm mb-2 sm:mb-3" style={{ color: '#FF63E9' }}>
                                                    {t('onboarding.howWillYouTravel') || 'How Will You Travel To The Client'}
                                                </Label>
                                                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
                                                    <label className="flex items-center cursor-pointer min-h-[44px]">
                                                        <input 
                                                            type="radio" 
                                                            name="travelMethod"
                                                            checked={businessData.travelMethod === 'car'} 
                                                            onChange={() => setBusinessData({...businessData, travelMethod: 'car'})} 
                                                            className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 accent-[#FF63E9]"
                                                        />
                                                        <span className="ml-2 text-xs sm:text-sm text-gray-700">{t('onboarding.byCar') || 'By car'}</span>
                                                    </label>
                                                    <label className="flex items-center cursor-pointer min-h-[44px]">
                                                        <input 
                                                            type="radio" 
                                                            name="travelMethod"
                                                            checked={businessData.travelMethod === 'public'} 
                                                            onChange={() => setBusinessData({...businessData, travelMethod: 'public'})} 
                                                            className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 accent-[#FF63E9]"
                                                        />
                                                        <span className="ml-2 text-xs sm:text-sm text-gray-700">{t('onboarding.byPublicTransportation') || 'By Public transportation'}</span>
                                                    </label>
                                                </div>
                                            </div>
                                            <div>
                                                <Label className="text-xs sm:text-sm">{t('proSettings.maxTravelRadius')}</Label>
                                                <select 
                                                    value={businessData.serviceRadius} 
                                                    onChange={e => setBusinessData({...businessData, serviceRadius: e.target.value})} 
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-xs sm:text-sm"
                                                >
                                                    <option value="5">5 km</option>
                                                    <option value="10">10 km</option>
                                                    <option value="15">15 km</option>
                                                    <option value="25">25 km</option>
                                                    <option value="50">50 km</option>
                                                </select>
                                            </div>
                                        </div>
                                    )}
                                    
                                    {/* Loyalty Program Section - Only for Pro/Promo plans */}
                                    {isPro && (
                                        <div className="border-t border-gray-200 pt-4 sm:pt-6 mt-4 sm:mt-6">
                                            <div className="mb-3 sm:mb-4">
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                                                    <h3 className="text-base sm:text-lg font-semibold text-gray-900">{t('proSettings.loyaltyProgram')}</h3>
                                                    {loyaltyProgramData?.loyaltyProgram && (
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
                                                                loyaltyProgramData.loyaltyProgram.isActive 
                                                                    ? 'bg-green-100 text-green-800' 
                                                                    : 'bg-gray-100 text-gray-800'
                                                            }`}>
                                                                {loyaltyProgramData.loyaltyProgram.isActive ? t('proSettings.active') : t('proSettings.inactive')}
                                                            </span>
                                                            {loyaltyProgramData.loyaltyProgram.updatedAt && (
                                                                <span className="text-xs text-gray-500">
                                                                    {t('proSettings.updated')} {new Date(loyaltyProgramData.loyaltyProgram.updatedAt).toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-US')}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-xs sm:text-sm text-gray-600">{t('proSettings.loyaltyProgramDescription')}</p>
                                            </div>
                                            
                                            <div className="space-y-3 sm:space-y-4">
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                    <div className="flex-1">
                                                        <Label className="text-xs sm:text-sm">{t('proSettings.enableLoyaltyProgram')}</Label>
                                                        <p className="text-xs text-gray-500 mt-1">{t('proSettings.activateLoyaltyProgram')}</p>
                                                    </div>
                                                    <Switch 
                                                        checked={loyaltyData.isActive} 
                                                        onCheckedChange={async (checked) => {
                                                            setLoyaltyData({...loyaltyData, isActive: checked});
                                                            // Auto-save when toggle is changed
                                                            try {
                                                                await loyaltyApi.updateProfessionalConfig({
                                                                    ...loyaltyData,
                                                                    isActive: checked
                                                                });
                                                                queryClient.invalidateQueries({ queryKey: ['loyaltyProgram'] });
                                                                toast({ title: checked ? t('proSettings.loyaltyProgramEnabled') : t('proSettings.loyaltyProgramDisabled') });
                                                            } catch (error) {
                                                                toast({ title: t('proSettings.error'), description: t('proSettings.couldNotUpdateLoyalty'), variant: "destructive" });
                                                                // Revert the toggle on error
                                                                setLoyaltyData({...loyaltyData, isActive: !checked});
                                                            }
                                                        }} 
                                                    />
                                                </div>
                                                
                                                {loyaltyData.isActive && (
                                                    <>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                                            <div>
                                                                <Label className="text-xs sm:text-sm">{t('proSettings.pointsPerBooking')}</Label>
                                                                <select 
                                                                    value={loyaltyData.pointsPerBooking} 
                                                                    onChange={e => setLoyaltyData({...loyaltyData, pointsPerBooking: parseInt(e.target.value)})}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-xs sm:text-sm"
                                                                >
                                                                    <option value="0">0</option>
                                                                    <option value="1">1</option>
                                                                    <option value="3">3</option>
                                                                    <option value="5">5</option>
                                                                    <option value="10">10</option>
                                                                </select>
                                                            </div>
                                                            <div>
                                                                <Label className="text-xs sm:text-sm">{t('proSettings.pointsThreshold')}</Label>
                                                                <select 
                                                                    value={loyaltyData.pointsThreshold} 
                                                                    onChange={e => setLoyaltyData({...loyaltyData, pointsThreshold: parseInt(e.target.value)})}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-xs sm:text-sm"
                                                                >
                                                                    <option value="5">5</option>
                                                                    <option value="10">10</option>
                                                                    <option value="15">15</option>
                                                                    <option value="20">20</option>
                                                                    <option value="25">25</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                        
                                                        <div>
                                                            <Label className="text-xs sm:text-sm">{t('proSettings.rewardType')}</Label>
                                                            <select 
                                                                value={loyaltyData.rewardType} 
                                                                onChange={e => setLoyaltyData({...loyaltyData, rewardType: e.target.value})}
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-xs sm:text-sm"
                                                            >
                                                                <option value="fixed_amount">{t('proSettings.fixedAmount')}</option>
                                                                <option value="percentage">{t('proSettings.percentage')}</option>
                                                            </select>
                                                        </div>
                                                        
                                                        <div>
                                                            <Label className="text-xs sm:text-sm">
                                                                {t('proSettings.rewardValue')} {loyaltyData.rewardType === 'fixed_amount' ? '($)' : '(%)'}
                                                            </Label>
                                                            <Input 
                                                                type="number" 
                                                                min="0" 
                                                                max={loyaltyData.rewardType === 'percentage' ? '100' : undefined}
                                                                value={loyaltyData.rewardValue} 
                                                                onChange={e => setLoyaltyData({...loyaltyData, rewardValue: parseFloat(e.target.value) || 0})} 
                                                                className="text-xs sm:text-sm"
                                                            />
                                                        </div>
                                                        
                                                        <div>
                                                            <Label className="text-xs sm:text-sm">{t('proSettings.rewardValidity')}</Label>
                                                            <select 
                                                                value={loyaltyData.rewardValidityDays} 
                                                                onChange={e => setLoyaltyData({...loyaltyData, rewardValidityDays: parseInt(e.target.value)})}
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-xs sm:text-sm"
                                                            >
                                                                <option value="30">30 {t('proSettings.days')}</option>
                                                                <option value="60">60 {t('proSettings.days')}</option>
                                                                <option value="90">90 {t('proSettings.days')}</option>
                                                            </select>
                                                        </div>
                                                        
                                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                                                            <p className="text-xs sm:text-sm text-blue-800 font-medium mb-2">{t('proSettings.programPreview')}</p>
                                                            <p className="text-xs sm:text-sm text-blue-700">
                                                                {t('proSettings.clientsEarn')} <strong>{loyaltyData.pointsPerBooking} {loyaltyData.pointsPerBooking !== 1 ? t('proSettings.points') : t('proSettings.point')}</strong> {t('proSettings.perCompletedBooking')} 
                                                                {t('proSettings.afterReaching')} <strong>{loyaltyData.pointsThreshold} {t('proSettings.points')}</strong>, {t('proSettings.theyUnlock')}{' '}
                                                                <strong>
                                                                    {loyaltyData.rewardType === 'fixed_amount' 
                                                                        ? `$${loyaltyData.rewardValue}` 
                                                                        : `${loyaltyData.rewardValue}%`} {t('proSettings.off')}
                                                                </strong>
                                                                , {t('proSettings.validFor')} <strong>{loyaltyData.rewardValidityDays} {t('proSettings.days')}</strong>.
                                                            </p>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    
                                    {/* Rewards List Section - Only for Pro/Promo plans with active loyalty program */}
                                    {isPro && loyaltyData.isActive && (
                                        <div className="border-t border-gray-200 pt-4 sm:pt-6 mt-4 sm:mt-6">
                                            <div className="mb-3 sm:mb-4">
                                                <h3 className="text-base sm:text-lg font-semibold text-gray-900">{t('proSettings.scheduledRewards')}</h3>
                                                <p className="text-xs sm:text-sm text-gray-600 mt-1">{t('proSettings.viewAllRewards')}</p>
                                            </div>
                                            
                                            {isLoadingRewards ? (
                                                <div className="text-center py-6 sm:py-8">
                                                    <Loader2 className="h-5 w-5 sm:h-6 sm:w-6 animate-spin mx-auto text-gray-400" />
                                                    <p className="text-xs sm:text-sm text-gray-500 mt-2">{t('proSettings.loadingRewards')}</p>
                                                </div>
                                            ) : rewardsData?.rewards && rewardsData.rewards.length > 0 ? (
                                                <div className="space-y-3">
                                                    {rewardsData.rewards.map((reward: any) => (
                                                        <div key={reward._id} className="bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4">
                                                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                                                                        <h4 className="font-semibold text-sm sm:text-base text-gray-900 truncate">{reward.client.name}</h4>
                                                                        <Badge className={`text-xs ${
                                                                            reward.status === 'available' ? 'bg-green-100 text-green-800' :
                                                                            reward.status === 'used' ? 'bg-blue-100 text-blue-800' :
                                                                            'bg-gray-100 text-gray-800'
                                                                        }`}>
                                                                            {reward.status === 'available' ? t('proSettings.active') : 
                                                                             reward.status === 'used' ? t('rewards.used') : 
                                                                             t('rewards.expired')}
                                                                        </Badge>
                                                                    </div>
                                                                    <div className="space-y-1 text-xs sm:text-sm text-gray-600">
                                                                        <p><span className="font-medium">{t('proSettings.reward')}</span> {reward.rewardDescription}</p>
                                                                        <p><span className="font-medium">{t('proSettings.pointsUsed')}</span> {reward.pointsUsed}</p>
                                                                        <p><span className="font-medium">{t('proSettings.created')}</span> {new Date(reward.createdAt).toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                                                        <p><span className="font-medium">{t('proSettings.validUntil')}</span> {new Date(reward.validUntil).toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                                                        {reward.usedAt && (
                                                                            <p><span className="font-medium">{t('proSettings.usedOn')}</span> {new Date(reward.usedAt).toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                                                        )}
                                                                        {reward.usedOnBooking && (
                                                                            <p><span className="font-medium">{t('proSettings.booking')}</span> {new Date(reward.usedOnBooking.bookingDate).toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })} - ${reward.usedOnBooking.totalPrice?.toFixed(2) || '0.00'}</p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                {reward.status === 'available' || reward.status === 'expired' ? (
                                                                    <Button
                                                                        variant="destructive"
                                                                        size="sm"
                                                                        onClick={async () => {
                                                                            if (confirm(`${t('proSettings.confirmDeleteReward')} ${reward.client.name}?`)) {
                                                                                try {
                                                                                    await loyaltyApi.deleteReward(reward._id);
                                                                                    toast({ title: t('proSettings.rewardDeleted'), description: t('proSettings.rewardDeletedDesc') });
                                                                                    refetchRewards();
                                                                                } catch (error: any) {
                                                                                    toast({ title: t('proSettings.error'), description: error.response?.data?.message || t('proSettings.couldNotDeleteReward'), variant: "destructive" });
                                                                                }
                                                                            }
                                                                        }}
                                                                        className="self-start sm:self-auto"
                                                                    >
                                                                        <X className="h-4 w-4" />
                                                                    </Button>
                                                                ) : null}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-6 sm:py-8 bg-gray-50 border border-gray-200 rounded-lg px-4">
                                                    <p className="text-sm sm:text-base text-gray-500">{t('proSettings.noRewardsYet')}</p>
                                                    <p className="text-xs sm:text-sm text-gray-400 mt-1">{t('proSettings.rewardsAutoCreated')}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </SettingsCard>
                            </>
                        )}
                   
                        {activeTab === 'account' && (
                            <div className="space-y-6 sm:space-y-8">
                                <SettingsCard title={t('proSettings.paymentMethods')} description={t('proSettings.choosePaymentMethods')}>
                                    <div className="space-y-2 sm:space-y-3">
                                        <div className="flex items-center justify-between p-2.5 sm:p-3 border border-gray-300 rounded-lg" style={{ backgroundColor: '#FAFAFA' }}>
                                            <Label htmlFor="cash" className="mb-0 text-xs sm:text-sm text-gray-700 font-medium">{t('proSettings.acceptCash')}</Label>
                                            <Switch checked={Array.isArray(accountData.paymentMethods) && accountData.paymentMethods.includes('cash')} onCheckedChange={() => handlePaymentMethodChange('cash')} />
                                        </div>
                                        <div className="flex items-center justify-between p-2.5 sm:p-3 border border-gray-300 rounded-lg" style={{ backgroundColor: '#FAFAFA' }}>
                                            <Label htmlFor="interac" className="mb-0 text-xs sm:text-sm text-gray-700 font-medium">{t('proSettings.acceptInterac')}</Label>
                                            <Switch checked={Array.isArray(accountData.paymentMethods) && accountData.paymentMethods.includes('interac')} onCheckedChange={() => handlePaymentMethodChange('interac')} />
                                        </div>
                                        <div className="flex items-center justify-between p-2.5 sm:p-3 border border-gray-300 rounded-lg" style={{ backgroundColor: '#FAFAFA' }}>
                                            <Label htmlFor="credit-debit" className="mb-0 text-xs sm:text-sm text-gray-700 font-medium">{t('proSettings.acceptCreditDebit')}</Label>
                                            <Switch checked={Array.isArray(accountData.paymentMethods) && accountData.paymentMethods.includes('credit-debit')} onCheckedChange={() => handlePaymentMethodChange('credit-debit')} />
                                        </div>
                                    </div>
                                </SettingsCard>
                                <SettingsCard 
                                    title={t('proSettings.accountSecurity')} 
                                    description={t('proSettings.manageLoginAccount')}
                                    footerContent={
                                        <Button 
                                            disabled={isSaving} 
                                            onClick={handleUpdatePassword}
                                            className="w-full sm:w-auto text-xs sm:text-sm px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-white"
                                            style={{
                                                backgroundColor: isSaving ? '#E855D1' : '#FF63E9',
                                            }}
                                        >
                                            {isSaving ? t('onboarding.saving') : t('proSettings.updatePassword')}
                                        </Button>
                                    }
                                >
                                    <div className="space-y-3 sm:space-y-4">
                                        <div>
                                            <Label htmlFor="oldPassword" className="text-xs sm:text-sm">{t('proSettings.currentPassword')}</Label>
                                            <Input 
                                                id="oldPassword" 
                                                type="password" 
                                                value={passwordData.oldPassword}
                                                onChange={(e) => setPasswordData({...passwordData, oldPassword: e.target.value})}
                                                placeholder={t('proSettings.currentPasswordPlaceholder')}
                                                className="text-xs sm:text-sm"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="newPassword" className="text-xs sm:text-sm">{t('proSettings.newPassword')}</Label>
                                            <Input 
                                                id="newPassword" 
                                                type="password" 
                                                value={passwordData.newPassword}
                                                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                                placeholder={t('proSettings.newPasswordPlaceholder')}
                                                className="text-xs sm:text-sm"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="confirmPassword" className="text-xs sm:text-sm">{t('proSettings.confirmNewPassword')}</Label>
                                            <Input 
                                                id="confirmPassword" 
                                                type="password" 
                                                value={passwordData.confirmPassword}
                                                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                                placeholder={t('proSettings.confirmNewPasswordPlaceholder')}
                                                className="text-xs sm:text-sm"
                                            />
                                        </div>
                                        <div className="pt-3 sm:pt-4 border-t border-red-200">
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                <div className="flex-1">
                                                    <p className="text-sm sm:text-base font-medium text-red-700">{t('proSettings.deleteAccount')}</p>
                                                    <p className="text-xs sm:text-sm text-red-600">{t('proSettings.deleteAccountWarning')}</p>
                                                </div>
                                                <Button variant="destructive" onClick={handleDeleteAccount} className="w-full sm:w-auto text-xs sm:text-sm px-4 sm:px-6 py-2">{t('proSettings.delete')}</Button>
                                            </div>
                                        </div>
                                    </div>
                                </SettingsCard>
                            </div>
                        )}
                        {activeTab === 'notifications' && (
                            <SettingsCard title={t('proSettings.notifications')} description={t('proSettings.chooseHowNotified')}>
                               <div className="space-y-2 sm:space-y-3">
                                    <div className="flex items-center justify-between p-2.5 sm:p-3 border border-gray-300 rounded-lg" style={{ backgroundColor: '#FAFAFA' }}>
                                        <p className="text-xs sm:text-sm text-gray-700 font-normal">{t('proSettings.emailNotifications')}</p>
                                        <Switch checked={accountData.notificationSettings.email} onCheckedChange={(c) => handleNotificationChange('email', c)} />
                                    </div>
                                    <div className="flex items-center justify-between p-2.5 sm:p-3 border border-gray-300 rounded-lg" style={{ backgroundColor: '#FAFAFA' }}>
                                        <p className="text-xs sm:text-sm text-gray-700 font-normal">{t('proSettings.smsNotifications')}</p>
                                        <Switch checked={accountData.notificationSettings.sms} onCheckedChange={(c) => handleNotificationChange('sms', c)}/>
                                    </div>
                                </div>
                            </SettingsCard>
                        )}
                    </main>
            </div>
        </div>
    );
}