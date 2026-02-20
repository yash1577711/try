import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import professionalApi from "@/api/professionalApi";
import profileVisitApi from "@/api/profileVisitApi";
import ChatButton from "@/components/ChatButton";
import Stories from "@/components/Stories";
import StoryIndicator from "@/components/StoryIndicator";
import { useSelector } from "react-redux";
import Loader from "@/components/Loader";
import { useLanguage } from "@/contexts/LanguageContext";

// Import the new tab components
import AboutTab from '@/components/stylist-profile/AboutTab';
import ServicesTab from '@/components/stylist-profile/ServicesTab';
// Create these files using the same pattern as AboutTab and ServicesTab
import PortfolioTab from '@/components/stylist-profile/PortfolioTab';
import ReviewsTab from '@/components/stylist-profile/ReviewsTab';
import ProductsTab from '@/components/stylist-profile/ProductsTab';

// --- START INLINE ICONS & UI ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Star: React.FC<{ className?: string, filled?: boolean }> = ({ className, filled = true }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></Icon>;
const MessageCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg></Icon>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const MapPin: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></Icon>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'default' | 'outline'; size?: 'sm'; children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => <button className={className} {...props}>{children}</button>;
// --- END INLINE ICONS & UI ---

// Placeholder components - create these files for a complete solution
const ChatModal = ({ isOpen, onClose, professionalName, t }: { isOpen: boolean, onClose: () => void, professionalName: string, t: (key: string) => string }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-white rounded-xl shadow-2xl p-4 sm:p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
          <div className="flex justify-between items-center mb-3 sm:mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800">{t('stylistProfile.chatWith').replace('{name}', professionalName)}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
          <p className="text-sm sm:text-base text-gray-600">{t('stylistProfile.chatPlaceholder')}</p>
          <div className="mt-4 sm:mt-6 flex justify-end">
            <Button 
              onClick={onClose} 
              className="text-white text-sm sm:text-base px-3 sm:px-4 py-2 rounded-lg transition-all"
              style={{ backgroundColor: '#FF63E9' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FF63E9'}
            >
              {t('common.close')}
            </Button>
          </div>
        </div>
      </div>
    );
};

export default function StylistProfile() {
  const params = useParams();
  const professionalId = params.id;
  const [, navigate] = useLocation();
  const { t } = useLanguage();

  const [professional, setProfessional] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState('about');
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  
  // Stories state
  const [showStories, setShowStories] = useState(false);
  const { user, isAuthenticated } = useSelector((state: any) => state.auth);

  useEffect(() => {
    if (!professionalId) {
      setError(t('stylistProfile.noProfessionalId'));
      setIsLoading(false);
      return;
    }
    const fetchProfile = async () => {
      try {
        const response = await professionalApi.getPublicProfileById(professionalId);
        const data = response.data.data;
        setProfessional(data);
      } catch (err: any) {
        setError(t('stylistProfile.couldNotLoadProfile'));
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [professionalId, navigate]);

  // Record profile visit when logged-in user views profile
  useEffect(() => {
    if (professional && professional._id && isAuthenticated && user) {
      // Don't record visit if user is viewing their own profile
      if (user._id !== professional._id) {
        profileVisitApi.recordVisit(professional._id).catch(err => {
          // Silently fail - don't interrupt user experience
          console.error('Failed to record profile visit:', err);
        });
      }
    }
  }, [isAuthenticated, user, professional]);

  if (isLoading) {
    return <Loader fullScreen size="lg" text={t('common.loading') || 'Loading...'} />;
  }

  if (error || !professional) {
    return <div className="min-h-screen flex items-center justify-center bg-white p-4">
      <div className="text-center max-w-md">
        <p className="text-red-500 text-sm sm:text-base md:text-lg font-semibold">{error || t('stylistProfile.profileNotFound')}</p>
      </div>
    </div>;
  }

  const bannerColor = professional.bannerColor || '#FCE4F7';
  const formattedTagline = Array.isArray(professional.tagline) ? professional.tagline.join(" • ") : professional.tagline;

  // Calculate average rating and total reviews from reviews array
  const calculateAverageRating = (reviews: any[]) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => {
      // Handle different rating structures: rating.overallRating, rating (number), or overallRating
      const rating = typeof review.rating === 'object' && review.rating?.overallRating 
        ? review.rating.overallRating 
        : (typeof review.rating === 'number' ? review.rating : (review.overallRating || 0));
      return acc + (rating || 0);
    }, 0);
    return sum / reviews.length;
  };

  const reviews = professional.reviews || [];
  const calculatedAverageRating = reviews.length > 0 ? calculateAverageRating(reviews) : (professional.averageRating || 0);
  const calculatedTotalReviews = reviews.length > 0 ? reviews.length : (professional.totalReviews || 0);

  return (
    <div className="min-h-screen bg-white">
        <div className="relative py-6 sm:py-8"  style={{backgroundColor: bannerColor}}>
            <div className="h-40 sm:h-56 md:h-72">
                <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent"></div>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative -mt-16 sm:-mt-20 md:-mt-28">
                    <div className="flex flex-col md:flex-row items-center md:items-end space-y-4 md:space-y-0 md:space-x-6">
                        <StoryIndicator
                          userId={professional._id}
                          profileImageUrl={professional.avatar}
                          size="lg"
                          onClick={() => setShowStories(true)}
                        />
                        <div className="flex-1 text-center md:text-left w-full md:w-auto">
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black break-words">{professional.businessName}</h1>
                            <p className="text-black font-bold text-sm sm:text-base md:text-lg mt-1 break-words">{formattedTagline}</p>
                            <div className="flex flex-col sm:flex-row items-center sm:justify-center md:justify-start gap-2 sm:gap-4 mt-2">
                                <div className="flex items-center gap-2 text-black">
                                    <Star className="w-4 sm:w-5 text-yellow-400" filled />
                                    <span className="font-bold text-base sm:text-lg">{calculatedAverageRating.toFixed(1)}</span>
                                    <span className="font-bold text-sm sm:text-base">({calculatedTotalReviews} {t('common.reviews')})</span>
                                </div>
                                <div className="flex items-center gap-2 text-black">
                                    <div className="w-4 sm:w-5" style={{ color: '#FF63E9' }}>
                                        <MapPin className="w-4 sm:w-5" />
                                    </div>
                                    <span className="font-bold text-sm sm:text-base break-words">{professional.location}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2 sm:pt-4 w-full sm:w-auto">
                            <ChatButton 
                                recipientId={professional._id}
                                recipientName={`${professional.firstName} ${professional.lastName}`}
                                variant="outline"
                                size="md"
                                className="rounded-full shadow-md !border-[#FF63E9] !text-black hover:bg-gray-100 [&_span]:!text-black [&_svg]:!text-black w-full sm:w-auto"
                            />
                            <Button 
                              onClick={() => {
                                if (!isAuthenticated) {
                                  const currentUrl = window.location.href;
                                  const returnUrl = encodeURIComponent(currentUrl);
                                  navigate(`/login?returnUrl=${returnUrl}&action=book&professionalId=${professional._id}`);
                                } else {
                                  navigate(`/booking/${professional._id}/select-service`);
                                }
                              }} 
                              className="text-white text-sm sm:text-base font-semibold px-6 sm:px-8 py-2.5 sm:py-3 rounded-full shadow-md transition-all w-full sm:w-auto"
                              style={{ backgroundColor: '#FF63E9' }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FF63E9'}
                            >
                              {t('stylistProfile.bookNow')}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="border-b border-gray-200 mb-6 sm:mb-8 sticky top-0 bg-white z-10 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
                <nav className="-mb-px flex space-x-4 sm:space-x-8 overflow-x-auto pb-px" aria-label="Tabs">
                    {['about', 'services', 'portfolio', 'reviews', 'products'].map((tab) => (
                        <button 
                          key={tab} 
                          onClick={() => setActiveTab(tab)} 
                          className={`${activeTab === tab ? 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-3 sm:py-4 px-1 border-b-2 font-medium text-sm sm:text-base md:text-lg capitalize transition-colors`}
                          style={activeTab === tab ? { borderBottomColor: '#FF63E9', color: '#FF63E9' } : {}}
                        >
                          {t(`stylistProfile.tab${tab.charAt(0).toUpperCase() + tab.slice(1)}`)}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="min-h-[400px] sm:min-h-[500px]">
                {activeTab === 'about' && <AboutTab professional={professional} />}
                {activeTab === 'services' && <ServicesTab professional={professional} />}
                {activeTab === 'portfolio' && <PortfolioTab gallery={professional.gallery || []} onImageClick={(images, index) => {}} />}
                {activeTab === 'reviews' && <ReviewsTab reviews={reviews} totalReviews={calculatedTotalReviews} />}
                {activeTab === 'products' && <ProductsTab products={professional.products || []} />}
            </div>
        </div>

        <ChatModal isOpen={isChatModalOpen} onClose={() => setIsChatModalOpen(false)} professionalName={professional.businessName} t={t} />
        
        {/* Stories Modal */}
        <Stories
          isOpen={showStories}
          onClose={() => setShowStories(false)}
          userId={professional._id}
          isOwnProfile={false}
        />
    </div>
  );
}