// /src/pages/profile/MyProfile.tsx

import React, { useState, useEffect } from 'react';
import { ProfileData, Service, Product, GalleryImage, Review, Compliments, CategoryWithServices } from './profileTypes';
import professionalApi from "@/api/professionalApi";
import serviceApi from "@/api/serviceApi";
import reviewApi from "@/api/reviewApi";
import { convertLocalTimeStringToUTCTimeString, convertUTCTimeStringToLocalTimeString } from "@/utils/timeUtils";

import ServicesTab from '@/components/profile/ServicesTab';
import ProductsTab from '@/components/profile/ProductsTab';
import GalleryTab from '@/components/profile/GalleryTab';
import AvailabilityTab from '@/components/profile/AvailabilityTab';
import ReviewsTab from '@/components/profile/ReviewsTab';
import BannerColorPicker from '@/components/profile/BannerColorPicker';
import Stories from '@/components/Stories';
import StoryIndicator from '@/components/StoryIndicator';
import { useLocation } from 'wouter';
import { useSelector } from 'react-redux';
import { useLanguage } from '@/contexts/LanguageContext';
import Loader from '@/components/Loader';
import { colors } from '@/lib/colors';
import { useToast } from '@/contexts/ToastContext';

// --- START INLINE ICONS & UI ---
const Icon: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Edit: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg></Icon>;
const Clock: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg></Icon>;
const Award: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" /></svg></Icon>;
const MessageCircle: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" /></svg></Icon>;
const Instagram: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></Icon>;
const Plus: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg></Icon>;
const Star: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg></Icon>;

const Badge: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${className}`}>{children}</span>;
const Button: React.FC<{ children: React.ReactNode, className?: string, onClick?: () => void, style?: React.CSSProperties, onMouseEnter?: (e: React.MouseEvent<HTMLButtonElement>) => void, onMouseLeave?: (e: React.MouseEvent<HTMLButtonElement>) => void }> = ({ children, className, ...props }) => <button className={`inline-flex items-center justify-center font-bold rounded-full transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${className}`} {...props}>{children}</button>;

const TabsContext = React.createContext<{ value: string; onValueChange: (value: string) => void }>({ value: '', onValueChange: () => { } });
const Tabs: React.FC<{ defaultValue: string; children: React.ReactNode; className?: string }> = ({ defaultValue, children, className }) => {
    const [value, setValue] = useState(defaultValue);
    return <TabsContext.Provider value={{ value, onValueChange: setValue }}><div className={className}>{children}</div></TabsContext.Provider>;
}
const TabsList: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={`flex items-center gap-1 border-b border-gray-200 overflow-x-auto ${className}`}>{children}</div>;
const TabsTrigger: React.FC<{ value: string; children: React.ReactNode; className?: string }> = ({ value, children, className }) => { 
    const ctx = React.useContext(TabsContext); 
    return (
        <button 
            onClick={() => ctx.onValueChange(value)} 
            className={`px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-xs sm:text-sm font-semibold transition-all duration-300 border-b-2 whitespace-nowrap ${
                ctx.value === value 
                    ? 'border-transparent' 
                    : 'text-gray-600 border-transparent hover:text-gray-900'
            } ${className}`}
            style={ctx.value === value ? { color: colors.pink, borderBottomColor: colors.pink } : {}}
        >
            {children}
        </button>
    ); 
};
const TabsContent: React.FC<{ value: string; children: React.ReactNode; className?: string }> = ({ value, children, className }) => { const ctx = React.useContext(TabsContext); return ctx.value === value ? <div className={className}>{children}</div> : null; };
// --- END INLINE ICONS & UI ---

const MyProfile: React.FC = () => {
    const { t } = useLanguage();
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const [services, setServices] = useState<Record<string, Service[]>>({});
    const [serviceDefinitions, setServiceDefinitions] = useState<Record<string, CategoryWithServices>>({});
    const [products, setProducts] = useState<Product[]>([]);
    const [gallery, setGallery] = useState<GalleryImage[]>([]);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [compliments, setCompliments] = useState<Compliments | null>(null);
    const [availability, setAvailability] = useState<Record<string, { isAvailable: boolean; timeSlots: { startTime: string; endTime: string }[] }>>({});
    const [newTimeSlot, setNewTimeSlot] = useState<Record<string, { startTime: string; endTime: string }>>({});
    const [timeSlotErrors, setTimeSlotErrors] = useState<Record<string, { startTime?: string; endTime?: string }>>({});

    // Stories state
    const [showStories, setShowStories] = useState(false);
    const [bannerColor, setBannerColor] = useState('#FCE4F7');
    const [previewBannerColor, setPreviewBannerColor] = useState('#FCE4F7');
    const [isSavingBannerColor, setIsSavingBannerColor] = useState(false);
    const { user, token, isAuthenticated } = useSelector((state: any) => state.auth);
    const { addToast } = useToast();

    // Create URL-friendly slug from business name
    const createSlug = (text: string): string => {
        if (!text) return '';
        return text
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-+|-+$/g, '');
    };

    // Debug authentication state

    // --- FIX: Define ProfileHeader INSIDE MyProfile component ---
    const ProfileHeader: React.FC<{ profile: ProfileData, compliments: Compliments | null }> = ({ profile, compliments }) => {
        const { t } = useLanguage();
        const [, navigate] = useLocation();
        const Share: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg></Icon>;
        
        // Get business name from profile or fallback to user
        const businessName = profile?.businessName || profile?.userId?.businessName || user?.businessName;
        const businessSlug = businessName ? createSlug(businessName) : user?._id;
        // Use the same URL format as dashboard (matches ProDashboardPro and ProDashboardFree)
        const publicProfileLink = `https://tressmee.com/beauty-pro/${businessSlug}`;
        
        // Robust copy function that works on mobile and desktop
        const copyToClipboard = async (text: string): Promise<boolean> => {
            // Try modern clipboard API first (requires secure context)
            if (navigator.clipboard && navigator.clipboard.writeText) {
                try {
                    await navigator.clipboard.writeText(text);
                    return true;
                } catch (err) {
                    // Clipboard API failed, try fallback
                }
            }
            
            // Fallback for older browsers or non-secure contexts (works on mobile)
            try {
                const textArea = document.createElement('textarea');
                textArea.value = text;
                textArea.style.position = 'fixed';
                textArea.style.left = '-999999px';
                textArea.style.top = '-999999px';
                textArea.style.opacity = '0';
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                
                const successful = document.execCommand('copy');
                document.body.removeChild(textArea);
                
                return successful;
            } catch (err) {
                return false;
            }
        };
        
        const handleShare = async () => {
            // Try native share API first (mobile)
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: t('dashboard.shareProfile') || 'Share Profile',
                        text: t('dashboard.shareProfileDescription') || 'Book an appointment with me!',
                        url: publicProfileLink,
                    });
                    // If share succeeds, we're done
                    return;
                } catch (err: any) {
                    // User cancelled (error.name === 'AbortError') or error occurred
                    // If user cancelled, don't fall through to copy
                    if (err?.name === 'AbortError') {
                        return;
                    }
                    // For other errors, fall through to copy
                }
            }
            
            // Copy to clipboard as fallback or if share is not available
            const copied = await copyToClipboard(publicProfileLink);
            if (copied) {
                addToast({
                    type: 'success',
                    title: t('dashboard.bookingLinkCopied') || 'Link copied!',
                    message: ''
                });
            } else {
                addToast({
                    type: 'error',
                    title: t('dashboard.failedToCopyLink') || 'Failed to copy link',
                    message: ''
                });
            }
        };
        
        return (
            <div className="bg-white">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6">
                    {/* Profile Header Section */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
                        <div className="flex items-center gap-3 sm:gap-4">
                            <div className="relative flex-shrink-0">
                                <div className="relative cursor-pointer" onClick={() => setShowStories(true)}>
                                    <img
                                        src={profile.userId.avatar || 'https://via.placeholder.com/100'}
                                        alt={t('myProfile.profile')}
                                        className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-gray-200"
                                    />
                                </div>
                                {/* Plus Icon for Adding Stories */}
                                <div 
                                    className="absolute right-0 sm:-right-2 text-white rounded-full shadow-lg transition-colors cursor-pointer z-10 w-6 h-6 sm:w-7 sm:h-7"
                                    style={{ 
                                        bottom: '0.25rem',
                                        backgroundColor: colors.pink,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: 0,
                                        margin: 0
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
                                    onClick={() => setShowStories(true)}
                                >
                                    <svg 
                                        xmlns="http://www.w3.org/2000/svg" 
                                        width="14" 
                                        height="14" 
                                        viewBox="0 0 24 24" 
                                        fill="none" 
                                        stroke="currentColor" 
                                        strokeWidth="2" 
                                        strokeLinecap="round" 
                                        strokeLinejoin="round"
                                        style={{ 
                                            width: '14px', 
                                            height: '14px',
                                            margin: 0,
                                            padding: 0,
                                            display: 'block'
                                        }}
                                        className="sm:w-4 sm:h-4"
                                    >
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                </div>
                            </div>
                            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-black">
                                {profile.businessName || `${profile.userId.firstName} ${profile.userId.lastName}`}
                            </h1>
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                            <Button 
                                onClick={handleShare}
                                className="border bg-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg font-semibold transition-colors text-xs sm:text-sm w-full sm:w-auto"
                                style={{ 
                                    borderColor: colors.pink,
                                    color: colors.pink,
                                    backgroundColor: 'white'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'white';
                                    e.currentTarget.style.borderColor = colors.pink;
                                    e.currentTarget.style.color = colors.pink;
                                }}
                            >
                                <Share className="w-5 h-5 mr-2 sm:mr-3" />
                                <span className="hidden sm:inline">{t('dashboard.shareProfile')}</span>
                                <span className="sm:hidden">{t('dashboard.share')}</span>
                            </Button>
                            <Button 
                                onClick={() => navigate('/pro-settings')} 
                                className="text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg font-semibold transition-colors text-xs sm:text-sm w-full sm:w-auto"
                                style={{ backgroundColor: colors.pink }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#E452E1';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = colors.pink;
                                }}
                            >
                                {t('myProfile.editProfile')}
                            </Button>
                        </div>
                    </div>
                    
                    {/* Performance Metrics */}
                    {compliments && (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
                            <div className="bg-white rounded-lg p-3 sm:p-4 text-center" style={{ border: `1px solid ${colors.pink}` }}>
                                <p className="text-xl sm:text-2xl font-bold text-black mb-1">
                                    {typeof compliments.onTimeArrival === 'string' && compliments.onTimeArrival.includes('%') 
                                        ? compliments.onTimeArrival 
                                        : `${compliments.onTimeArrival}%`}
                                </p>
                                <p className="text-xs sm:text-sm text-gray-600">{t('myProfile.onTime')}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 sm:p-4 text-center" style={{ border: `1px solid ${colors.pink}` }}>
                                <p className="text-xl sm:text-2xl font-bold text-black mb-1">{compliments.averageRating.toFixed(1)}</p>
                                <p className="text-xs sm:text-sm text-gray-600">{t('myProfile.rating')}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 sm:p-4 text-center" style={{ border: `1px solid ${colors.pink}` }}>
                                <p className="text-xl sm:text-2xl font-bold text-black mb-1">{compliments.totalReviews}</p>
                                <p className="text-xs sm:text-sm text-gray-600">{t('myProfile.reviewsCount')}</p>
                            </div>
                            <div className="bg-white rounded-lg p-3 sm:p-4 text-center" style={{ border: `1px solid ${colors.pink}` }}>
                                <p className="text-xl sm:text-2xl font-bold text-black mb-1">
                                    {typeof compliments.responseRate === 'string' && compliments.responseRate.includes('%') 
                                        ? compliments.responseRate 
                                        : `${compliments.responseRate}%`}
                                </p>
                                <p className="text-xs sm:text-sm text-gray-600">{t('myProfile.responseRate')}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const fetchProfileData = async () => {
        try {

            if (!isAuthenticated || !token) {
                return;
            }

            const [profileResult, definitionsResult, reviewsResult] = await Promise.all([
                professionalApi.getMyCompleteProfile(),
                serviceApi.getAllDefinitions(),
                reviewApi.getProReviews()
            ]);


            const { profile, services, products, compliments } = profileResult.data.data;
            const { reviews, compliments: reviewsCompliments } = reviewsResult.data.data;


            setProfileData(profile);
            setServices(services || {});
            setProducts(products || []);
            setGallery(profile?.portfolio || []);
            setReviews(reviews || []);
            setCompliments(reviewsCompliments || compliments || {
                averageRating: profile?.averageRating || 0,
                totalReviews: profile?.totalReviews || 0,
                onTimeArrival: 'N/A',
                responseRate: 'N/A'
            });

            // Set banner color from profile data
            if (profile?.bannerColor) {
                setBannerColor(profile.bannerColor);
                setPreviewBannerColor(profile.bannerColor);
            }

            if (definitionsResult.data.data) {
                setServiceDefinitions(definitionsResult.data.data);
            }

            if (profile?.availability && Array.isArray(profile.availability)) {
                // Use a reference date (next Sunday) to ensure consistent DST handling
                const referenceDate = new Date();
                const daysUntilSunday = (7 - referenceDate.getDay()) % 7 || 7;
                referenceDate.setDate(referenceDate.getDate() + daysUntilSunday);
                
                console.log('📥 Loading availability from backend, converting UTC to local');
                console.log('🌍 Browser timezone:', Intl.DateTimeFormat().resolvedOptions().timeZone);
                console.log('📅 Reference date for conversion:', referenceDate.toISOString());
                
                // Convert UTC time strings to local time strings when loading
                const availabilityObject = profile.availability.reduce((acc, dayData) => {
                    const dayKey = dayData.day.toLowerCase();
                    (acc as any)[dayKey] = {
                        isAvailable: dayData.isAvailable,
                        timeSlots: (dayData.timeSlots || []).map((slot: any) => {
                            const localStart = convertUTCTimeStringToLocalTimeString(slot.startTime, referenceDate);
                            const localEnd = convertUTCTimeStringToLocalTimeString(slot.endTime, referenceDate);
                            
                            console.log(`📥 Converting ${dayKey} from backend:`, {
                                utcStart: slot.startTime,
                                utcEnd: slot.endTime,
                                localStart,
                                localEnd
                            });
                            
                            return {
                                startTime: localStart,
                                endTime: localEnd
                            };
                        })
                    };
                    return acc;
                }, {});
                setAvailability(availabilityObject);
                console.log('✅ Availability loaded and converted:', availabilityObject);
            }
        } catch (err: any) {
            setProfileData(null);
        }
    };

    useEffect(() => {
        if (isAuthenticated && token) {
            fetchProfileData();
        }
    }, [isAuthenticated, token]);

    const handleSaveAvailability = async () => {
        console.log('🚀🚀🚀 MyProfile (profile): handleSaveAvailability CALLED - START');
        console.log('📋 Current availability state:', JSON.stringify(availability, null, 2));
        
        try {
            // Use a reference date (next Sunday) to ensure consistent DST handling
            const referenceDate = new Date();
            const daysUntilSunday = (7 - referenceDate.getDay()) % 7 || 7;
            referenceDate.setDate(referenceDate.getDate() + daysUntilSunday);
            
            console.log('📅 Reference date for conversion:', referenceDate.toISOString());
            console.log('🌍 Browser timezone:', Intl.DateTimeFormat().resolvedOptions().timeZone);
            console.log('🌍 Browser timezone offset:', new Date().getTimezoneOffset(), 'minutes');
            
            // Convert local time strings to UTC before saving
            const availabilityToSave = Object.entries(availability).map(([dayKey, dayData]) => {
                console.log(`\n📝 Processing ${dayKey}:`, dayData);
                
                return {
                    day: dayKey.charAt(0).toUpperCase() + dayKey.slice(1),
                    isAvailable: dayData.isAvailable,
                    timeSlots: dayData.timeSlots.map((slot: any, idx: number) => {
                        console.log(`  Slot ${idx + 1}:`, slot);
                        
                        const utcStart = convertLocalTimeStringToUTCTimeString(slot.startTime, referenceDate);
                        const utcEnd = convertLocalTimeStringToUTCTimeString(slot.endTime, referenceDate);
                        
                        console.log(`🕐 Converting ${dayKey} slot ${idx + 1}:`, {
                            localStart: slot.startTime,
                            localEnd: slot.endTime,
                            utcStart,
                            utcEnd,
                            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
                        });
                        
                        return {
                            startTime: utcStart,
                            endTime: utcEnd
                        };
                    })
                };
            });
            
            console.log('💾 Final availability to save:', JSON.stringify(availabilityToSave, null, 2));
            
            console.log('📤 Sending to API...');
            const response = await professionalApi.updateAvailability({ availability: availabilityToSave });
            console.log('✅ API call successful, response:', response);
            alert(t('myProfile.availabilitySavedSuccess'));
        } catch (err) {
            console.error('❌❌❌ Error saving availability:', err);
            console.error('❌ Error details:', JSON.stringify(err, null, 2));
            alert(t('myProfile.errorSavingAvailability'));
        }
        
        console.log('🚀🚀🚀 MyProfile (profile): handleSaveAvailability COMPLETED - END');
    };

    const handleSaveBannerColor = async (color: string) => {
        setIsSavingBannerColor(true);
        try {
            await professionalApi.updateProfile({ bannerColor: color });
            setBannerColor(color);
            setPreviewBannerColor(color);
            alert(t('myProfile.bannerColorUpdatedSuccess'));
        } catch (error) {
            alert(t('myProfile.failedToSaveBannerColor'));
        } finally {
            setIsSavingBannerColor(false);
        }
    };

    if (!profileData) {
        return <Loader fullScreen size="lg" text={t('myProfile.loadingProfile')} />;
    }

    return (
        <div className="min-h-screen bg-white">
            <ProfileHeader profile={profileData} compliments={compliments} />

            <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6">
                <Tabs defaultValue="services" className="space-y-4 sm:space-y-6">
                    <TabsList>
                        <TabsTrigger value="services">{t('myProfile.services')}</TabsTrigger>
                        <TabsTrigger value="products">{t('myProfile.products')}</TabsTrigger>
                        <TabsTrigger value="gallery">{t('myProfile.gallery')}</TabsTrigger>
                        <TabsTrigger value="availability">{t('myProfile.availability')}</TabsTrigger>
                        <TabsTrigger value="reviews">{t('myProfile.reviews')}</TabsTrigger>
                        <TabsTrigger value="settings">{t('myProfile.settings')}</TabsTrigger>
                    </TabsList>
                    <TabsContent value="services"><ServicesTab services={services} serviceDefinitions={serviceDefinitions} products={products} fetchProfileData={fetchProfileData} /></TabsContent>
                    <TabsContent value="products"><ProductsTab products={products} fetchProfileData={fetchProfileData} /></TabsContent>
                    <TabsContent value="gallery"><GalleryTab gallery={gallery} fetchProfileData={fetchProfileData} /></TabsContent>
                    <TabsContent value="availability"><AvailabilityTab availability={availability} setAvailability={setAvailability} newTimeSlot={newTimeSlot} setNewTimeSlot={setNewTimeSlot} timeSlotErrors={timeSlotErrors} setTimeSlotErrors={setTimeSlotErrors} handleSaveAvailability={handleSaveAvailability} /></TabsContent>
                    <TabsContent value="reviews"><ReviewsTab reviews={reviews} compliments={compliments} profileData={profileData} fetchProfileData={fetchProfileData} /></TabsContent>
                    <TabsContent value="settings">
                        <div className="space-y-6">
                            <BannerColorPicker
                                currentColor={bannerColor}
                                onColorChange={setPreviewBannerColor}
                                onSave={handleSaveBannerColor}
                                isSaving={isSavingBannerColor}
                            />
                            <div className="mt-6">
                                <Button
                                    onClick={() => navigate('/pro-settings')}
                                    className="w-full sm:w-auto px-6 py-3 rounded-lg font-semibold transition-colors text-sm"
                                    style={{ backgroundColor: colors.pink }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = '#E452E1';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = colors.pink;
                                    }}
                                >
                                    {t('myProfile.editProfile')}
                                </Button>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Stories Modal */}
            {profileData && user && (
                <Stories
                    isOpen={showStories}
                    onClose={() => setShowStories(false)}
                    userId={user._id}
                    isOwnProfile={true}
                />
            )}
        </div>
    );
};

export default MyProfile;