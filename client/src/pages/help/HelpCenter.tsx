import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Play, X } from "lucide-react";
import Footer from '../../components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';
import helpCenterApi from '@/api/helpCenterApi';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Search: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg></Icon>;
const MessageCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input className={`w-full p-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 transition-colors duration-200 ${className}`} {...props} />
);
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className, ...props }) => (
  <button className={`inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 ${className}`} {...props}>{children}</button>
);
// --- END INLINE UI COMPONENTS ---

// FIX: Define an interface for the category objects to include the optional 'link' property.
interface HelpCategory {
    _id?: string;
    title: string;
    description: string;
    image: string;
    link?: string;
    videoUrl?: string;
    category?: 'client' | 'professional';
}

export default function HelpCenter() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Clients");
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [clientCategories, setClientCategories] = useState<HelpCategory[]>([]);
  const [professionalCategories, setProfessionalCategories] = useState<HelpCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [videoUrl, setVideoUrl] = useState<string>("");

  // Fetch help center items from API
  useEffect(() => {
    const fetchHelpCenterItems = async () => {
      try {
        setIsLoading(true);
        const [clientResponse, professionalResponse] = await Promise.all([
          helpCenterApi.getHelpCenterItems({ category: 'client' }),
          helpCenterApi.getHelpCenterItems({ category: 'professional' })
        ]);

        if (clientResponse?.data?.data?.items) {
          setClientCategories(clientResponse.data.data.items);
        }
        if (professionalResponse?.data?.data?.items) {
          setProfessionalCategories(professionalResponse.data.data.items);
        }
      } catch (error) {
        console.error('Error fetching help center items:', error);
        // Fallback to empty arrays on error
        setClientCategories([]);
        setProfessionalCategories([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHelpCenterItems();
  }, []);

  const categories = selectedCategory === "Clients" 
    ? clientCategories 
    : professionalCategories.slice(0, 1); // Only show the first professional card
  
  // Translation function for categories
  const getCategoryTitle = (title: string) => {
    const titleMap: Record<string, string> = {
      "How to Book": t('helpCenter.howToBook'),
      "Payment & Billing": t('helpCenter.paymentBilling'),
      "Manage Appointments": t('helpCenter.manageAppointments'),
      "Reviews & Ratings": t('helpCenter.reviewsRatings'),
      "Account Settings": t('helpCenter.accountSettings'),
      "Safety & Trust": t('helpCenter.safetyTrust'),
      "Joining as a Pro": t('helpCenter.joiningAsPro'),
      "createProAccount": t('helpCenter.createProAccount'),
      "Free Plan Features": t('helpCenter.freePlanFeatures'),
      "Pro Plan Benefits": t('helpCenter.proPlanBenefits'),
      "Payments & Earnings": t('helpCenter.paymentsEarnings'),
      "Managing Your Calendar": t('helpCenter.managingCalendar'),
      "Managing Reviews": t('helpCenter.managingReviews'),
    };
    return titleMap[title] || title;
  };
  
  const getCategoryDescription = (description: string) => {
    const descMap: Record<string, string> = {
      "Find and book your perfect beauty professional in just a few clicks.": t('helpCenter.findBookDescription'),
      "Understand payment options, deposits, and how billing works.": t('helpCenter.paymentBillingDescription'),
      "View, reschedule, or cancel your bookings with your stylist.": t('helpCenter.manageAppointmentsDescription'),
      "Learn how to leave reviews and rate your beauty professionals.": t('helpCenter.reviewsRatingsDescription'),
      "Update your profile, password, and notification preferences.": t('helpCenter.accountSettingsDescription'),
      "Learn about our policies for a safe and secure experience.": t('helpCenter.safetyTrustDescription'),
      "Setting up your profile is easy—choose your categories and start accepting bookings.": t('helpCenter.joiningAsProDescription'),
      "Everything you need to start your beauty business on TressMee.": t('helpCenter.freePlanFeaturesDescription'),
      "Unlock advanced features for growth—enhanced visibility and 0% commission.": t('helpCenter.proPlanBenefitsDescription'),
      "Set up payouts, understand commission, and track your earnings.": t('helpCenter.paymentsEarningsDescription'),
      "Sync your external calendar and manage your availability seamlessly.": t('helpCenter.managingCalendarDescription'),
      "Tips for creating a stunning profile that attracts more clients.": t('helpCenter.managingReviewsDescription'),
    };
    return descMap[description] || description;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{t('helpCenter.howCanWeHelp')}</h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            {t('helpCenter.findAnswers')}
          </p>
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder={t('helpCenter.searchForAnswers')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 py-3 bg-white text-gray-900 !rounded-full"
              style={{ 
                borderColor: colors.pink,
                borderWidth: '1px',
                borderStyle: 'solid'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = colors.pink;
                e.target.style.boxShadow = `0 0 0 2px rgba(255, 99, 233, 0.2)`;
              }}
              onBlur={(e) => {
                e.target.style.boxShadow = '';
              }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Navigation Tabs */}
        <div className="mb-10 flex justify-center">
          <div className="flex bg-white rounded-full p-1.5" style={{ border: `1px solid ${colors.pink}` }}>
            <button
              onClick={() => setSelectedCategory("Clients")}
              className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${selectedCategory === "Clients" ? "text-white" : "text-gray-600 hover:text-gray-900"}`}
              style={selectedCategory === "Clients" ? { backgroundColor: colors.pink } : {}}
            >
              {t('helpCenter.forClients')}
            </button>
            <button
              onClick={() => setSelectedCategory("Professionals")}
              className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${selectedCategory === "Professionals" ? "text-white" : "text-gray-600 hover:text-gray-900"}`}
              style={selectedCategory === "Professionals" ? { backgroundColor: colors.pink } : {}}
            >
              {t('helpCenter.forProfessionals')}
            </button>
          </div>
        </div>

        {/* Help Topic Cards */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-600">Loading help center content...</div>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-600">No help center content available.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => {
            const isProfessional = selectedCategory === "Professionals";
            const handleCardClick = (e: React.MouseEvent) => {
              if (isProfessional && category.videoUrl) {
                e.preventDefault();
                setVideoUrl(category.videoUrl);
                setIsVideoModalOpen(true);
              }
            };

            return (
              <div 
                key={category._id || category.title} 
                className="group block"
                onClick={isProfessional ? handleCardClick : undefined}
              >
                {isProfessional ? (
                  <div className="bg-white rounded-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer overflow-hidden h-full flex flex-col relative" style={{ border: `1px solid ${colors.pink}` }}>
                    <div className="h-40 overflow-hidden relative">
                      <img 
                        src={category.image} 
                        alt={category.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          // Fallback to mqdefault if hqdefault fails
                          const target = e.target as HTMLImageElement;
                          if (target.src.includes('hqdefault.jpg')) {
                            target.src = target.src.replace('hqdefault.jpg', 'mqdefault.jpg');
                          } else if (target.src.includes('mqdefault.jpg')) {
                            target.src = target.src.replace('mqdefault.jpg', 'sddefault.jpg');
                          }
                        }}
                      />
                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center transition-all duration-300">
                        <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: colors.pink }}>
                          <Play className="w-8 h-8 text-white ml-1" fill="white" />
                        </div>
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 
                        className="font-bold text-lg mb-2 transition-colors group-hover:text-[#FF63E9]" 
                        style={{ color: '#111827' }}
                      >
                        {getCategoryTitle(category.title)}
                      </h3>
                      <span className="text-sm font-semibold mt-4 inline-block" style={{ color: colors.pink }}>Watch Video →</span>
                    </div>
                  </div>
                ) : (
                  <Link to={category.link || `/help/guides/${category._id || category.title}`} className="group block">
              <div className="bg-white rounded-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer overflow-hidden h-full flex flex-col" style={{ border: `1px solid ${colors.pink}` }}>
                <div className="h-40 overflow-hidden">
                  <img src={category.image} alt={category.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 
                    className="font-bold text-lg mb-2 transition-colors group-hover:text-[#FF63E9]" 
                    style={{ color: '#111827' }}
                  >
                    {getCategoryTitle(category.title)}
                  </h3>
                  <p className="text-sm text-gray-600 flex-grow">{getCategoryDescription(category.description)}</p>
                  <span className="text-sm font-semibold mt-4 inline-block" style={{ color: colors.pink }}>{t('helpCenter.readMore')} →</span>
                </div>
              </div>
            </Link>
                )}
              </div>
            );
          })}
          </div>
        )}

        {/* Video Modal */}
        {isVideoModalOpen && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4"
            onClick={() => setIsVideoModalOpen(false)}
          >
            <div 
              className="relative w-full max-w-4xl bg-white rounded-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setIsVideoModalOpen(false)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white bg-opacity-90 hover:bg-opacity-100 flex items-center justify-center transition-all duration-200 shadow-lg"
                style={{ color: colors.pink }}
              >
                <X className="w-6 h-6" />
              </button>
              
              {/* Video Embed */}
              {videoUrl && (
                <div className="relative pb-[56.25%] h-0 overflow-hidden">
                  <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src={`${videoUrl}?autoplay=1`}
                    title="TressMee Professional Guide"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Contact Support CTA */}
        <div className="mt-20 rounded-2xl p-10 text-center" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)', border: `1px solid ${colors.pink}` }}>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">{t('helpCenter.stillNeedHelp')}</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            {t('helpCenter.supportTeamAvailable')}
          </p>
          <Link to="/contact">
            <Button className="text-white px-8 py-3 text-base hover:opacity-90" style={{ backgroundColor: colors.pink }}>
              {t('helpCenter.contactSupport')}
            </Button>
          </Link>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}