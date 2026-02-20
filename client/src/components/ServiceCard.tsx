import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import { useLocation, Link } from "wouter";
import { useSelector } from "react-redux";
import {
  Star,
  MapPin,
  Clock,
  Users,
  Home,
  ChevronLeft,
  ChevronRight,
  Heart,
  Crown,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import HeartIcon from "@/components/HeartIcon";
import ChatButton from "@/components/ChatButton";
import Stories from "@/components/Stories";
import professionalApi from "@/api/professionalApi";
import { colors } from "@/lib/colors";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatTimeInTimezone, getBrowserTimezone } from "@/utils/timeUtils";
import { translateServiceName } from "@/utils/serviceTranslations";
import { getOptimizedImageUrlSync } from "@/utils/imageOptimizer";

// --- INTERFACE FOR SERVICE DATA ---
export interface ServiceCardData {
  serviceId: string;
  _id?: string; // For favorites page compatibility
  serviceName: string;
  price: number;
  duration: number;
  isActive?: boolean;
  // Promotion fields
  isOnPromotion?: boolean;
  promoDiscountType?: "percentage" | "fixed";
  promoDiscountValue?: number;
  promoDescription?: string;
  promoEndDate?: string;
  professional: {
    id: string;
    _id?: string; // For favorites page compatibility
    name: string;
    avatar: string;
    tagline?: string;
    specialties?: string[]; // Array of specialties from onboarding/pro-settings
    businessName?: string;
    rating?: number;
    averageRating?: number; // For favorites page
    reviewCount?: number;
    totalReviews?: number; // For favorites page
    bookedCount?: number;
    location?: {
      city: string;
      province: string;
    } | null;
    homeService: boolean; // Keep for backwards compatibility, but will be calculated from serviceLocationOptions
    serviceLocationOptions?: string[]; // Array of service location options: 'travel_to_client', 'client_comes_home', 'client_comes_salon'
    availableSlots?: Array<{
      startTime: string;
      endTime: string;
    }>;
    serviceImages: Array<{ url: string }>;
    plan?: "free" | "pro" | "promo"; // Professional subscription plan
  };
}

interface ServiceCardProps {
  service: ServiceCardData;
  isFavorite?: boolean;
  onToggleFavorite?: (serviceId: string) => void;
  onBookClick?: (professionalId: string, serviceId: string) => void;
  favoriteLoading?: boolean;
  variant?: "default" | "compact"; // 'compact' is the SearchResults style
  showAvailableSlots?: boolean;
  className?: string;
}

// --- IMAGE CAROUSEL COMPONENT (Ultra-fast loading) ---
function ImageCarousel({
  images,
  fallbackAvatar,
  altText,
  photoLabel,
}: {
  images: { url: string }[];
  fallbackAvatar: string;
  altText: string;
  photoLabel: string;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const imageUrls = useMemo(() => {
    if (!images || images.length === 0) return [fallbackAvatar];
    // Use optimized images if available
    return images.map(img =>
  getOptimizedImageUrlSync(img.url, { width: 480 })
);
  }, [images, fallbackAvatar]);

  // Intersection Observer - only load when card is visible (Dubizzle approach)
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      {
        rootMargin: "200px", // Start loading 200px before visible
        threshold: 0.01,
      },
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const nextImage = useCallback(
    (e?: React.MouseEvent) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      setCurrentIndex((prev) => (prev + 1) % imageUrls.length);
    },
    [imageUrls.length],
  );

  const prevImage = useCallback(
    (e?: React.MouseEvent) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      setCurrentIndex(
        (prev) => (prev - 1 + imageUrls.length) % imageUrls.length,
      );
    },
    [imageUrls.length],
  );

  const handleImageError = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      const img = e.currentTarget;
      const currentSrc = img.src;

      // If optimized image fails, try original
      if (currentSrc.includes("/optimized/")) {
        // Extract original path from optimized URL
        const originalPath = currentSrc.replace("/optimized/", "/");
        // Try to get original URL from images array
        const originalImage = images.find((img) => {
          const optimized = getOptimizedImageUrlSync(img.url);
          return optimized === currentSrc;
        });

        if (originalImage) {
          img.src = originalImage.url;
          return;
        }
      }

      // Fallback to avatar
      img.src = fallbackAvatar;
    },
    [fallbackAvatar, images],
  );

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50 && imageUrls.length > 1) nextImage();
    if (distance < -50 && imageUrls.length > 1) prevImage();
  }, [touchStart, touchEnd, imageUrls.length, nextImage, prevImage]);

  const dotsToShow = Math.min(5, imageUrls.length);

  // Only load images that should be visible
  const shouldLoadImage = (index: number) => {
    if (!isVisible) return false;
    const nextIndex = (currentIndex + 1) % imageUrls.length;
    const prevIndex = (currentIndex - 1 + imageUrls.length) % imageUrls.length;
    return index === currentIndex || index === nextIndex || index === prevIndex;
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden group rounded-t-lg touch-pan-y bg-gray-200"
      style={{ aspectRatio: "4/3" }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Sliding container */}
      <div
        className="flex h-full"
        style={{
          transform: `translateX(-${currentIndex * 100}%)`,
          transition: "transform 200ms ease-out",
        }}
      >
        {imageUrls.map((url, index) => {
          const isCurrent = index === currentIndex;
          const shouldLoad = shouldLoadImage(index);

          return (
            <div
              key={index}
              className="w-full h-full flex-shrink-0 relative bg-gray-200"
              style={{ minWidth: "100%" }}
            >
              {shouldLoad ? (
                <img
                  src={url}
                  alt={`${altText} - ${photoLabel} ${index + 1}`}
                  onError={handleImageError}
                  width={800}
                  height={600}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  fetchPriority="low"
                  decoding={isCurrent ? "sync" : "async"}
                  draggable={false}
                />
              ) : (
                <div className="w-full h-full bg-gray-200" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      {imageUrls.length > 1 && (
        <>
          <button
            onClick={prevImage}
            className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-white/90 backdrop-blur-sm text-gray-800 rounded-full opacity-0 sm:group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110 shadow-lg z-10 touch-none"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={nextImage}
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-white/90 backdrop-blur-sm text-gray-800 rounded-full opacity-0 sm:group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110 shadow-lg z-10 touch-none"
            aria-label="Next image"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2 z-10">
            {Array.from({ length: dotsToShow }).map((_, i) => {
              const isActive = currentIndex === i;
              return (
                <div
                  key={i}
                  className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full transition-all duration-300 ${
                    isActive ? "bg-white" : "bg-white/50 border border-gray-300"
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// --- HELPER FUNCTIONS ---
const getAvatarUrl = (avatar: string | undefined, name: string): string => {
  if (avatar && avatar.trim() !== "") {
    return avatar;
  }
  // Generate fallback avatar using ui-avatars.com
  const encodedName = encodeURIComponent(name || "Professional");
  return `https://ui-avatars.com/api/?name=${encodedName}&background=FF63E9&color=fff&size=150&bold=true`;
};

const isPromotionActive = (service: ServiceCardData) => {
  return (
    service.isOnPromotion &&
    service.promoDiscountType &&
    service.promoDiscountValue &&
    (!service.promoEndDate || new Date(service.promoEndDate) >= new Date())
  );
};

const calculateDiscountedPrice = (service: ServiceCardData) => {
  if (!isPromotionActive(service)) {
    return service.price;
  }

  const originalPrice = service.price;
  const discountType = service.promoDiscountType!;
  const discountValue = service.promoDiscountValue!;

  let discountedPrice;

  if (discountType === "percentage") {
    discountedPrice = originalPrice * (1 - discountValue / 100);
  } else if (discountType === "fixed") {
    discountedPrice = originalPrice - discountValue;
  } else {
    return originalPrice;
  }

  return Math.max(0, Math.round(discountedPrice * 100) / 100);
};

// --- MAIN SERVICE CARD COMPONENT ---
export default function ServiceCard({
  service,
  isFavorite = false,
  onToggleFavorite,
  onBookClick,
  favoriteLoading = false,
  variant = "compact", // Default to SearchResults style
  showAvailableSlots = true,
  className = "",
}: ServiceCardProps) {
  const { t, language } = useLanguage();
  const [, navigate] = useLocation();
  const { isAuthenticated, user } = useSelector((state: any) => state.auth);
  const isProfessional = user?.activeRole === "professional";
  const [showStories, setShowStories] = useState(false);
  const [hasStories, setHasStories] = useState(false);
  const [isCheckingStories, setIsCheckingStories] = useState(true);

  const professionalId =
    service.professional.id || service.professional._id || "";

  // Check if professional has stories
  useEffect(() => {
    const checkForStories = async () => {
      if (!professionalId) {
        setIsCheckingStories(false);
        return;
      }
      try {
        const response = await professionalApi.getStories(professionalId);
        setHasStories((response.data.data || []).length > 0);
      } catch (error) {
        setHasStories(false);
      } finally {
        setIsCheckingStories(false);
      }
    };
    checkForStories();
  }, [professionalId]);
  const serviceId = service.serviceId || service._id || "";
  const rating =
    service.professional.rating || service.professional.averageRating || 0;
  const reviewCount =
    service.professional.reviewCount || service.professional.totalReviews || 0;
  const translatedServiceName = translateServiceName(
    service.serviceName,
    language,
  );

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(serviceId);
    }
  };

  const handleBookClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (onBookClick) {
      onBookClick(professionalId, serviceId);
    } else {
      // Default behavior
      if (isAuthenticated && !isProfessional) {
        navigate(`/booking/${professionalId}/${serviceId}`);
      } else if (!isAuthenticated) {
        navigate("/login");
      } else if (isProfessional) {
        navigate("/dashboard");
      }
    }
  };

  const canBook = isAuthenticated && !isProfessional;

  // Format time slot - converts UTC time strings to user's browser timezone
  const formatTimeSlot = (slot: { startTime: string; endTime: string }) => {
    // The slot times are UTC time strings (e.g., "14:00" means 14:00 UTC)
    // We need to create a UTC date and convert it to the user's browser timezone

    // Use today's date as reference for timezone conversion (accounts for DST)
    const today = new Date();
    const year = today.getUTCFullYear();
    const month = today.getUTCMonth();
    const day = today.getUTCDate();

    // Parse UTC time strings (format: "HH:mm")
    const [startHours, startMinutes] = slot.startTime.split(":").map(Number);
    const [endHours, endMinutes] = slot.endTime.split(":").map(Number);

    // Create UTC dates
    const startUTC = new Date(
      Date.UTC(year, month, day, startHours, startMinutes, 0),
    );
    const endUTC = new Date(
      Date.UTC(year, month, day, endHours, endMinutes, 0),
    );

    // Convert to user's browser timezone for display
    const browserTimezone = getBrowserTimezone();
    const isFrench =
      typeof window !== "undefined" &&
      localStorage.getItem("tressmee_language") === "fr";
    const locale = isFrench ? "fr-CA" : "en-US";
    const use24Hour = isFrench;

    const startTime = new Intl.DateTimeFormat(locale, {
      timeZone: browserTimezone,
      hour: use24Hour ? "2-digit" : "numeric",
      minute: "2-digit",
      hour12: !use24Hour,
    }).format(startUTC);

    const endTime = new Intl.DateTimeFormat(locale, {
      timeZone: browserTimezone,
      hour: use24Hour ? "2-digit" : "numeric",
      minute: "2-digit",
      hour12: !use24Hour,
    }).format(endUTC);

    return `${startTime} - ${endTime}`;
  };

  if (variant === "compact") {
    return (
      <>
        <Card
          className={`group bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200 flex flex-col ${className}`}
        >
          <div className="relative">
            <ImageCarousel
              images={service.professional.serviceImages || []}
              fallbackAvatar={getAvatarUrl(
                service.professional.avatar,
                service.professional.name,
              )}
              altText={service.professional.name}
              photoLabel={t("serviceCard.photo")}
            />

            {isPromotionActive(service) && (
              <div
                className="absolute top-2 sm:top-4 left-2 sm:left-4 text-white font-bold text-sm sm:text-base px-3 sm:px-4 py-1.5 sm:py-2 z-10 whitespace-nowrap min-w-fit"
                style={{
                  backgroundColor: "#FF63E9",
                  clipPath:
                    "polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%, 10px 50%)",
                }}
              >
                {service.promoDiscountType === "percentage"
                  ? `${service.promoDiscountValue}%`
                  : `$${service.promoDiscountValue}`}
              </div>
            )}

            {onToggleFavorite && (
              <div className="absolute top-2 sm:top-4 right-2 sm:right-4 z-10">
                <button
                  onClick={handleToggleFavorite}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gray-200/80 backdrop-blur-sm flex items-center justify-center border border-gray-300 hover:bg-gray-300/80 transition-colors"
                >
                  <Heart
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                      isFavorite
                        ? "fill-red-500 text-red-500"
                        : "text-black fill-none"
                    }`}
                    strokeWidth={2}
                  />
                </button>
              </div>
            )}
          </div>

          <div className="p-3 sm:p-4 md:p-5 flex flex-col flex-1">
            <div className="flex items-start gap-2 sm:gap-3 mb-2 sm:mb-3">
              <button
                type="button"
                className="relative flex-shrink-0 cursor-pointer bg-transparent border-0 p-0 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 rounded-full z-10"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (professionalId) {
                    setShowStories(true);
                  }
                }}
                title={t("stories.viewStories") || "View Stories"}
                aria-label={t("stories.viewStories") || "View Stories"}
              >
                {/* WhatsApp-style Story Ring Indicator */}
                {hasStories && !isCheckingStories ? (
                  <div className="relative w-10 h-10 sm:w-12 sm:h-12">
                    {/* Colored ring border (WhatsApp style) */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-pink-500 via-purple-500 to-pink-500 p-[2.5px] sm:p-[3px]">
                      <div className="w-full h-full rounded-full bg-white"></div>
                    </div>
                    {/* Profile image inside the ring */}
                    <div className="absolute inset-[2.5px] sm:inset-[3px] rounded-full overflow-hidden">
                      <img
                        src={getAvatarUrl(
                          service.professional.avatar,
                          service.professional.name,
                        )}
                        alt={service.professional.name}
                        className="w-full h-full rounded-full object-cover hover:opacity-80 transition-opacity pointer-events-none"
                        loading="lazy"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          if (!target.src.includes("ui-avatars.com")) {
                            target.src = getAvatarUrl(
                              undefined,
                              service.professional.name,
                            );
                          }
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <img
                    src={getAvatarUrl(
                      service.professional.avatar,
                      service.professional.name,
                    )}
                    alt={service.professional.name}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover flex-shrink-0 hover:opacity-80 transition-opacity pointer-events-none"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (!target.src.includes("ui-avatars.com")) {
                        target.src = getAvatarUrl(
                          undefined,
                          service.professional.name,
                        );
                      }
                    }}
                  />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex flex-row items-start justify-between gap-2 mb-1">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/beauty-pro/${professionalId}`}
                        className="font-bold text-sm sm:text-base text-gray-900 hover:text-pink-600 transition-colors block truncate"
                      >
                        {service.professional.name}
                      </Link>
                      {(service.professional.plan === "pro" ||
                        service.professional.plan === "promo") && (
                        <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />
                      )}
                    </div>
                    {(() => {
                      // Show first specialty if available, otherwise fallback to first tagline
                      const displayText =
                        service.professional.specialties &&
                        service.professional.specialties.length > 0
                          ? service.professional.specialties[0]
                          : service.professional.tagline &&
                              Array.isArray(service.professional.tagline) &&
                              service.professional.tagline.length > 0
                            ? service.professional.tagline[0]
                            : typeof service.professional.tagline ===
                                  "string" &&
                                service.professional.tagline !==
                                  "Beauty Professional"
                              ? service.professional.tagline
                              : null;

                      return displayText ? (
                        <Link
                          href={`/beauty-pro/${professionalId}`}
                          className="text-xs sm:text-sm text-gray-600 font-bold mt-0.5 line-clamp-1 block hover:text-pink-600 transition-colors cursor-pointer"
                        >
                          {displayText}
                        </Link>
                      ) : null;
                    })()}
                  </div>
                  <div className="flex-shrink-0 flex flex-col items-end">
                    {isPromotionActive(service) ? (
                      <div className="text-right">
                        <div className="text-gray-500 text-xs sm:text-sm line-through">
                          ${service.price} CAD
                        </div>
                        <div
                          className="text-green-600 font-bold text-sm sm:text-base"
                          style={{ color: "#10b981" }}
                        >
                          ${calculateDiscountedPrice(service).toFixed(2)} CAD
                        </div>
                      </div>
                    ) : (
                      <span
                        className="font-bold text-sm sm:text-base"
                        style={{ color: colors.pink }}
                      >
                        ${service.price} CAD
                      </span>
                    )}
                    <div className="flex items-center gap-1 mt-0.5 sm:mt-1 justify-end">
                      <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                      <span className="text-xs text-gray-600 font-bold whitespace-nowrap">
                        {rating.toFixed(1)} ({reviewCount}{" "}
                        {reviewCount === 1
                          ? t("serviceCard.review")
                          : t("serviceCard.reviews")}
                        )
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="font-bold text-xs sm:text-sm text-gray-800 mb-2 line-clamp-2">
              {translatedServiceName}
            </h3>

            <div className="space-y-1 sm:space-y-1.5 mb-3 sm:mb-4">
              <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-600 font-bold">
                <Home
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0"
                  style={{ color: colors.pink }}
                />
                <span className="truncate">
                  {t("serviceCard.homeServiceLabel")}
                </span>
                <span
                  style={{ color: colors.pink }}
                  className="whitespace-nowrap"
                >
                  {(service.professional.serviceLocationOptions?.includes(
                    "travel_to_client",
                  ) ?? service.professional.homeService)
                    ? t("serviceCard.yes")
                    : t("serviceCard.no")}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 font-bold">
                {service.professional.location && (
                  <div className="flex items-center gap-1 min-w-0">
                    <MapPin
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0"
                      style={{ color: colors.pink }}
                    />
                    <span className="truncate">
                      {service.professional.location.city},{" "}
                      {service.professional.location.province}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Users
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0"
                    style={{ color: colors.pink }}
                  />
                  <span className="whitespace-nowrap">
                    {service.professional.bookedCount || 0}{" "}
                    {t("serviceCard.bookings")}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-600 font-bold">
                <Clock
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0"
                  style={{ color: colors.pink }}
                />
                <span>
                  {t("serviceCard.duration")} : {service.duration}{" "}
                  {t("serviceCard.min")}
                </span>
              </div>
            </div>

            {showAvailableSlots &&
              service.professional.availableSlots &&
              service.professional.availableSlots.length > 0 && (
                <div className="mb-3 sm:mb-4">
                  <p className="text-xs sm:text-sm font-bold text-gray-700 mb-1.5 sm:mb-2">
                    {t("serviceCard.availableTimes")}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                    {service.professional.availableSlots
                      .slice(0, 4)
                      .map((slot, idx) => (
                        <button
                          key={idx}
                          className="py-1 sm:py-0.5 rounded-full text-xs sm:text-sm font-bold transition-colors"
                          style={{
                            backgroundColor: "rgba(255, 99, 233, 0.2)",
                            color: "#FF63E9",
                            border: "1px solid #FF63E9",
                            paddingLeft: "0.5rem",
                            paddingRight: "0.5rem",
                          }}
                        >
                          {formatTimeSlot(slot)}
                        </button>
                      ))}
                  </div>
                </div>
              )}

            <div className="flex flex-col sm:flex-row gap-2 mt-auto">
              <ChatButton
                recipientId={professionalId}
                recipientName={service.professional.name}
                variant="outline"
                size="sm"
                className="flex-1 bg-[rgba(255,99,233,0.2)] border-0 !text-[#FF63E9] hover:bg-[rgba(255,99,233,0.3)] [&_span]:!text-[#FF63E9] [&_svg]:!text-[#FF63E9] [&_button]:justify-center text-xs sm:text-sm py-2 sm:py-2.5"
              />
              <Button
                onClick={handleBookClick}
                disabled={isAuthenticated && isProfessional}
                className={`flex-1 rounded-lg font-bold text-xs sm:text-sm py-2 sm:py-2.5 flex items-center justify-center gap-1.5 sm:gap-2 transition-colors ${
                  !isAuthenticated || canBook
                    ? "bg-white shadow-sm hover:bg-[rgba(255,99,233,0.2)]"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed border border-gray-300"
                }`}
                style={
                  !isAuthenticated || canBook
                    ? {
                        color: "#FF63E9",
                        border: "1px solid #FF63E9",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                      }
                    : {}
                }
              >
                <img
                  src="/ServiceCardsIcon/calendar 1.webp"
                  alt={t("serviceCard.calendar")}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain"
                />
                <span>{t("serviceCard.bookNow")}</span>
              </Button>
            </div>
          </div>
        </Card>
        {showStories &&
          typeof document !== "undefined" &&
          createPortal(
            <Stories
              isOpen={showStories}
              onClose={() => setShowStories(false)}
              userId={professionalId}
              isOwnProfile={false}
            />,
            document.body,
          )}
      </>
    );
  }

  // Default variant (used in Favorites and Promotions pages)
  return (
    <>
      <Card
        className={`group bg-white/95 backdrop-blur-md rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] hover:-translate-y-1 border border-gray-200/30 overflow-hidden flex flex-col ${className}`}
      >
        <div className="relative">
          <ImageCarousel
            images={service.professional.serviceImages || []}
            fallbackAvatar={getAvatarUrl(
              service.professional.avatar,
              service.professional.name,
            )}
            altText={service.professional.name}
            photoLabel={t("serviceCard.photo")}
          />

          {onToggleFavorite && (
            <div className="absolute top-2 sm:top-4 right-2 sm:right-4">
              <HeartIcon
                isFavorite={isFavorite}
                onClick={() => {
                  if (onToggleFavorite) {
                    onToggleFavorite(serviceId);
                  }
                }}
                disabled={favoriteLoading}
                className="bg-white/95 backdrop-blur-md shadow-xl border border-gray-200/30 w-8 h-8 sm:w-10 sm:h-10"
              />
            </div>
          )}

          {service.professional.homeService && (
            <div className="absolute top-2 sm:top-4 left-2 sm:left-4 bg-emerald-500/90 backdrop-blur-sm text-white rounded-full px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-bold shadow-lg border border-emerald-400/30">
              <Home className="w-2.5 h-2.5 sm:w-3 sm:h-3 inline mr-0.5 sm:mr-1" />
              <span className="hidden sm:inline">
                {t("serviceCard.homeService")}
              </span>
              <span className="sm:hidden">{t("serviceCard.home")}</span>
            </div>
          )}

          {isPromotionActive(service) && (
            <div
              className={`absolute ${onToggleFavorite ? "top-2 sm:top-4 right-12 sm:right-16" : "top-2 sm:top-4 right-2 sm:right-4"} bg-green-500/90 backdrop-blur-sm text-white rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base font-bold shadow-lg border border-green-400/30 whitespace-nowrap min-w-fit`}
            >
              {service.promoDiscountType === "percentage"
                ? `${service.promoDiscountValue}% OFF`
                : `$${service.promoDiscountValue} OFF`}
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 md:p-6 lg:p-7 flex flex-col flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3 sm:mb-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                type="button"
                className="relative flex-shrink-0 cursor-pointer bg-transparent border-0 p-0 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 rounded-full z-10"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (professionalId) {
                    setShowStories(true);
                  }
                }}
                title={t("stories.viewStories") || "View Stories"}
                aria-label={t("stories.viewStories") || "View Stories"}
              >
                {/* WhatsApp-style Story Ring Indicator */}
                {hasStories && !isCheckingStories ? (
                  <div className="relative w-10 h-10 sm:w-12 sm:h-12">
                    {/* Colored ring border (WhatsApp style) */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-pink-500 via-purple-500 to-pink-500 p-[2.5px] sm:p-[3px]">
                      <div className="w-full h-full rounded-full bg-white"></div>
                    </div>
                    {/* Profile image inside the ring */}
                    <div className="absolute inset-[2.5px] sm:inset-[3px] rounded-full overflow-hidden">
                      <img
                        src={getAvatarUrl(
                          service.professional.avatar,
                          service.professional.name,
                        )}
                        alt={service.professional.name}
                        className="w-full h-full rounded-full object-cover hover:opacity-80 transition-opacity pointer-events-none"
                        loading="lazy"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          if (!target.src.includes("ui-avatars.com")) {
                            target.src = getAvatarUrl(
                              undefined,
                              service.professional.name,
                            );
                          }
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <img
                    src={getAvatarUrl(
                      service.professional.avatar,
                      service.professional.name,
                    )}
                    alt={service.professional.name}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-gray-200/50 shadow-lg flex-shrink-0 hover:opacity-80 transition-opacity pointer-events-none"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (!target.src.includes("ui-avatars.com")) {
                        target.src = getAvatarUrl(
                          undefined,
                          service.professional.name,
                        );
                      }
                    }}
                  />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/beauty-pro/${professionalId}`}
                    className="font-semibold text-base sm:text-lg text-gray-900 hover:text-pink-600 transition-colors duration-300 truncate"
                  >
                    {service.professional.name}
                  </Link>
                  {(service.professional.plan === "pro" ||
                    service.professional.plan === "promo") && (
                    <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 fill-yellow-500 flex-shrink-0" />
                  )}
                </div>
                {(() => {
                  // Show first specialty if available, otherwise fallback to first tagline
                  const displayText =
                    service.professional.specialties &&
                    service.professional.specialties.length > 0
                      ? service.professional.specialties[0]
                      : service.professional.tagline &&
                          Array.isArray(service.professional.tagline) &&
                          service.professional.tagline.length > 0
                        ? service.professional.tagline[0]
                        : typeof service.professional.tagline === "string"
                          ? service.professional.tagline
                          : null;

                  return displayText ? (
                    <Link
                      href={`/beauty-pro/${professionalId}`}
                      className="text-xs sm:text-sm text-gray-500 line-clamp-1 block hover:text-pink-600 transition-colors cursor-pointer"
                    >
                      {displayText}
                    </Link>
                  ) : null;
                })()}
              </div>
            </div>
            <div className="bg-white/95 backdrop-blur-md rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 shadow-xl border border-gray-200/30 flex-shrink-0">
              {isPromotionActive(service) ? (
                <div className="text-right">
                  <div className="text-gray-500 text-xs sm:text-sm line-through">
                    ${service.price} CAD
                  </div>
                  <div className="text-green-600 font-bold text-base sm:text-lg tracking-tight">
                    ${calculateDiscountedPrice(service).toFixed(2)} CAD
                  </div>
                </div>
              ) : (
                <span
                  className="font-bold text-base sm:text-lg tracking-tight"
                  style={{ color: colors.pink }}
                >
                  ${service.price} CAD
                </span>
              )}
            </div>
          </div>

          <h3 className="font-bold text-base sm:text-lg text-gray-800 mb-2 line-clamp-2">
            {translatedServiceName}
          </h3>
          {isPromotionActive(service) && service.promoDescription && (
            <p className="text-xs sm:text-sm text-green-600 font-medium mb-3 line-clamp-2">
              {service.promoDescription}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4">
            {service.professional.location && (
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 min-w-0">
                <MapPin
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0"
                  style={{ color: colors.pink }}
                />
                <span className="font-medium truncate">
                  {service.professional.location.city},{" "}
                  {service.professional.location.province}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0 text-yellow-400 fill-yellow-400" />
              <span className="font-medium">
                {rating.toFixed(1)} ({reviewCount}{" "}
                {reviewCount === 1
                  ? t("serviceCard.review")
                  : t("serviceCard.reviews")}
                )
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
              <Users
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0"
                style={{ color: colors.pink }}
              />
              <span className="font-medium">
                {service.professional.bookedCount || 0}{" "}
                {t("serviceCard.bookings")}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
              <Clock
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0"
                style={{ color: colors.pink }}
              />
              <span className="font-medium">
                {service.duration} {t("serviceCard.minutes")}
              </span>
            </div>
          </div>

          {showAvailableSlots &&
            service.professional.availableSlots &&
            service.professional.availableSlots.length > 0 && (
              <div className="mb-4 sm:mb-5 md:mb-6">
                <p className="text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
                  {t("serviceCard.availableToday")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {service.professional.availableSlots
                    .slice(0, 3)
                    .map((slot, idx) => (
                      <Badge
                        key={idx}
                        className="bg-pink-100 text-pink-700 border-pink-200 hover:bg-pink-200 transition-colors duration-200 text-xs sm:text-sm font-medium px-2 sm:!px-0 py-1 sm:py-0.5"
                      >
                        {formatTimeSlot(slot)}
                      </Badge>
                    ))}
                  {service.professional.availableSlots.length > 3 && (
                    <Badge
                      variant="outline"
                      className="text-xs sm:text-sm text-gray-500 px-2 sm:!px-0 py-1 sm:py-0.5"
                    >
                      +{service.professional.availableSlots.length - 3}{" "}
                      {t("serviceCard.more")}
                    </Badge>
                  )}
                </div>
              </div>
            )}

          <div className="flex flex-col sm:flex-row gap-2 mt-auto">
            <ChatButton
              recipientId={professionalId}
              recipientName={service.professional.name}
              variant="outline"
              size="sm"
              className="flex-1 bg-[rgba(255,99,233,0.2)] border-0 !text-[#FF63E9] hover:bg-[rgba(255,99,233,0.3)] [&_span]:!text-[#FF63E9] [&_svg]:!text-[#FF63E9] [&_button]:justify-center transition-all duration-300 rounded-lg sm:rounded-xl text-xs sm:text-sm py-2 sm:py-2.5"
            />
            <Button
              size="sm"
              className={`flex-1 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 rounded-lg sm:rounded-xl text-xs sm:text-sm py-2 sm:py-2.5 ${
                !isAuthenticated || canBook
                  ? "bg-brand-button hover:bg-brand-button/90 text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
              disabled={isAuthenticated && isProfessional}
              onClick={handleBookClick}
            >
              <img
                src="/ServiceCardsIcon/calendar 1.webp"
                alt={t("serviceCard.calendar")}
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 object-contain"
              />
              {t("serviceCard.bookNow")}
            </Button>
          </div>
        </div>
      </Card>
      {showStories &&
        typeof document !== "undefined" &&
        createPortal(
          <Stories
            isOpen={showStories}
            onClose={() => setShowStories(false)}
            userId={professionalId}
            isOwnProfile={false}
          />,
          document.body,
        )}
    </>
  );
}
