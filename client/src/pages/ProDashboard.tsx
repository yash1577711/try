import { Plus, Edit, DollarSign, Users, Star, Calendar, MapPin, Clock, Settings, CheckCircle, AlertCircle, Lock, Share, XCircle, RefreshCw, TrendingUp, Eye, Target, Calendar as CalendarIcon, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSelector } from "react-redux";
import Header from "@/components/Header";
import professionalApi from "@/api/professionalApi";
import { useToast } from "@/contexts/ToastContext";
import { useLanguage } from "@/contexts/LanguageContext";
import activityProgressIcon from "@assets/image_1750151784027.png";

interface Service {
  id: number;
  name: string;
  price: number;
  duration: number;
  description: string;
}

interface ProfileCompletionItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  urgent?: boolean;
  value?: string;
}

interface DashboardSummary {
  revenue: number;
  totalBookings: number;
  rating: number;
  activeClients: number;
  repeatClients: number;
  noShows: number;
}

interface Appointment {
  id: string;
  time: string;
  serviceName: string;
  clientName: string;
  price: number;
  status: string;
}

interface ProfessionalProfile {
  firstName: string;
  lastName: string;
  bio: string;
  location: {
    address: string;
    city: string;
    province: string;
  };
  avatar: string;
  averageRating: number;
  services: any[];
  gallery: any[];
  availability: any;
  stripeAccountId: string;
}

export default function ProDashboardPro() {
  const { user } = useSelector((state: any) => state.auth);
  const { addToast } = useToast();
  const { t } = useLanguage();
  
  // Real data state
  const [dashboardSummary, setDashboardSummary] = useState<DashboardSummary | null>(null);
  const [todaysAppointments, setTodaysAppointments] = useState<Appointment[]>([]);
  const [professionalProfile, setProfessionalProfile] = useState<ProfessionalProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [currentDate, setCurrentDate] = useState(() => new Date().toDateString());

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      const [summaryRes, appointmentsRes, profileRes] = await Promise.all([
        professionalApi.getDashboardSummary(),
        professionalApi.getTodaysAppointments(),
        professionalApi.getMyCompleteProfile()
      ]);

      setDashboardSummary(summaryRes.data.data);
      setTodaysAppointments(appointmentsRes.data.data.appointments || []);
      setProfessionalProfile(profileRes.data.data);
    } catch (error) {
      addToast({
        type: 'error',
        title: t('common.error'),
        message: t('dashboard.failedToLoadData')
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [addToast]);

  // Track date changes and refetch appointments when date changes
  useEffect(() => {
    const checkDateChange = () => {
      const today = new Date().toDateString();
      if (today !== currentDate) {
        setCurrentDate(today);
        // Refetch appointments when date changes
        professionalApi.getTodaysAppointments()
          .then((appointmentsRes) => {
            setTodaysAppointments(appointmentsRes.data.data.appointments || []);
          })
          .catch((error) => {
            console.error('Error refetching appointments:', error);
          });
      }
    };

    // Check for date changes every minute
    const interval = setInterval(checkDateChange, 60000);
    
    // Set up midnight timer to refresh at start of new day
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0); // Next midnight
    const msUntilMidnight = midnight.getTime() - now.getTime();
    
    let dailyInterval: NodeJS.Timeout | null = null;
    const midnightTimer = setTimeout(() => {
      checkDateChange();
      // After first midnight, check every minute
      dailyInterval = setInterval(checkDateChange, 60000);
    }, msUntilMidnight);

    return () => {
      clearInterval(interval);
      clearTimeout(midnightTimer);
      if (dailyInterval) {
        clearInterval(dailyInterval);
      }
    };
  }, [currentDate]);

  // Use real data from API with fallbacks
  const professionalData = {
    name: professionalProfile ? `${professionalProfile.firstName} ${professionalProfile.lastName}` : (user ? `${user.firstName} ${user.lastName}` : "Professional"),
    bio: professionalProfile?.bio || "",
    location: professionalProfile?.location ? 
      `${professionalProfile.location.city}, ${professionalProfile.location.province}` : "",
    profileImage: professionalProfile?.avatar || user?.avatar || null,
    portfolio: professionalProfile?.gallery || [],
    workingHours: professionalProfile?.availability ? "Set" : "Not set",
    services: (professionalProfile?.services?.length || 0) > 0,
    payoutAccount: !!professionalProfile?.stripeAccountId
  };

  // Only use real data - no fallbacks
  const displaySummary = dashboardSummary;

  const profileCompletion: ProfileCompletionItem[] = [
    {
      id: "services",
      title: t('dashboard.addYourServices'),
      description: t('dashboard.completeServiceMenu'),
      completed: professionalData.services,
      urgent: true
    },
    {
      id: "portfolio",
      title: t('dashboard.portfolioGallery'),
      description: t('dashboard.showcaseBestWork'),
      completed: professionalData.portfolio.length > 0,
      urgent: false
    },
    {
      id: "working-hours",
      title: t('dashboard.workingHours'),
      description: t('dashboard.setYourAvailability'),
      completed: !!professionalData.workingHours,
      urgent: false
    },
    {
      id: "payout",
      title: t('dashboard.setupPayoutAccount'),
      description: t('dashboard.connectBankAccount'),
      completed: professionalData.payoutAccount,
      urgent: true
    }
  ];

  const completedItems = profileCompletion.filter(item => item.completed).length;
  const completionPercentage = Math.round((completedItems / profileCompletion.length) * 100);
  const isProfileMostlyComplete = completionPercentage >= 80;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('dashboard.loadingProDashboard')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/30">
      {/* Dashboard Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="text-center sm:text-left mb-4 sm:mb-0">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">{t('dashboard.proDashboard')}</h1>
              <p className="text-pink-100">{t('dashboard.hello').replace('{name}', professionalData.name)}</p>
            </div>
            <div className="text-center sm:text-right">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
                <span className="text-pink-100 text-sm">{t('dashboard.proPlan')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        
        {/* Debug Panel - Remove this in production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-800 mb-2">🐛 Debug Info</h3>
            <div className="text-sm text-yellow-700 space-y-1">
              <p><strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}</p>
              <p><strong>Dashboard Summary:</strong> {dashboardSummary ? 'Loaded' : 'Not loaded'}</p>
              <p><strong>Appointments:</strong> {todaysAppointments.length} appointments</p>
              <p><strong>Profile:</strong> {professionalProfile ? 'Loaded' : 'Not loaded'}</p>
              <p><strong>User:</strong> {user ? `${user.firstName} ${user.lastName}` : 'Not loaded'}</p>
            </div>
          </div>
        )}
        
        {/* Calendar and Performance Overview - Same Level on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Today's Schedule */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 sm:mb-0">{t('dashboard.todaysSchedule')}</h2>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-gray-600 hover:text-gray-800 text-xs sm:text-sm p-1 sm:p-2"
              >
                <span className="block sm:hidden">{t('dashboard.view')}</span>
                <span className="hidden sm:block">{t('dashboard.viewCalendar')}</span>
              </Button>
            </div>
            
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                </div>
              ) : todaysAppointments.length > 0 ? (
                todaysAppointments.map((appointment) => (
                  <div key={appointment.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200">
                    <div className="mb-3 sm:mb-0">
                      <h3 className="font-medium text-gray-900">{appointment.serviceName}</h3>
                      <p className="text-sm text-gray-600">{appointment.clientName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-purple-600">{appointment.time}</p>
                      <p className="text-sm text-gray-500">${appointment.price}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">{t('dashboard.noAppointmentsToday')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Performance Overview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 text-center mb-6">{t('dashboard.performanceOverview')}</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {/* Revenue */}
              <div className="bg-pink-50 rounded-lg p-4 border border-pink-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-pink-600 mb-1">
                    {isLoading ? '...' : displaySummary ? `$${displaySummary.revenue}` : '--'}
                  </p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">{t('dashboard.revenueLabel')}</p>
                </div>
              </div>

              {/* Bookings */}
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600 mb-1">
                    {isLoading ? '...' : displaySummary ? displaySummary.totalBookings : '--'}
                  </p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">{t('dashboard.bookingsLabel')}</p>
                </div>
              </div>

              {/* Rating */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600 mb-1">
                    {isLoading ? '...' : displaySummary ? displaySummary.rating.toFixed(1) : '--'}
                  </p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">{t('dashboard.ratingLabel')}</p>
                </div>
              </div>

              {/* Active Clients */}
              <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600 mb-1">
                    {isLoading ? '...' : displaySummary.activeClients}
                  </p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">{t('dashboard.activeClientsLabel')}</p>
                </div>
              </div>

              {/* Repeat Clients */}
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600 mb-1">
                    {isLoading ? '...' : displaySummary ? displaySummary.repeatClients : '--'}
                  </p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">{t('dashboard.repeatClientsLabel')}</p>
                </div>
              </div>

              {/* No-Shows */}
              <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600 mb-1">
                    {isLoading ? '...' : displaySummary.noShows}
                  </p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">{t('dashboard.noShowsLabel')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Smart Profile Completion - High Priority for Incomplete Profiles */}
        {!isProfileMostlyComplete && (
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-200 shadow-sm p-4 sm:p-6">
            <div className="flex items-center mb-4 sm:mb-6">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Settings className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900">{t('dashboard.completeYourProfile')}</h3>
                  <p className="text-xs sm:text-sm text-gray-600">{t('dashboard.percentComplete').replace('{percent}', completionPercentage.toString())} • {t('dashboard.getMoreBookings')}</p>
                </div>
              </div>
            </div>
            
            {/* Mobile: Show only 2 most important items, Desktop: Show more */}
            <div className="space-y-3 sm:grid sm:grid-cols-1 lg:grid-cols-2 sm:gap-4 sm:space-y-0">
              {profileCompletion
                .filter(item => !item.completed)
                .slice(0, isMobile ? 2 : 4)
                .map((item) => (
                  <div key={item.id} className="bg-white rounded-lg p-3 sm:p-4 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0 pr-3">
                        <h4 className="font-medium text-gray-900 text-sm sm:text-base truncate">{item.title}</h4>
                        <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1 line-clamp-1">{item.description}</p>
                      </div>
                      <Button size="sm" className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-2 sm:px-3 py-1 text-xs sm:text-sm flex-shrink-0">
                        {t('dashboard.add')}
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
            
            {/* Always show "Complete Profile" button when there are incomplete items */}
            {profileCompletion.filter(item => !item.completed).length > 0 && (
              <div className="mt-4 text-center">
                <Link href="/professional-signup">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-pink-300 text-pink-600 hover:bg-pink-50 hover:border-pink-400"
                  >
                    {t('dashboard.completeProfile')} ({t('dashboard.remaining').replace('{count}', profileCompletion.filter(item => !item.completed).length.toString())})
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Client Analytics & Insights */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('dashboard.clientAnalyticsInsights')}</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Profile Views */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{t('dashboard.profileViews')}</h3>
              <p className="text-2xl font-bold text-gray-900 mb-2">342</p>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-green-600 font-medium">{t('dashboard.percentVsLastWeek').replace('{percent}', '18')}</p>
              </div>
              <Link href="/profile-viewers">
                <p className="text-sm text-pink-600 hover:text-purple-600 cursor-pointer transition-colors">{t('dashboard.seeMessageViewers')}</p>
              </Link>
            </div>

            {/* Peak Activity */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{t('dashboard.peakActivity')}</h3>
              <p className="text-2xl font-bold text-gray-900 mb-2">2-4 PM</p>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-blue-600 font-medium">{t('dashboard.moreActiveThisWeek')}</p>
              </div>
              <Link href="/best-booking-times">
                <p className="text-sm text-pink-600 hover:text-purple-600 cursor-pointer transition-colors">{t('dashboard.bestBookingTimes')}</p>
              </Link>
            </div>

            {/* Conversion Rate */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{t('dashboard.conversionRate')}</h3>
              <p className="text-2xl font-bold text-gray-900 mb-2">18%</p>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-green-600 font-medium">{t('dashboard.percentVsLastWeek').replace('{percent}', '3')}</p>
              </div>
              <Link href="/business-insights">
                <p className="text-sm text-pink-600 hover:text-purple-600 cursor-pointer transition-colors">{t('dashboard.viewDetailedMetrics')}</p>
              </Link>
            </div>
          </div>
        </div>

        {/* Growth Actions */}
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">{t('dashboard.growthActions')}</h2>
          
          <div className="space-y-6">
            {/* Invite Clients */}
            <div className="bg-white rounded-lg p-6 border border-pink-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center mr-4">
                  <Share className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{t('dashboard.inviteClientsToBook')}</h3>
                  <p className="text-gray-600">{t('dashboard.shareProfileLetBook')}</p>
                </div>
              </div>
              <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white">
                {t('dashboard.shareProfile')}
              </Button>
            </div>

            {/* Get Reviews */}
            <div className="bg-white rounded-lg p-6 border border-pink-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center mr-4">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{t('dashboard.getReviewsFromClients')}</h3>
                  <p className="text-gray-600">{t('dashboard.requestReviewsDescription')}</p>
                </div>
              </div>
              <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white">
                {t('dashboard.requestReviews')}
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}