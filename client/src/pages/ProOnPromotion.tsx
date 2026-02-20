import { useState, useEffect } from "react";
import { Heart, Star, MapPin, Clock, ArrowRight, Bookmark, BookmarkCheck, Home, Crown, Users } from "lucide-react";
import Loader from "@/components/Loader";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import ChatModal from "@/components/ChatModal";
import ChatButton from "@/components/ChatButton";
import HeartIcon from "@/components/HeartIcon";
import AuthModal from "@/components/AuthModal";
import ServiceCard, { ServiceCardData } from "@/components/ServiceCard";
import diannePhoto from "@assets/image_1749727077526.png";
// @ts-ignore
import serviceApi from "../api/serviceApi";
// @ts-ignore
import favoritesApi from "../api/favoritesApi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { useLanguage } from "@/contexts/LanguageContext";

// Interface for promotional service data from API
interface PromotionalService {
  serviceId: string;
  serviceName: string;
  price: number;
  duration: number;
  // Discount fields
  isOnPromotion?: boolean;
  promoDiscountType?: 'percentage' | 'fixed';
  promoDiscountValue?: number;
  promoDescription?: string;
  promoEndDate?: string;
  professional: {
    id: string;
    professionalId: string;
    name: string;
    avatar: string;
    tagline: string;
    specialties?: string[]; // Array of specialties from onboarding/pro-settings
    rating: number;
    reviewCount: number;
    bookedCount: number;
    location: {
      city: string;
      province: string;
    };
    homeService: boolean;
    serviceLocationOptions?: string[]; // Array of service location options
    availableSlots: { startTime: string; endTime: string }[];
    serviceImages: { url: string }[];
    distance?: number;
    plan?: 'free' | 'pro' | 'promo';
  };
}

interface ServiceImage {
  id: number;
  url: string;
  alt: string;
}

interface Professional {
  id: number;
  name: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  distance: string;
  estimatedTime: string;
  originalPrice: string;
  discountedPrice: string;
  discountPercentage: number;
  images: ServiceImage[];
  profilePhoto: string;
  homeService: boolean;
  isVerified: boolean;
  isFavorited: boolean;
  availableToday: boolean;
  promoText: string;
  promoEndDate: string;
  availableSlots: string[];
  bookedCount: number;
  promoValidDates: string[];
  subscriptionTier: string;
}

// --- HELPER FUNCTIONS ---
// Helper function to check if promotion is active (not expired)
const isPromotionActive = (service: PromotionalService) => {
  return service.isOnPromotion && 
         service.promoDiscountType && 
         service.promoDiscountValue && 
         (!service.promoEndDate || new Date(service.promoEndDate) >= new Date());
};


export default function ProOnPromotion() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [selectedProfessional, setSelectedProfessional] = useState<PromotionalService | null>(null);

  // AuthModal state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingBookAction, setPendingBookAction] = useState<{ professionalId: string; serviceId: string } | null>(null);

  // Redux state
  const { user, isAuthenticated } = useSelector((state: any) => state.auth);
  const isProfessional = user?.activeRole === 'professional';
  const canBook = isAuthenticated && !isProfessional;

  // Handle post-login book action
  useEffect(() => {
    if (isAuthenticated && pendingBookAction) {
      const { professionalId, serviceId } = pendingBookAction;
      setPendingBookAction(null);
      // Small delay to ensure auth state is fully updated
      setTimeout(() => {
        setLocation(`/booking/${professionalId}/${serviceId}`);
      }, 500);
    }
  }, [isAuthenticated, pendingBookAction, setLocation]);

  const handleBookClick = (professionalId: string, serviceId: string) => {
    if (!isAuthenticated) {
      setPendingBookAction({ professionalId, serviceId });
      setAuthModalOpen(true);
      return;
    }
    setLocation(`/booking/${professionalId}/${serviceId}`);
  };

  // Query client for mutations
  const queryClient = useQueryClient();

  // Fetch promotional services
  const { data: promotionalServices = [], isLoading, error } = useQuery({
    queryKey: ['promotionalServices'],
    queryFn: async () => {
      const response = await serviceApi.getPromotionalServices();
      return response.data.data;
    },
  });

  // Fetch favorites on component mount
  const { data: favoritesData } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoritesApi.getFavorites(),
    enabled: isAuthenticated,
  });

  // Update favorites state when data is fetched
  useEffect(() => {
    if (favoritesData?.data?.data) {
      const favoriteIds = new Set<string>();
      favoritesData.data.data.forEach((fav: any) => {
        // Use serviceId if available, otherwise use _id
        const serviceId = fav.serviceId || fav._id;
        if (serviceId) {
          favoriteIds.add(serviceId);
        }
      });
      setFavorites(favoriteIds);
    }
  }, [favoritesData]);

  // Favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: (serviceId: string) => favoritesApi.toggleFavorite(serviceId),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      // Update local favorites state
      setFavorites(prev => {
        const newFavorites = new Set(prev);
        if (data.data.isFavorite) {
          newFavorites.add(data.data.serviceId);
        } else {
          newFavorites.delete(data.data.serviceId);
        }
        return newFavorites;
      });
    },
    onError: (error: any) => {
      console.error('Error toggling favorite:', error);
    },
  });

  // Function to handle favorite toggle
  const handleToggleFavorite = (serviceId: string) => {
    if (!isAuthenticated) {
      const currentUrl = window.location.href;
      const returnUrl = encodeURIComponent(currentUrl);
      setLocation(`/login?returnUrl=${returnUrl}`);
      return;
    }
    toggleFavoriteMutation.mutate(serviceId);
  };


  // Filter services to only show active, non-expired promotions
  const filteredServices = promotionalServices.filter((service: PromotionalService) => isPromotionActive(service));

  if (isLoading) {
    return <Loader fullScreen size="lg" text={t('proOnPromotion.loadingPromotionalServices')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-pink-50/30">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
      {/* Header */}
        <div className="mb-4 sm:mb-6 md:mb-8">
          <div className="text-center">
            <p className="text-sm sm:text-base md:text-lg text-[#FF63E9] font-medium mb-1 sm:mb-2">
              {t('proOnPromotion.promotionOffersCount').replace('{count}', filteredServices.length.toString())}
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
              {t('proOnPromotion.proOnPromotions')}
            </h1>
        </div>
      </div>

      {/* Service Cards */}
        {error ? (
          <div className="text-center py-12 sm:py-16 md:py-20">
            <div className="max-w-md mx-auto px-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-5 md:mb-6">
                <Heart className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-gray-400" />
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">{t('proOnPromotion.noPromotionsAvailable')}</h2>
              <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-6 sm:mb-7 md:mb-8">
                {t('proOnPromotion.noPromotionsDesc')}
              </p>
            </div>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-12 sm:py-16 md:py-20">
            <div className="max-w-md mx-auto px-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-5 md:mb-6">
                <Heart className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-gray-400" />
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">{t('proOnPromotion.noPromotionsAvailable')}</h2>
              <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-6 sm:mb-7 md:mb-8">
                {t('proOnPromotion.noPromotionsDesc')}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {filteredServices.map((service: PromotionalService) => {
              // Convert PromotionalService to ServiceCardData format
              const serviceCardData: ServiceCardData = {
                serviceId: service.serviceId,
                serviceName: service.serviceName,
                price: service.price,
                duration: service.duration,
                isActive: true,
                isOnPromotion: service.isOnPromotion,
                promoDiscountType: service.promoDiscountType,
                promoDiscountValue: service.promoDiscountValue,
                promoDescription: service.promoDescription,
                promoEndDate: service.promoEndDate,
                professional: {
                  id: service.professional.id,
                  name: service.professional.name,
                  avatar: service.professional.avatar,
                  tagline: service.professional.tagline,
                  specialties: service.professional.specialties,
                  rating: service.professional.rating,
                  reviewCount: service.professional.reviewCount,
                  bookedCount: service.professional.bookedCount,
                  location: service.professional.location,
                  homeService: service.professional.homeService,
                  serviceLocationOptions: service.professional.serviceLocationOptions,
                  availableSlots: service.professional.availableSlots,
                  serviceImages: service.professional.serviceImages,
                  plan: service.professional.plan,
                },
              };

              return (
                <ServiceCard
                  key={service.serviceId}
                  service={serviceCardData}
                      isFavorite={favorites.has(service.serviceId)}
                  onToggleFavorite={handleToggleFavorite}
                  onBookClick={(professionalId, serviceId) => {
                        if (canBook) {
                      setLocation(`/booking/${professionalId}/${serviceId}`);
                        } else if (!isAuthenticated) {
                      handleBookClick(professionalId, serviceId);
                        } else if (isProfessional) {
                          setLocation('/dashboard');
                        }
                      }}
                  favoriteLoading={toggleFavoriteMutation.isPending}
                  variant="compact"
                  showAvailableSlots={true}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Chat Modal */}
      {selectedProfessional && (
        <ChatModal
          isOpen={isChatModalOpen}
          onClose={() => {
            setIsChatModalOpen(false);
            setSelectedProfessional(null);
          }}
          professionalName={selectedProfessional.professional.name}
          professionalImage={selectedProfessional.professional.avatar}
        />
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingBookAction(null);
        }}
        onSuccess={() => {
          // The useEffect will handle navigation after login
        }}
        returnUrl={window.location.href}
        action="book"
        professionalId={pendingBookAction?.professionalId}
        serviceId={pendingBookAction?.serviceId}
      />

    </div>
  );
}