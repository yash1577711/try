import React from 'react';
import { useSelector } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from 'wouter';
import { ProfileCompletionCard } from '@/components/dashboard/ProfileCompletionCard';
import dashboardApi from "@/api/dashboardApi";
import subscriptionApi from '@/api/subscriptionApi';
import professionalApi from '@/api/professionalApi';
import { useSocket } from '@/contexts/SocketContext';
import { useToast } from '@/contexts/ToastContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Loader from '@/components/Loader';
import { colors } from '@/lib/colors';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const DollarSign: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></Icon>;
const Calendar: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg></Icon>;
const UserX: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="17" y1="8" x2="22" y2="13"/><line x1="22" y1="8" x2="17" y2="13"/></svg></Icon>;
const Star: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></Icon>;
const Share2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg></Icon>;
const Copy: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></Icon>;
const TrendingUp: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22,7 13.5,15.5 8.5,10.5 2,17"/><polyline points="16,7 22,7 22,13"/></svg></Icon>;
const Clock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg></Icon>;
const MapPin: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></Icon>;
// --- END INLINE ICONS ---

const StatCard: React.FC<{ icon: React.ReactNode, title: string, value: string | number }> = ({ icon, title, value }) => (
    <div className="bg-white p-4 sm:p-6 rounded-lg border text-center" style={{ borderColor: '#FF63E9' }}>
        <div className="flex flex-col items-center justify-center">
            <div className="mb-2 sm:mb-3">{icon}</div>
            <p className="text-xs sm:text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

export default function ProDashboardFree() {
  const { user } = useSelector((state: any) => state.auth);
  const [, navigate] = useLocation();
  const { socket, isConnected } = useSocket();
  const { addToast } = useToast();
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = React.useState(() => new Date().toDateString());
  const [copied, setCopied] = React.useState(false);

  const { data: summaryData, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: dashboardApi.getDashboardSummary,
    enabled: !!user,
  });

  const { data: appointmentsData, isLoading: isLoadingAppointments } = useQuery({
    queryKey: ['todaysAppointments'],
    queryFn: dashboardApi.getTodaysAppointments,
    enabled: !!user,
  });

  const { data: earningsDataResponse, isLoading: isLoadingEarnings } = useQuery({
    queryKey: ['weeklyEarnings'],
    queryFn: dashboardApi.getWeeklyEarnings,
    enabled: !!user,
  });

  // Fetch subscription data
  const { data: subscriptionData, isLoading: isLoadingSubscription } = useQuery({
    queryKey: ['effectivePlan'],
    queryFn: subscriptionApi.getEffectivePlan,
    enabled: !!user,
    retry: 2,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  // Fetch professional profile to get business name
  const { data: profileData } = useQuery({
    queryKey: ['professionalProfile'],
    queryFn: professionalApi.getMyCompleteProfile,
    enabled: !!user,
    retry: 2,
    staleTime: 0,
    refetchOnMount: true,
  });
  
  const isLoading = isLoadingSummary || isLoadingAppointments || isLoadingEarnings || isLoadingSubscription;
  
  // Get subscription info
  const subscription = subscriptionData?.data?.data;
  const currentPlan = subscription?.plan?.name || 'free';
  const isTrial = subscription?.isTrial || false;
  const isPromotional = subscription?.isPromotional || false;
  const isPro = currentPlan === 'pro' || currentPlan === 'promo' || isTrial || isPromotional;

  const summary = summaryData?.data?.data;
  const appointments = appointmentsData?.data?.data?.appointments || [];

  // Real-time dashboard updates via socket
  React.useEffect(() => {
    if (socket && isConnected) {
      const handleDashboardUpdate = (data: any) => {
        const refreshDashboard = async () => {
          try {
            queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
            queryClient.invalidateQueries({ queryKey: ['todaysAppointments'] });
            queryClient.invalidateQueries({ queryKey: ['weeklyEarnings'] });
            
            addToast({
              type: 'success',
              title: t('dashboard.dashboardUpdated'),
              message: t('dashboard.newUpdateReceived').replace('{type}', data.type.replace('_', ' '))
            });
          } catch (error) {
          }
        };
        
        refreshDashboard();
      };

      socket.on('dashboardUpdate', handleDashboardUpdate);
      socket.on('newBooking', handleDashboardUpdate);

      return () => {
        socket.off('dashboardUpdate', handleDashboardUpdate);
        socket.off('newBooking', handleDashboardUpdate);
      };
    }
  }, [socket, isConnected, addToast, queryClient, t]);

  // Track date changes and invalidate appointments query when date changes
  React.useEffect(() => {
    const checkDateChange = () => {
      const today = new Date().toDateString();
      if (today !== currentDate) {
        setCurrentDate(today);
        queryClient.invalidateQueries({ queryKey: ['todaysAppointments'] });
      }
    };

    const interval = setInterval(checkDateChange, 60000);
    
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();
    
    let dailyInterval: NodeJS.Timeout | null = null;
    const midnightTimer = setTimeout(() => {
      checkDateChange();
      dailyInterval = setInterval(checkDateChange, 60000);
    }, msUntilMidnight);

    return () => {
      clearInterval(interval);
      clearTimeout(midnightTimer);
      if (dailyInterval) {
        clearInterval(dailyInterval);
      }
    };
  }, [currentDate, queryClient]);

  // Redirect to pro dashboard if user has pro/promo plan
  React.useEffect(() => {
    if (!isLoadingSubscription && subscriptionData?.data?.data) {
      const subscription = subscriptionData.data.data;
      const plan = subscription?.plan;
      const planName = plan?.name?.toLowerCase() || 'free';
      const isTrial = subscription?.isTrial || false;
      const isPromotional = subscription?.isPromotional || false;
      const isPro = planName === 'pro' || planName === 'promo' || planName === 'premium' || isTrial || isPromotional;
      
      console.log('ProDashboardFree: Checking subscription:', {
        planName,
        isTrial,
        isPromotional,
        isPro,
        plan: plan
      });
      
      if (isPro) {
        console.log('ProDashboardFree: User has pro plan, redirecting to pro dashboard');
        navigate('/dashboard-pro', { replace: true });
      }
    }
  }, [subscriptionData, isLoadingSubscription, navigate]);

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

  // Get business name from profile or fallback to user ID
  const businessName = profileData?.data?.data?.profile?.userId?.businessName || user?.businessName;
  const businessSlug = businessName ? createSlug(businessName) : user?._id;
  const bookingLink = `https://tressmee.com/beauty-pro/${businessSlug}`;
  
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
  
  const handleCopyLink = async () => {
    const copied = await copyToClipboard(bookingLink);
    if (copied) {
      setCopied(true);
      addToast({
        type: 'success',
        title: t('dashboard.bookingLinkCopied') || 'Link copied!',
        message: ''
      });
      setTimeout(() => setCopied(false), 2000);
    } else {
      addToast({
        type: 'error',
        title: t('dashboard.failedToCopyLink') || 'Failed to copy link',
        message: ''
      });
    }
  };

  const handleShareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Booking Link',
          text: 'Book an appointment with me!',
          url: bookingLink,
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
    // Fallback to copy if share is not available or failed
    handleCopyLink();
  };

  // Format time range
  const formatTimeRange = (startTime: string, duration: number) => {
    const start = new Date(startTime);
    const end = new Date(start.getTime() + duration * 60 * 1000);
    const use24Hour = language === 'fr';
    const locale = language === 'fr' ? 'fr-CA' : 'en-US';
    const startStr = start.toLocaleTimeString(locale, { hour: use24Hour ? '2-digit' : 'numeric', minute: '2-digit', hour12: !use24Hour });
    const endStr = end.toLocaleTimeString(locale, { hour: use24Hour ? '2-digit' : 'numeric', minute: '2-digit', hour12: !use24Hour });
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    let durationStr = '';
    if (hours > 0) {
      durationStr = `${hours} hour${hours > 1 ? 's' : ''}`;
    }
    if (minutes > 0) {
      durationStr += durationStr ? ` ${minutes} minute${minutes > 1 ? 's' : ''}` : `${minutes} minute${minutes > 1 ? 's' : ''}`;
    }
    return `${startStr} - ${endStr} (${durationStr})`;
  };

  if (isLoading || isLoadingSubscription) {
    return <Loader fullScreen size="lg" text={t('dashboard.loadingProDashboard') || t('common.loading')} />;
  }
  
  if (!user || user.activeRole !== 'professional') {
    navigate('/');
    return null;
  }

  const displayName = user?.businessName || user?.firstName || 'Professional';

  return (
    <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
            {/* Header Section */}
            <div className="mb-6 sm:mb-8 text-center">
                <p className="text-xs sm:text-sm mb-1" style={{ color: colors.pink }}>{t('dashboard.businessOverviewToday') || 'Here is your business overview for today'}</p>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">{t('dashboard.hello')?.replace('{name}', displayName) || `Hello, ${displayName}!`}</h1>
            </div>

            {/* Unlock PRO Feature Banner */}
            {currentPlan === 'free' && (
                <div className="bg-pink-50 border rounded-lg p-4 sm:p-6 mb-6 sm:mb-8" style={{ borderColor: '#FF63E9' }}>
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex-1">
                            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{t('dashboard.unlockProFeatures') || 'Unlock PRO Feature'}</h3>
                            <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>{t('dashboard.proFeaturesDescription') || 'Get 0% commission, advanced analytics, priority support and more'}</p>
                        </div>
                        <div className="flex flex-col gap-2 w-full md:w-auto">
                            <Link 
                                to="/subscription-selection" 
                                className="text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg font-semibold transition-colors text-center text-xs sm:text-sm"
                                style={{ backgroundColor: colors.pink }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#E452E1';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = colors.pink;
                                }}
                            >
                                {t('dashboard.start15DayTrial') || 'Start 15 Days Free Trial'}
                            </Link>
                            <Link 
                                to="/subscription-selection" 
                                className="font-bold text-gray-900 text-center text-xs sm:text-sm transition-colors"
                                style={{ 
                                    textDecoration: 'underline',
                                    textDecorationThickness: '2px',
                                    textUnderlineOffset: '4px',
                                    textDecorationColor: '#000000'
                                }}
                            >
                                {t('dashboard.viewPlans') || 'View Plans'}
                            </Link>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Business Metrics Cards - 2 rows of 3 */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
                <StatCard 
                    icon={<DollarSign className="w-5 h-5" style={{ color: colors.pink }}/>} 
                    title={t('dashboard.revenue') || 'Revenue'} 
                    value={`$${summary?.revenue?.toFixed(2) || '0.00'}`} 
                />
                <StatCard 
                    icon={<Calendar className="w-5 h-5" style={{ color: colors.pink }}/>} 
                    title={t('dashboard.totalBookings') || 'Total Bookings'} 
                    value={summary?.totalBookings || 0} 
                />
                <StatCard 
                    icon={<Star className="w-5 h-5 fill-current" style={{ color: colors.pink }}/>} 
                    title={t('dashboard.rating') || 'Ratings'} 
                    value={summary?.averageRating?.toFixed(1) || '0.0'} 
                />
                <StatCard 
                    icon={<TrendingUp className="w-5 h-5" style={{ color: colors.pink }}/>} 
                    title={t('dashboard.repeatClients') || 'Repeated Clients'} 
                    value={summary?.repeatClients || 0} 
                />
                <StatCard 
                    icon={<UserX className="w-5 h-5" style={{ color: colors.pink }}/>} 
                    title={t('dashboard.cancellations') || 'Cancellations'} 
                    value={summary?.cancellations || 0} 
                />
                <StatCard 
                    icon={<Clock className="w-5 h-5" style={{ color: colors.pink }}/>} 
                    title={t('dashboard.noShows') || 'Customer Not Showed Up'} 
                    value={summary?.noShows || 0} 
                />
            </div>

            {/* Share your profile Section */}
            <div className="mb-6 sm:mb-8">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">{t('dashboard.shareYourProfile') || 'Share your profile'}</h2>
                </div>
                <div className="bg-pink-50 border rounded-lg p-3 flex items-center gap-2 sm:gap-3" style={{ borderColor: '#FF63E9' }}>
                    <input 
                        type="text" 
                        value={bookingLink} 
                        readOnly
                        className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm text-gray-700 font-mono truncate"
                    />
                    <button 
                        onClick={handleShareLink}
                        className="p-1.5 sm:p-2 hover:bg-pink-100 rounded-lg transition-colors flex-shrink-0"
                        title="Share"
                    >
                        <Share2 className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: colors.pink }} />
                    </button>
                    <button 
                        onClick={handleCopyLink}
                        className="p-1.5 sm:p-2 hover:bg-pink-100 rounded-lg transition-colors flex-shrink-0"
                        title="Copy"
                    >
                        <Copy className={`w-4 h-4 sm:w-5 sm:h-5 ${copied ? 'text-green-600' : ''}`} style={copied ? {} : { color: colors.pink }} />
                    </button>
                </div>
            </div>

            {/* Today's Appointments Section */}
            <div className="bg-white border rounded-lg p-4 sm:p-6 mb-6 sm:mb-8" style={{ borderColor: '#FF63E9' }}>
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-1">{t('dashboard.todaysAppointments') || "Today's Appointments"}</h2>
                <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">{t('dashboard.todaysAppointmentsDescription') || "Following are all your today's appointments"}</p>
                <div className="space-y-3 sm:space-y-4">
                    {appointments.length > 0 ? (
                        appointments.map((app: any, i: number) => {
                            const clientName = app.client?.firstName || app.client?.lastName 
                                ? `${app.client?.firstName || ''} ${app.client?.lastName || ''}`.trim() 
                                : app.clientName || 'N/A';
                            const location = app.clientAddress || app.location || app.address || 'N/A';
                            const serviceName = app.service?.name || app.serviceName || t('dashboard.service') || 'Service';
                            const bookingId = app.bookingId || app.bookingReference || app._id?.slice(-6).toUpperCase() || 'N/A';
                            
                            return (
                                <div key={app._id || i} className="border-b border-gray-200 pb-3 sm:pb-4 last:border-b-0 last:pb-0">
                                    <p className="font-semibold text-sm sm:text-base text-gray-900 mb-2">{serviceName}</p>
                                    <p className="text-xs sm:text-sm text-gray-700 mb-1">
                                        <span className="font-medium">{t('dashboard.clientName') || 'Client Name'}:</span> {clientName}
                                    </p>
                                    <p className="text-xs sm:text-sm text-gray-700 mb-1">
                                        <span className="font-medium">{t('dashboard.clientLocation') || 'Client Location'} -</span> {location}
                                    </p>
                                    <p className="text-xs sm:text-sm text-gray-700 mb-1">
                                        <span className="font-medium">{t('dashboard.time') || 'Time'}:</span> {formatTimeRange(app.startTime, app.duration || app.service?.duration || 60)}
                                    </p>
                                    <p className="text-xs sm:text-sm text-gray-700">
                                        <span className="font-medium">{t('dashboard.bookingId') || 'Booking ID'}:</span> {bookingId}
                                    </p>
                                </div>
                            );
                        })
                    ) : (
                        <div className="text-center py-10 text-gray-500 text-sm">{t('dashboard.noAppointmentsToday') || 'No appointments scheduled for today'}</div>
                    )}
                </div>
            </div>

            {/* Complete your profile Section */}
            <div className="bg-white border rounded-lg p-4 sm:p-6" style={{ borderColor: '#FF63E9' }}>
                <ProfileCompletionCard />
            </div>
        </div>
    </div>
    );
}
