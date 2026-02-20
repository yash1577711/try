import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, Clock, Loader2, ArrowLeft, Eye, Users, MessageCircle, Calendar } from "lucide-react";
import Footer from "@/components/Footer";
import analyticsApi from "@/api/analyticsApi";
import profileVisitApi from "@/api/profileVisitApi";
import { useProfessionalPlan } from "@/hooks/useProfessionalPlan";
import FeatureLock from "@/components/FeatureLock";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ChatButton from "@/components/ChatButton";
import { useLanguage } from "@/contexts/LanguageContext";
import Loader from "@/components/Loader";
import { colors } from "@/lib/colors";

// Define interfaces for our data structures
interface MostBookedService {
  name: string;
  bookingCount: number;
}

interface DayCount {
  day: string;
  count: number;
}

interface TimeCount {
  time: string;
  count: number;
}

interface PopularDaysTimes {
  weekly: {
    days: DayCount[];
    times: TimeCount[];
  };
  monthly: {
    days: DayCount[];
    times: TimeCount[];
  };
}

interface MarketInsight {
  metric: string;
  value: string;
  trend: string;
  period: string;
}

interface ProfileViewer {
  id: string;
  visitorId: string;
  name: string;
  avatar: string;
  lastVisited: string;
  lastVisitedAt: string;
}

interface InsightsData {
  profileViews: {
    totalCount: number;
  };
  mostBookedServices: MostBookedService[];
  popularDaysTimes: PopularDaysTimes;
  marketInsights: MarketInsight[];
  averageServicePrice?: number;
  newClientsThisMonth?: number;
  cancellationRate?: number;
}

export default function BusinessInsights() {
  const { t } = useLanguage();
  const { isPro, isLoading: isPlanLoading } = useProfessionalPlan();
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [profileViewers, setProfileViewers] = useState<ProfileViewer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingViewers, setIsLoadingViewers] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProFeature, setIsProFeature] = useState(false);
  const [timePeriod, setTimePeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [averageServicePrice, setAverageServicePrice] = useState<number>(0);
  const [newClientsThisMonth, setNewClientsThisMonth] = useState<number>(0);
  const [cancellationRate, setCancellationRate] = useState<number>(0);

  useEffect(() => {
    const fetchInsights = async () => {
      if (!isPro && !isPlanLoading) {
        setIsProFeature(true);
        setIsLoading(false);
        setIsLoadingViewers(false);
        return;
      }
      
      setIsLoading(true);
      setError(null);
      setIsProFeature(false);
      try {
        const response = await analyticsApi.getBusinessInsights();
        setInsights(response.data.data);
      } catch (err: any) {
        // Check if error is 403 (pro feature required)
        if (err?.response?.status === 403 || err?.response?.data?.message?.includes('PRO') || err?.response?.data?.message?.includes('pro')) {
          setIsProFeature(true);
        } else {
          setError(t('businessInsights.couldNotLoad'));
        }
      } finally {
        setIsLoading(false);
      }
    };

    const fetchProfileViewers = async () => {
      if (!isPro && !isPlanLoading) {
        setIsLoadingViewers(false);
        return;
      }

      try {
        setIsLoadingViewers(true);
        const response = await profileVisitApi.getVisitors();
        setProfileViewers(response.data.data.visitors || []);
      } catch (err: any) {
        console.error('Failed to fetch profile viewers:', err);
        setProfileViewers([]);
      } finally {
        setIsLoadingViewers(false);
      }
    };

    if (!isPlanLoading) {
      fetchInsights();
      fetchProfileViewers();
    }
  }, [isPro, isPlanLoading]);

  // Calculate metrics when insights data is available
  useEffect(() => {
    if (insights) {
      // Use values from API response (calculated on backend)
      // Average Service Price
      if (typeof insights.averageServicePrice === 'number' && !isNaN(insights.averageServicePrice)) {
        setAverageServicePrice(insights.averageServicePrice);
      } else {
        setAverageServicePrice(0);
      }

      // New Clients This Month
      if (typeof insights.newClientsThisMonth === 'number' && !isNaN(insights.newClientsThisMonth)) {
        setNewClientsThisMonth(insights.newClientsThisMonth);
      } else {
        setNewClientsThisMonth(0);
      }

      // Cancellation Rate
      if (typeof insights.cancellationRate === 'number' && !isNaN(insights.cancellationRate)) {
        setCancellationRate(insights.cancellationRate);
      } else {
        setCancellationRate(0);
      }
    } else {
      // Reset to 0 if insights is null
      setAverageServicePrice(0);
      setNewClientsThisMonth(0);
      setCancellationRate(0);
    }
  }, [insights]);

  if (isPlanLoading || isLoading) {
    return <Loader fullScreen size="lg" text={t('businessInsights.loading')} />;
  }

  if (isProFeature || (!isPro && !insights)) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
      <main className="flex-1 px-3 sm:px-4 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="mb-6 sm:mb-8 text-center">
            <p className="text-xs sm:text-sm mb-2" style={{ color: colors.pink }}>{t('businessInsights.trackPerformanceMetrics')}</p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">{t('businessInsights.title')}</h1>
          </div>

            {/* Lock Message */}
            <div className="mb-8">
              <FeatureLock 
                featureName={t('businessInsights.title')}
                description={t('businessInsights.featureDescription')}
                className="rounded-xl"
                showOverlay={false}
              />
            </div>

            {/* Performance Metrics Section - Locked Preview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
              {/* Profile Views */}
              <div className="bg-white rounded-lg p-4 sm:p-6 border opacity-60 relative text-center" style={{ borderColor: colors.pink }}>
                <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                  <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mb-2">{t('businessInsights.profileViews')}</p>
                <p className="text-2xl sm:text-3xl font-bold text-black">--</p>
              </div>

              {/* Average Service Price */}
              <div className="bg-white rounded-lg p-4 sm:p-6 border opacity-60 relative text-center" style={{ borderColor: colors.pink }}>
                <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                  <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mb-2">{t('businessInsights.averageServicePrice')}</p>
                <p className="text-2xl sm:text-3xl font-bold text-black">--</p>
              </div>

              {/* New Clients This Month */}
              <div className="bg-white rounded-lg p-4 sm:p-6 border opacity-60 relative text-center" style={{ borderColor: colors.pink }}>
                <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                  <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mb-2">{t('businessInsights.newClientsThisMonth')}</p>
                <p className="text-2xl sm:text-3xl font-bold text-black">--</p>
              </div>

              {/* Cancellation Rate */}
              <div className="bg-white rounded-lg p-4 sm:p-6 border opacity-60 relative text-center" style={{ borderColor: colors.pink }}>
                <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                  <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mb-2">{t('businessInsights.cancellationRate')}</p>
                <p className="text-2xl sm:text-3xl font-bold text-black">--</p>
              </div>
            </div>

            {/* Busiest Booking Times & Days Section - Locked Preview */}
            <div className="mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('businessInsights.busiestBookingTimesDays')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-white rounded-lg p-4 sm:p-6 opacity-60 relative" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                    <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                  </div>
                  <p className="text-xl sm:text-2xl font-bold mb-2" style={{ color: colors.pink }}>--</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>{t('businessInsights.peakHours')}</p>
                </div>
                <div className="bg-white rounded-lg p-4 sm:p-6 opacity-60 relative" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                    <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                  </div>
                  <p className="text-xl sm:text-2xl font-bold mb-2" style={{ color: colors.pink }}>--</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>{t('businessInsights.busiestDay')}</p>
                </div>
                <div className="bg-white rounded-lg p-4 sm:p-6 opacity-60 relative" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                    <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                  </div>
                  <p className="text-xl sm:text-2xl font-bold mb-2" style={{ color: colors.pink }}>--</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>{t('businessInsights.slowestDay')}</p>
                </div>
              </div>
            </div>

            {/* Top Performing Services Section - Locked Preview */}
            <div className="mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('businessInsights.topPerformingServices')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-white rounded-lg p-4 sm:p-6 opacity-60 relative" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                    <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                  </div>
                  <p className="text-lg sm:text-xl md:text-2xl font-bold mb-2" style={{ color: colors.pink }}>--</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>-- {t('businessInsights.bookings')}</p>
                </div>
                <div className="bg-white rounded-lg p-4 sm:p-6 opacity-60 relative" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                    <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                  </div>
                  <p className="text-lg sm:text-xl md:text-2xl font-bold mb-2" style={{ color: colors.pink }}>--</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>-- {t('businessInsights.bookings')}</p>
                </div>
                <div className="bg-white rounded-lg p-4 sm:p-6 opacity-60 relative" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center">
                    <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
                  </div>
                  <p className="text-lg sm:text-xl md:text-2xl font-bold mb-2" style={{ color: colors.pink }}>--</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>-- {t('businessInsights.bookings')}</p>
                </div>
              </div>
            </div>

            {/* Recent Profile Viewers Section - Locked Preview */}
            <div className="bg-white rounded-lg overflow-hidden opacity-60 relative" style={{ border: `1px solid ${colors.pink}` }}>
              <div className="absolute inset-0 bg-gray-100/30 rounded-lg flex items-center justify-center z-10">
                <p className="text-xs sm:text-sm text-gray-500">{t('businessInsights.proFeature')}</p>
              </div>
              {/* Header */}
              <div className="p-3 sm:p-4" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                <h2 className="text-lg sm:text-xl font-bold text-black">{t('businessInsights.recentProfileViewers')}</h2>
              </div>
              
              {/* Content */}
              <div className="p-4 sm:p-6">
                <div className="text-center py-8">
                  <Users className="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm sm:text-base text-gray-600">{t('businessInsights.proFeature')}</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !insights) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 text-lg mb-4">{error || t('businessInsights.noDataAvailable')}</p>
          <Link href="/dashboard">
            <Button variant="outline">{t('businessInsights.backToDashboard')}</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Destructure the data for easier use in the component
  const { 
    marketInsights = [], 
    mostBookedServices = [], 
    popularDaysTimes, 
    profileViews = { totalCount: 0 } 
  } = insights || {};

  const currentData = popularDaysTimes?.[timePeriod] || { days: [], times: [] };

  // Get top 3 services
  const topServices = mostBookedServices.slice(0, 3);

  // Get peak time, busiest day, and slowest day
  const peakTime = currentData.times.length > 0 
    ? currentData.times.reduce((max, time) => time.count > max.count ? time : max, currentData.times[0])
    : null;
  const busiestDay = currentData.days.length > 0
    ? currentData.days.reduce((max, day) => day.count > max.count ? day : max, currentData.days[0])
    : null;
  const slowestDay = currentData.days.length > 0
    ? currentData.days.reduce((min, day) => day.count < min.count ? day : min, currentData.days[0])
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <main className="flex-1 px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="mb-6 sm:mb-8 text-center">
            <p className="text-xs sm:text-sm mb-2" style={{ color: colors.pink }}>Track performance metrics to help grow your business</p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">Business Insights</h1>
          </div>

          {/* Performance Metrics Section */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {/* Profile Views */}
            <div className="bg-white rounded-lg p-4 sm:p-6 border text-center" style={{ borderColor: colors.pink }}>
              <p className="text-xs sm:text-sm text-gray-600 mb-2">{t('businessInsights.profileViews')}</p>
              <p className="text-2xl sm:text-3xl font-bold text-black">{profileViews.totalCount || 0}</p>
            </div>

            {/* Average Service Price */}
            <div className="bg-white rounded-lg p-4 sm:p-6 border text-center" style={{ borderColor: colors.pink }}>
              <p className="text-xs sm:text-sm text-gray-600 mb-2">{t('businessInsights.averageServicePrice')}</p>
              <p className="text-2xl sm:text-3xl font-bold text-black">${averageServicePrice.toFixed(0)} CAD</p>
            </div>

            {/* New Clients This Month */}
            <div className="bg-white rounded-lg p-4 sm:p-6 border text-center" style={{ borderColor: colors.pink }}>
              <p className="text-xs sm:text-sm text-gray-600 mb-2">{t('businessInsights.newClientsThisMonth')}</p>
              <p className="text-2xl sm:text-3xl font-bold text-black">{newClientsThisMonth}</p>
            </div>

            {/* Cancellation Rate */}
            <div className="bg-white rounded-lg p-4 sm:p-6 border text-center" style={{ borderColor: colors.pink }}>
              <p className="text-xs sm:text-sm text-gray-600 mb-2">{t('businessInsights.cancellationRate')}</p>
              <p className="text-2xl sm:text-3xl font-bold text-black">{cancellationRate.toFixed(0)}%</p>
            </div>
          </div>

          {/* Busiest Booking Times & Days Section */}
          <div className="mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('businessInsights.busiestBookingTimesDays')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {peakTime && (
                <div className="bg-white rounded-lg p-4 sm:p-6" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <p className="text-xl sm:text-2xl font-bold mb-2" style={{ color: colors.pink }}>{peakTime.time}</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>{t('businessInsights.peakHours')}</p>
                </div>
              )}
              {busiestDay && (
                <div className="bg-white rounded-lg p-4 sm:p-6" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <p className="text-xl sm:text-2xl font-bold mb-2" style={{ color: colors.pink }}>{busiestDay.day}</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>{t('businessInsights.busiestDay')}</p>
                </div>
              )}
              {slowestDay && (
                <div className="bg-white rounded-lg p-4 sm:p-6" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                  <p className="text-xl sm:text-2xl font-bold mb-2" style={{ color: colors.pink }}>{slowestDay.day}</p>
                  <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>{t('businessInsights.slowestDay')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Top Performing Services Section */}
          <div className="mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('businessInsights.topPerformingServices')}</h2>
            {topServices.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">{t('businessInsights.noBookingsYet')}</p>
                <p className="text-sm text-gray-400 mt-2">{t('businessInsights.mostBookedServicesDesc')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                {topServices.map((service, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 sm:p-6" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                    <p className="text-lg sm:text-xl md:text-2xl font-bold mb-2" style={{ color: colors.pink }}>
                      {service.name || 'Service'}
                    </p>
                    <p className="text-xs sm:text-sm" style={{ color: colors.pink }}>
                      {service.bookingCount || 0} {service.bookingCount === 1 ? t('businessInsights.booking') : t('businessInsights.bookings')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Profile Viewers Section */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Header */}
            <div className="p-3 sm:p-4" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
              <h2 className="text-lg sm:text-xl font-bold text-black">{t('businessInsights.recentProfileViewers')}</h2>
            </div>
            
            {/* Content */}
            <div className="p-4 sm:p-6">
              {isLoadingViewers ? (
                <div className="flex items-center justify-center py-8">
                  <Loader size="sm" showText={false} />
                </div>
              ) : profileViewers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm sm:text-base text-gray-600">{t('businessInsights.noProfileVisitors')}</p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  {profileViewers.slice(0, 5).map((viewer) => (
                    <div
                      key={viewer.id}
                      className="flex items-center justify-between gap-3 sm:gap-4"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                        {viewer.avatar ? (
                          <img
                            src={viewer.avatar}
                            alt={viewer.name}
                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm sm:text-base font-bold text-black mb-1 truncate">{viewer.name}</h4>
                          <p className="text-xs sm:text-sm text-gray-500 truncate">{viewer.lastVisited}</p>
                        </div>
                        <span 
                          className="hidden sm:inline-block px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium flex-shrink-0"
                          style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)', color: colors.pink }}
                        >
                          TressMee
                        </span>
                      </div>
                      <div className="flex items-center flex-shrink-0">
                        <ChatButton
                          recipientId={viewer.visitorId}
                          recipientName={viewer.name}
                          variant="primary"
                          size="sm"
                          className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white rounded-lg !bg-[#FF63E9] hover:!bg-[#E452E1] border-0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}