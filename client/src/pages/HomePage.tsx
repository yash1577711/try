import React, { useState, useEffect, useRef, Suspense } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Search,
  MapPin,
  Calendar,
  Users,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Scissors,
  Home as HomeIcon,
  CreditCard,
  Star,
  Clock,
  Shield,
  Headphones,
  Award,
  Sparkles,
  Umbrella,
  ArrowRight,
  Crown,
} from "lucide-react";
// Swiper imports moved to RecommendedProfessionals component for code splitting
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { ServiceAutocomplete } from "@/components/ServiceAutocomplete"; // <-- Import the component
import { DatePicker } from "../components/DatePicker"; // <-- IMPORT THE NEW COMPONENT
import { PriceRangePicker } from "../components/PriceRangePicker"; // <-- IMPORT THE NEW COMPONENT
import { useLocationContext } from "@/contexts/LocationContext"; // <-- IMPORT THE HOOK
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery } from "@tanstack/react-query";
import { colors } from "@/lib/colors";
// @ts-ignore
import searchApi from "../api/searchApi";

// Import R2 image URLs and Cloudflare Image Resizing utilities
import { categoryImages } from "@/constants/categoryImages";
import {
  getCloudflareImageUrl,
  getBestCloudflareImageUrl,
} from "@/utils/imageOptimizer";
import ResponsiveImage from "@/components/ResponsiveImage";

// Lazy load below-the-fold components
const Footer = React.lazy(() => import("@/components/Footer"));
const RecommendedProfessionals = React.lazy(
  () => import("./sections/RecommendedProfessionals"),
);
const WhyBookSection = React.lazy(() => import("./sections/WhyBookSection"));

// Professional profile interface
interface ProfessionalProfile {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  image: string;
  price: string;
  originalPrice?: number;
  discountedPrice?: number;
  isOnPromotion?: boolean;
  promoDiscountType?: "percentage" | "fixed";
  promoDiscountValue?: number;
  promoEndDate?: string;
  badge: string | null;
  plan?: "free" | "pro" | "promo";
}

export default function HomePage() {
  const { t, language } = useLanguage();

  // Update document title and meta description based on language
  useEffect(() => {
    // Update document title
    const seoTitle =
      language === "fr"
        ? "TressMee | Réservez coiffure, tresses, manucure et extension de cils au Canada"
        : "TressMee | Book Beauty Salon Services Across Canada";
    document.title = seoTitle;

    // Update meta description
    const metaDescription =
      language === "fr"
        ? t("home.seoMetaDescription")
        : "Book trusted beauty services across Canada with TressMee. Find salons, stylists, braids, makeup artists, and beauty pros near you.";
    let metaDescTag = document.querySelector('meta[name="description"]');
    if (!metaDescTag) {
      metaDescTag = document.createElement("meta");
      metaDescTag.setAttribute("name", "description");
      document.head.appendChild(metaDescTag);
    }
    metaDescTag.setAttribute("content", metaDescription);

    // Update Open Graph tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector(
      'meta[property="og:description"]',
    );
    if (ogTitle) ogTitle.setAttribute("content", seoTitle);
    if (ogDescription) ogDescription.setAttribute("content", metaDescription);

    // Update Twitter tags
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector(
      'meta[name="twitter:description"]',
    );
    if (twitterTitle) twitterTitle.setAttribute("content", seoTitle);
    if (twitterDescription)
      twitterDescription.setAttribute("content", metaDescription);
  }, [language, t]);

  // Helper function to get optimized image URL with Cloudflare Image Resizing
  const getOptimizedImage = (imageUrl: string, width?: number) => {
    // If it's already an R2 URL, use Cloudflare Image Resizing
    if (imageUrl.includes("r2.dev") || imageUrl.includes("pub-")) {
      return getCloudflareImageUrl(imageUrl, {
        width,
        quality: 85,
        format: "auto",
      });
    }
    // If it's a local path starting with /Categories, convert to R2 URL
    if (imageUrl.startsWith("/Categories/")) {
      const r2Url = `https://pub-578746ac665d4b0fa9687c905abf2de1.r2.dev/categories${imageUrl}`;
      return getCloudflareImageUrl(r2Url, {
        width,
        quality: 85,
        format: "auto",
      });
    }
    // Fallback to original URL
    return imageUrl;
  };

  // Get translated categories
  const getCategories = () => [
    {
      id: "protective-hairstyles",
      name: t("home.category.protectiveHairstyles"),
      emoji: "☂️",
      image: categoryImages.protectiveHairstyles,
      subcategories: [
        {
          id: "braids",
          name: t("home.subcategory.braids"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.braids,
        },
        {
          id: "cornrows",
          name: t("home.subcategory.cornrows"),
          price: `${t("home.from")} 35 CAD`,
          image: categoryImages.cornrows,
        },
        {
          id: "weaves",
          name: t("home.subcategory.weave"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.weave,
        },
        {
          id: "crochet-braids",
          name: t("home.subcategory.crochetBraids"),
          price: `${t("home.from")} 45 CAD`,
          image: categoryImages.crochetBraids,
        },
        {
          id: "twist-regular",
          name: t("home.subcategory.twistRegular"),
          price: `${t("home.from")} 45 CAD`,
          image: categoryImages.twists,
        },
        {
          id: "faux-locs",
          name: t("home.subcategory.fauxLocs"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.fauxLocs,
        },
      ],
    },
    {
      id: "special-occasions",
      name: t("home.category.specialOccasions"),
      emoji: "👰🏻‍♀️",
      image: categoryImages.specialOccasions,
      subcategories: [
        {
          id: "prom-hairstyles",
          name: t("home.subcategory.promHairstyles"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.promHairstyles,
        },
        {
          id: "wedding-hairstyles",
          name: t("home.subcategory.weddingHairstyles"),
          price: `${t("home.from")} 80 CAD`,
          image: categoryImages.weddingHairstyles,
        },
        {
          id: "eccentric-hairstyles",
          name: t("home.subcategory.eccentricHairstyles"),
          price: `${t("home.from")} 80 CAD`,
          image: categoryImages.eccentricHairstyles,
        },
      ],
    },
    {
      id: "be-sexy",
      name: t("home.category.beSexy"),
      emoji: "🔥",
      image: categoryImages.beSexy,
      subcategories: [
        {
          id: "knotless-braids",
          name: t("home.subcategory.knotlessBraids"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.knotlessBraids,
        },
        {
          id: "fulani-braids",
          name: t("home.subcategory.fulaniBraids"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.fulaniBraids,
        },
        {
          id: "goddess-faux-locs",
          name: t("home.subcategory.goddessFauxLocs"),
          price: `${t("home.from")} 60 CAD`,
          image: categoryImages.goddessFauxLocs,
        },
        {
          id: "goddess-braids",
          name: t("home.subcategory.goddessBraids"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.goddessBraids,
        },
        {
          id: "swirl-braids",
          name: t("home.subcategory.swirlBraids"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.swirlBraids,
        },
        {
          id: "lemonade-braids",
          name: t("home.subcategory.lemonadeBraids"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.lemonadeBraids,
        },
        {
          id: "ponytails",
          name: t("home.subcategory.ponytails"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.ponytails,
        },
        {
          id: "senegalese-twists",
          name: t("home.subcategory.senegaleseTwists"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.senegaleseTwists,
        },
      ],
    },
    {
      id: "lash-up",
      name: t("home.category.lashUp"),
      emoji: "༗",
      image: categoryImages.lashUp,
      subcategories: [
        {
          id: "classic",
          name: t("home.subcategory.classic"),
          price: `${t("home.startingAt")} 50 CAD`,
          image: categoryImages.classicLashes,
        },
        {
          id: "volume",
          name: t("home.subcategory.volume"),
          price: `${t("home.startingAt")} 55 CAD`,
          image: categoryImages.volumeLashes,
        },
        {
          id: "lash-lift",
          name: t("home.subcategory.lashLift"),
          price: `${t("home.startingAt")} 35 CAD`,
          image: categoryImages.lashLift,
        },
        {
          id: "hybrid",
          name: t("home.subcategory.hybrid"),
          price: `${t("home.startingAt")} 60 CAD`,
          image: categoryImages.hybridLashes,
        },
        {
          id: "mega-volume",
          name: t("home.subcategory.megaVolume"),
          price: `${t("home.startingAt")} 65 CAD`,
          image: categoryImages.megaVolumeLashes,
        },
        {
          id: "refill-touch-up",
          name: t("home.subcategory.refillTouchUp"),
          price: `${t("home.startingAt")} 30 CAD`,
          image: categoryImages.refillTouchUp,
        },
      ],
    },
    {
      id: "makeup",
      name: t("home.category.makeupVibes"),
      emoji: "💄",
      image: categoryImages.makeupVibes,
      subcategories: [
        {
          id: "event-makeup",
          name: t("home.subcategory.eventMakeup"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.makeupEvent,
        },
        {
          id: "traditional-makeup",
          name: t("home.subcategory.traditionalMakeup"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.makeupTraditional,
        },
      ],
    },
    {
      id: "nails",
      name: t("home.category.nailVibes"),
      emoji: "💅",
      image: categoryImages.nails,
      subcategories: [
        {
          id: "manicure",
          name: t("home.subcategory.manicure"),
          price: `${t("home.startingAt")} 35 CAD`,
          image: categoryImages.nailManicure,
        },
        {
          id: "pedicure",
          name: t("home.subcategory.pedicure"),
          price: `${t("home.startingAt")} 40 CAD`,
          image: categoryImages.nailPedicure,
        },
      ],
    },
    {
      id: "in-rush",
      name: t("home.category.inARush"),
      emoji: "⏰",
      image: categoryImages.inRush,
      subcategories: [
        {
          id: "wig-install",
          name: t("home.subcategory.wigInstall"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.wigInstall,
        },
        {
          id: "bantu-knots",
          name: t("home.subcategory.bantuKnots"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.bantuKnots,
        },
        {
          id: "hair-extensions",
          name: t("home.subcategory.hairExtensions"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.hairExtensions,
        },
        {
          id: "womens-haircuts",
          name: t("home.subcategory.womensHaircuts"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.womensHaircuts,
        },
      ],
    },
    {
      id: "hair-care",
      name: t("home.category.hairCareColor"),
      emoji: "💆🏻‍♀️",
      image: categoryImages.hairCareColor,
      subcategories: [
        {
          id: "hair-relaxing",
          name: t("home.subcategory.hairRelaxing"),
          price: `${t("home.startingAt")} 30 CAD`,
          image: categoryImages.hairRelaxing,
        },
        {
          id: "hair-treatment",
          name: t("home.subcategory.hairTreatment"),
          price: `${t("home.startingAt")} 30 CAD`,
          image: categoryImages.hairTreatment,
        },
        {
          id: "hair-color",
          name: t("home.subcategory.hairColor"),
          price: `${t("home.startingAt")} 30 CAD`,
          image: categoryImages.hairColor,
        },
        {
          id: "balayage",
          name: t("home.subcategory.balayage"),
          price: `${t("home.startingAt")} 30 CAD`,
          image: categoryImages.balayage,
        },
      ],
    },
    {
      id: "kids",
      name: t("home.category.forYourLittleOnes"),
      emoji: "👧",
      image: categoryImages.littleOnes,
      subcategories: [
        {
          id: "kids-twists",
          name: t("home.subcategory.kidsTwists"),
          price: `${t("home.startingAt")} 35 CAD`,
          image: categoryImages.kidsTwists,
        },
        {
          id: "kids-braids",
          name: t("home.subcategory.kidsBraids"),
          price: `${t("home.startingAt")} 35 CAD`,
          image: categoryImages.kidsBraids,
        },
        {
          id: "kids-cornrows",
          name: t("home.subcategory.kidsCornrows"),
          price: `${t("home.startingAt")} 35 CAD`,
          image: categoryImages.kidsCornrows,
        },
      ],
    },
    {
      id: "sleek",
      name: t("home.category.sleekOrBlowout"),
      emoji: "😊",
      image: categoryImages.sleekBlowout,
      subcategories: [
        {
          id: "blowout",
          name: t("home.subcategory.blowout"),
          price: `${t("home.from")} 40 CAD`,
          image: categoryImages.blowout,
        },
        {
          id: "hair-straightening",
          name: t("home.subcategory.hairStraightening"),
          price: `${t("home.from")} 50 CAD`,
          image: categoryImages.hairStraightening,
        },
      ],
    },
    {
      id: "loc-specialist",
      name: t("home.category.locsUniverse"),
      emoji: "",
      image: categoryImages.locsUniverse,
      subcategories: [
        {
          id: "starter-locs",
          name: t("home.subcategory.starterLocs"),
          price: `${t("home.startingAt")} 60 CAD`,
          image: categoryImages.starterLocs,
        },
        {
          id: "locs-extensions",
          name: t("home.subcategory.locsExtensions"),
          price: `${t("home.startingAt")} 100 CAD`,
          image: categoryImages.locsExtensions,
        },
        {
          id: "locs-root-retouch",
          name: t("home.subcategory.locsRootRetouch"),
          price: `${t("home.startingAt")} 60 CAD`,
          image: categoryImages.locsRootRetouch,
        },
      ],
    },
    {
      id: "custom-wigs",
      name: t("home.category.customWigsCare"),
      emoji: "💇‍♀️",
      image: categoryImages.customWigs,
      subcategories: [
        {
          id: "wig-maintenance",
          name: t("home.subcategory.wigMaintenance"),
          price: `${t("home.startingAt")} 35 CAD`,
          image: categoryImages.wigMaintenance,
        },
        {
          id: "wig-making",
          name: t("home.subcategory.wigMaking"),
          price: `${t("home.startingAt")} 120 CAD`,
          image: categoryImages.wigMaking,
        },
      ],
    },
    {
      id: "waxing",
      name: t("home.category.waxVibes"),
      emoji: "🕯️",
      image: categoryImages.waxing,
      subcategories: [
        {
          id: "arm-leg-waxing",
          name: t("home.subcategory.armLegWaxing"),
          price: `${t("home.startingAt")} 40 CAD`,
          image: categoryImages.armLegWaxing,
        },
        {
          id: "bikini-brazilian-waxing",
          name: t("home.subcategory.bikiniBrazilianWaxing"),
          price: `${t("home.startingAt")} 50 CAD`,
          image: categoryImages.bikiniBrazilianWaxing,
        },
        {
          id: "full-body-waxing",
          name: t("home.subcategory.fullBodyWaxing"),
          price: `${t("home.startingAt")} 120 CAD`,
          image: categoryImages.fullBodyWaxing,
        },
        {
          id: "facial-waxing",
          name: t("home.subcategory.facialWaxing"),
          price: `${t("home.startingAt")} 30 CAD`,
          image: categoryImages.facialWaxing,
        },
        {
          id: "underarms-waxing",
          name: t("home.subcategory.underarmsWaxing"),
          price: `${t("home.startingAt")} 25 CAD`,
          image: categoryImages.underarmsWaxing,
        },
      ],
    },
    {
      id: "skincare",
      name: t("home.category.skincare"),
      emoji: "✨",
      image: categoryImages.skincare,
      subcategories: [
        {
          id: "facial-rejuvenation",
          name: t("home.subcategory.facialRejuvenation"),
          price: `${t("home.startingAt")} 60 CAD`,
          image: categoryImages.facialRejuvenation,
        },
        {
          id: "microdermabrasion",
          name: t("home.subcategory.microdermabrasion"),
          price: `${t("home.startingAt")} 80 CAD`,
          image: categoryImages.microdermabrasion,
        },
        {
          id: "microneedling",
          name: t("home.subcategory.microneedling"),
          price: `${t("home.startingAt")} 100 CAD`,
          image: categoryImages.microneedling,
        },
        {
          id: "customized-facial-care",
          name: t("home.subcategory.customizedFacialCare"),
          price: `${t("home.startingAt")} 70 CAD`,
          image: categoryImages.customizedFacialCare,
        },
      ],
    },
    {
      id: "brows",
      name: t("home.category.boldBrows"),
      emoji: "👁️",
      image: categoryImages.brows,
      subcategories: [
        {
          id: "eyebrow-shaping",
          name: "Eyebrow Shaping",
          price: `${t("home.startingAt")} 35 CAD`,
          image: categoryImages.eyebrowShaping,
        },
        {
          id: "eyebrow-tinting",
          name: "Eyebrow Tinting",
          price: `${t("home.startingAt")} 40 CAD`,
          image: categoryImages.eyebrowTinting,
        },
        {
          id: "brow-lamination",
          name: "Brow Lamination",
          price: `${t("home.startingAt")} 55 CAD`,
          image: categoryImages.browLamination,
        },
        {
          id: "microblading",
          name: "Microblading",
          price: `${t("home.startingAt")} 200 CAD`,
          image: categoryImages.microblading,
        },
      ],
    },
  ];

  const categories = getCategories();

  const [searchDate, setSearchDate] = useState("");
  const [searchService, setSearchService] = useState("");
  const [searchWhere, setSearchWhere] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [modalCategory, setModalCategory] = useState<any>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [currentCalendarMonth, setCurrentCalendarMonth] = useState(new Date());
  const [visibleProfiles, setVisibleProfiles] = useState<number[]>([]);
  const [floatingPositions, setFloatingPositions] = useState<{
    [key: number]: { top: string; left: string };
  }>({});
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);
  const [selectedPriceRange, setSelectedPriceRange] = useState("");
  const [searchCoords, setSearchCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [professionalProfiles, setProfessionalProfiles] = useState<
    ProfessionalProfile[]
  >([]);
  const [loadCategories, setLoadCategories] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoadCategories(true), 2500);
    return () => clearTimeout(t);
  }, []);

  // Fetch all pro/premium professionals from API - OPTIMIZED: Parallel requests instead of sequential
  const { data: professionalsData, isLoading: isLoadingProfessionals } =
    useQuery({
      queryKey: ["topProfessionals"],
      queryFn: async () => {
        // Fetch all pages in parallel for better performance
        const limit = 50; // Fetch more per page
        const maxPages = 5; // Fetch up to 5 pages (250 services)

        // Create array of promises for parallel execution
        const pagePromises = Array.from({ length: maxPages }, (_, i) => {
          const page = i + 1;
          const params = new URLSearchParams();
          params.set("page", page.toString());
          params.set("limit", limit.toString());

          return searchApi.search(params).catch((error) => {
            console.error(`Error fetching page ${page}:`, error);
            return {
              data: { data: { results: [], pagination: { hasNext: false } } },
            };
          });
        });

        // Execute all requests in parallel
        const responses = await Promise.all(pagePromises);

        // Combine results from all pages
        const allResults: any[] = [];
        for (const response of responses) {
          const results = response?.data?.data?.results || [];
          if (results.length > 0) {
            allResults.push(...results);
          }
        }

        return { data: { data: { results: allResults } } };
      },
    });

  // Transform API response to match component format
  useEffect(() => {
    if (professionalsData?.data?.data?.results) {
      const services = professionalsData.data.data.results;
      // Get unique professionals from services - only pro and promo plans
      // Track the best (lowest) price for each professional
      const professionalServices = new Map<string, any[]>();

      // Group services by professional
      services.forEach((service: any) => {
        if (service.professional) {
          const profId =
            service.professional.id || service.professional.professionalId;
          if (!professionalServices.has(profId)) {
            professionalServices.set(profId, []);
          }
          professionalServices.get(profId)!.push(service);
        }
      });

      const uniqueProfessionals = new Map<string, ProfessionalProfile>();

      professionalServices.forEach((profServices, profId) => {
        if (profServices.length === 0) return;

        const firstService = profServices[0];
        const prof = firstService.professional;
        const plan = prof.plan?.toLowerCase() as
          | "free"
          | "pro"
          | "promo"
          | undefined;

        // Only include pro or promo professionals
        if (plan === "pro" || plan === "promo") {
          const specialty =
            prof.specialties?.[0] || prof.tagline || "Beauty Professional";
          const rating = prof.rating || prof.averageRating || 0;

          // Find the service with the lowest price (considering promotions)
          let bestService = firstService;
          let lowestPrice = Infinity;

          profServices.forEach((service: any) => {
            const originalPrice = service.price || 0;

            // Check if promotion is active
            const isOnPromotion =
              service.isOnPromotion &&
              service.promoDiscountType &&
              service.promoDiscountValue &&
              (!service.promoEndDate ||
                new Date(service.promoEndDate) >= new Date());

            // Calculate final price (discounted if promotion active, otherwise original)
            let finalPrice = originalPrice;
            if (isOnPromotion) {
              if (service.promoDiscountType === "percentage") {
                finalPrice =
                  originalPrice * (1 - service.promoDiscountValue / 100);
              } else if (service.promoDiscountType === "fixed") {
                finalPrice = originalPrice - service.promoDiscountValue;
              }
              finalPrice = Math.max(0, Math.round(finalPrice * 100) / 100);
            }

            if (finalPrice < lowestPrice) {
              lowestPrice = finalPrice;
              bestService = service;
            }
          });

          const service = bestService;
          const originalPrice = service.price || 0;

          // Check if promotion is active for the best service
          const isOnPromotion =
            service.isOnPromotion &&
            service.promoDiscountType &&
            service.promoDiscountValue &&
            (!service.promoEndDate ||
              new Date(service.promoEndDate) >= new Date());

          // Calculate discounted price if promotion is active
          let discountedPrice = originalPrice;
          if (isOnPromotion) {
            if (service.promoDiscountType === "percentage") {
              discountedPrice =
                originalPrice * (1 - service.promoDiscountValue / 100);
            } else if (service.promoDiscountType === "fixed") {
              discountedPrice = originalPrice - service.promoDiscountValue;
            }
            discountedPrice = Math.max(
              0,
              Math.round(discountedPrice * 100) / 100,
            );
          }

          const displayPrice = isOnPromotion
            ? `From ${discountedPrice.toFixed(2)} CAD`
            : `From ${originalPrice} CAD`;

          uniqueProfessionals.set(profId, {
            id: prof.id || prof.professionalId,
            name: prof.name || "Professional",
            specialty: specialty,
            rating: rating,
            image:
              prof.avatar ||
              prof.serviceImages?.[0]?.url ||
              "https://images.unsplash.com/photo-1494790108755-2616b9db4d87?w=150&h=150&fit=crop&crop=face",
            price: displayPrice,
            originalPrice: originalPrice,
            discountedPrice: isOnPromotion ? discountedPrice : undefined,
            isOnPromotion: isOnPromotion,
            promoDiscountType: service.promoDiscountType,
            promoDiscountValue: service.promoDiscountValue,
            promoEndDate: service.promoEndDate,
            badge: null, // We'll use Crown icon instead
            plan: plan,
          });
        }
      });

      // Sort by rating (highest first) - show ALL pro professionals, not just top 6
      const sortedProfiles = Array.from(uniqueProfessionals.values()).sort(
        (a, b) => b.rating - a.rating,
      );

      setProfessionalProfiles(sortedProfiles);
    }
  }, [professionalsData]);

  const { location, requestLocation, hasCheckedLocation } =
    useLocationContext();
  const [, navigate] = useLocation();

  // Use the global location to pre-fill the local search state ONCE on load; never overwrite after user types/selects (fixes "125 rue foch Saint-Jean" unselect)
  const [searchLocation, setSearchLocation] = useState("");
  const initialLocationSyncedRef = React.useRef(false);

  useEffect(() => {
    if (!hasCheckedLocation) return;
    if (location?.address && !initialLocationSyncedRef.current) {
      setSearchLocation(location.address);
      initialLocationSyncedRef.current = true;
    } else if (!location?.address) {
      requestLocation();
    }
  }, [location?.address, hasCheckedLocation, requestLocation]);

  // Static banner profiles management - No auto-changing
  useEffect(() => {
    // Check if we have professionals to show
    if (professionalProfiles.length === 0) return;

    // Set initial profiles - show all professionals, no auto-rotation
    const profilesToShow = professionalProfiles.map((p, index) => index);
    setVisibleProfiles(profilesToShow);
  }, [professionalProfiles]);
  // --- THIS IS THE CRITICAL FIX FOR ADDRESS AUTOCOMPLETE ---
  const handleAddressSelect = (addressDetails: {
    fullAddress: string;
    lat: number;
    lng: number;
  }) => {
    setSearchLocation(addressDetails.fullAddress);
    setSearchCoords({ lat: addressDetails.lat, lng: addressDetails.lng });
  };

  const handleLocationInputChange = (value: string) => {
    setSearchLocation(value);
    setSearchCoords(null);
  };
  // --- END OF FIX ---

  const handleSeeMore = (category: any) => {
    setModalCategory(category);
    setShowCategoryModal(true);
  };

  // --- THIS IS THE CORRECTED MODAL CLICK HANDLER ---
  const handleSubcategoryClick = (
    categoryId: string,
    subcategoryId: string,
  ) => {
    const params = new URLSearchParams();
    // Replace hyphens with spaces to match manual search behavior (spaces become + in URL)
    params.set("service", subcategoryId.replace(/-/g, " "));
    if (searchLocation) params.set("location", searchLocation);
    if (searchCoords) {
      params.set("lat", searchCoords.lat.toString());
      params.set("lng", searchCoords.lng.toString());
    }
    if (searchDate) params.set("date", searchDate);
    if (selectedPriceRange) {
      const [minPrice, maxPrice] = selectedPriceRange.split("-");
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
    }
    navigate(`/search?${params.toString()}`);
  };

  // --- 4. REPLACE the handleSearch function ---
  const handleSearch = () => {
    const params = new URLSearchParams();

    if (searchService) {
      params.set("service", searchService);
    }
    if (searchLocation && searchCoords) {
      params.set("location", searchLocation); // The display name
      // params.set("lat", searchCoords.lat.toString());
      // params.set("lng", searchCoords.lng.toString());
    }
    // If we only have text, we can pass it as a generic query for the backend to handle.
    else if (searchLocation) {
      params.set("location", searchLocation);
    }
    if (searchDate) {
      params.set("date", searchDate);
    }
    if (selectedPriceRange) {
      const [minPrice, maxPrice] = selectedPriceRange.split("-");
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
    }

    // Use the navigate function to go to the search results page
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <style>{`
        .hero-location-field [class*="absolute"][class*="left-4"] {
          left: auto !important;
          right: 1rem !important;
        }
        .hero-location-field input {
          padding-left: 1rem !important;
          padding-right: 3rem !important;
        }
        .hero-date-field [class*="absolute"][class*="left-4"] {
          left: auto !important;
          right: 1rem !important;
        }
        .hero-date-field input {
          padding-left: 1rem !important;
          padding-right: 3rem !important;
        }
      `}</style>
      {/* Header with Pink Background */}
      <div
        className="relative min-h-[400px] sm:min-h-[500px] md:min-h-[714px] flex items-center"
        style={{ background: "rgba(255, 99, 233, 0.2)" }}
      >
        {/* Hero Content */}
        <div className="px-4 sm:px-6 py-6 md:px-4 md:py-16 w-full">
          <div className="max-w-7xl mx-auto">
            {/* Mobile Layout - Full Width Content Only */}
            <div className="md:hidden">
              <div className="flex flex-col justify-center items-center text-center w-full pt-4 sm:pt-8">
                <div className="w-full text-center md:text-left md:lg:pr-8 md:lg:pl-8">
                  <h1
                    className="mb-3 text-2xl md:text-3xl lg:text-4xl leading-tight"
                    style={{
                      maxWidth: "100%",
                      fontFamily: "Roboto",
                      fontStyle: "normal",
                      fontWeight: "600",
                      lineHeight: "1.1",
                    }}
                  >
                    {t("home.title")
                      .split("<br />")
                      .map((part, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && <br />}
                          {part.includes("<span") ? (
                            <span dangerouslySetInnerHTML={{ __html: part }} />
                          ) : (
                            <span style={{ color: "#374151" }}>{part}</span>
                          )}
                        </React.Fragment>
                      ))}
                  </h1>

                  <p className="text-gray-700 mb-3 sm:mb-4 md:mb-8 text-xs sm:text-sm md:text-sm font-medium px-2">
                    {t("home.subtitle")}
                  </p>

                  {/* Search Form */}
                  <div className="w-full max-w-full md:max-w-[500px] mx-auto md:mx-0 px-2">
                    <div className="space-y-2 sm:space-y-3 mb-4 md:mb-3">
                      {/* All Fields Stacked Vertically on Mobile, 2x2 Grid on Desktop */}
                      <div className="space-y-2 sm:space-y-2 md:space-y-0 md:grid md:grid-cols-2 md:gap-3">
                        {/* Location Field */}
                        <AddressAutocomplete
                          value={searchLocation}
                          onChange={handleLocationInputChange}
                          placeholder={t("home.locationPlaceholder")}
                          onAddressSelect={handleAddressSelect}
                        />

                        {/* Date Field */}
                        <DatePicker
                          value={searchDate}
                          onChange={setSearchDate}
                          placeholder={t("home.datePlaceholder")}
                        />

                        {/* Service Field */}
                        <ServiceAutocomplete
                          value={searchService}
                          onChange={setSearchService}
                          placeholder={t("home.servicePlaceholder")}
                        />

                        {/* Price Range Field */}
                        <PriceRangePicker
                          value={selectedPriceRange}
                          onChange={setSelectedPriceRange}
                          placeholder={t("home.pricePlaceholder")}
                        />
                      </div>
                    </div>

                    {/* Search Button */}
                    <div className="mt-3 sm:mt-4 w-full">
                      <Button
                        onClick={handleSearch}
                        className="w-full h-11 sm:h-12 md:h-[52px] text-white font-medium text-xs sm:text-sm md:text-xs uppercase flex flex-row justify-center items-center px-4 md:p-0 gap-2 rounded-lg md:rounded-md shadow-sm hover:shadow-md transition-all duration-200"
                        style={{
                          backgroundColor: "#FF63E9",
                          fontFamily: "Roboto",
                          fontWeight: 500,
                          borderRadius: "8px",
                        }}
                      >
                        <Search className="w-4 h-4 sm:w-5 sm:h-5 md:w-4 md:h-4 text-white" />
                        <span className="text-white text-xs sm:text-sm md:text-xs">
                          {t("home.searchButton")}
                        </span>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop Layout - Two Column with Image */}
            <div className="hidden md:grid md:grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 items-center">
              {/* Left Column - Content and Search */}
              <div className="flex flex-col justify-center lg:col-span-1">
                <div className="lg:pr-8 lg:pl-8 md:text-center lg:text-left md:mx-auto lg:mx-0 md:max-w-2xl lg:max-w-none">
                  <h2
                    className="mb-3 text-2xl md:text-3xl lg:text-4xl leading-tight"
                    style={{
                      maxWidth: "100%",
                      fontFamily: "Roboto",
                      fontStyle: "normal",
                      fontWeight: "600",
                      lineHeight: "1.1",
                    }}
                  >
                    {t("home.title")
                      .split("<br />")
                      .map((part, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && <br />}
                          {part.includes("<span") ? (
                            <span dangerouslySetInnerHTML={{ __html: part }} />
                          ) : (
                            <span style={{ color: "#374151" }}>{part}</span>
                          )}
                        </React.Fragment>
                      ))}
                  </h2>

                  <p className="text-gray-700 mb-3 md:mb-4 text-sm md:text-base font-medium">
                    {t("home.subtitle")}
                  </p>

                  {/* Search Form - Rounded Rectangle */}
                  <div className="w-full max-w-[500px] md:mx-auto lg:mx-0">
                    <div className="space-y-3 mb-3">
                      {/* Top Row - Location and Date with shared white background */}
                      <div className="bg-white/60 rounded-lg p-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                        {/* Location Field */}
                        <AddressAutocomplete
                          value={searchLocation}
                          onChange={handleLocationInputChange}
                          placeholder={t("home.yourLocation")}
                          onAddressSelect={handleAddressSelect}
                        />

                        {/* Date Field */}
                        <DatePicker
                          value={searchDate}
                          onChange={setSearchDate}
                          placeholder={t("home.date")}
                        />
                      </div>

                      {/* Bottom Row - Service and Price Range with shared white background */}
                      <div className="bg-white/60 rounded-lg p-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                        {/* Service Field */}
                        <ServiceAutocomplete
                          value={searchService}
                          onChange={setSearchService}
                          placeholder={t("home.selectAService")}
                        />
                        {/* Price Range Field */}
                        <PriceRangePicker
                          value={selectedPriceRange}
                          onChange={setSelectedPriceRange}
                          placeholder={t("home.selectPriceRange")}
                        />
                      </div>
                    </div>

                    {/* Search Button */}
                    <div className="w-full mt-4">
                      <Button
                        onClick={handleSearch}
                        className="w-full px-6 py-2.5 text-white font-semibold text-sm uppercase flex flex-row justify-center items-center gap-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                        style={{
                          backgroundColor: "#FF63E9",
                          fontFamily: "Roboto",
                          fontWeight: 600,
                        }}
                      >
                        <Search className="w-4 h-4 text-white" />
                        <span className="text-white">
                          {t("home.searchButton")}
                        </span>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Hero Image */}
              <div className="hidden lg:flex justify-center items-center lg:pr-8">
                <ResponsiveImage
                  src={
                    loadCategories
                      ? categoryImages.heroImage
                      : "/assets/placeholder.webp"
                  }
                  alt="Beauty professional styling hair"
                  width={600}
                  height={450}
                  className="rounded-lg shadow-lg"
                  loading="lazy"
                  fetchPriority="low"
                  isMobile={true}
                  usePicture={true}
                  maintainAspectRatio={true}
                  objectFit="contain"
                  style={{ maxWidth: "600px", width: "100%", height: "auto" }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Professionals Banner - Before Categories */}
      {!isLoadingProfessionals &&
        professionalProfiles.length > 0 &&
        visibleProfiles.length > 0 && (
          <Suspense fallback={null}>
            <RecommendedProfessionals
              professionalProfiles={professionalProfiles}
              visibleProfiles={visibleProfiles}
            />
          </Suspense>
        )}

      {/* Categories Section */}
      <div className="relative overflow-hidden bg-white">
        {/* Soft decorative blurs */}
        <div className="absolute inset-0">
          {/* Removed decorative blurs for clean white background */}
        </div>

        <div className="relative px-4 sm:px-6 md:px-4 py-6 sm:py-8 md:py-16">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-4 sm:mb-6 md:mb-12">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4 flex items-center justify-center gap-2">
                {t("home.browseByCategory")}
                <Sparkles
                  className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"
                  style={{ color: "#FF63E9", fill: "#FF63E9" }}
                />
              </h2>
            </div>

            {/* Mobile: Grid layout (2 columns) */}
            <div className="lg:hidden">
              <div className="grid grid-cols-2 gap-2 sm:gap-3 md:gap-4 px-2 sm:px-4">
                {(showAllCategories ? categories : categories.slice(0, 6)).map(
                  (category, index) => (
                    <div
                      key={category.id}
                      className="rounded-lg overflow-hidden shadow-sm flex flex-col w-full cursor-pointer hover:shadow-md transition-shadow"
                      style={{
                        backgroundColor: colors.grey,
                        minHeight: "240px",
                        height: "auto",
                      }}
                      onClick={() => handleSeeMore(category)}
                    >
                      {/* Title with Icon */}
                      <div className="p-1.5 sm:p-2 flex items-center justify-center gap-1 sm:gap-2 flex-shrink-0 min-h-[40px]">
                        <h3 className="text-xs sm:text-sm font-bold text-gray-900 text-center leading-tight line-clamp-2">
                          {category.name}
                        </h3>
                        <span className="text-sm sm:text-base flex-shrink-0">
                          {category.emoji}
                        </span>
                      </div>

                      {/* Category Image */}
                      <div className="flex-1 overflow-hidden bg-white min-h-[140px] sm:min-h-[160px]">
                        <ResponsiveImage
                          src={
                            loadCategories
                              ? category.image
                              : "/assets/placeholder.webp"
                          }
                          alt={category.name}
                          width={400}
                          height={280}
                          className="w-full h-full"
                          loading="lazy"
                          fetchPriority="low"
                          isMobile={true}
                          usePicture={true}
                          objectFit="cover"
                          objectPosition="center 20%"
                          maintainAspectRatio={false}
                        />
                      </div>

                      {/* See All Button - Hidden on mobile */}
                      <div className="hidden p-1.5 sm:p-2 flex-shrink-0">
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSeeMore(category);
                          }}
                          className="w-full py-1 sm:py-1.5 text-xs rounded-lg bg-white hover:bg-pink-50 transition-colors flex items-center justify-center gap-1"
                          variant="outline"
                          style={{
                            borderColor: colors.pink,
                            color: colors.pink,
                          }}
                        >
                          <span className="text-xs">
                            {t("home.seeAllServices")}
                          </span>
                          <ArrowRight
                            className="w-3 h-3 flex-shrink-0"
                            style={{ color: colors.pink }}
                          />
                        </Button>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* Desktop: Grid layout - Responsive */}
            <div className="hidden lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-6">
              {(showAllCategories ? categories : categories.slice(0, 6)).map(
                (category, index) => (
                  <div
                    key={category.id}
                    className="rounded-lg shadow-sm overflow-hidden flex flex-col w-full cursor-pointer hover:shadow-md transition-shadow"
                    style={{
                      backgroundColor: colors.grey,
                      height: "420px",
                      maxWidth: "100%",
                    }}
                    onClick={() => handleSeeMore(category)}
                  >
                    {/* Title with Icon */}
                    <div className="p-4 flex items-center justify-center gap-2 flex-shrink-0 h-[56px]">
                      <h3 className="font-bold text-gray-900 text-base text-center">
                        {category.name}
                      </h3>
                      <span className="text-xl flex-shrink-0">
                        {category.emoji}
                      </span>
                    </div>

                    {/* Category Image */}
                    <div
                      className="flex-1 overflow-hidden bg-white"
                      style={{ height: "280px" }}
                    >
                      <ResponsiveImage
                        src={
                          loadCategories
                            ? category.image
                            : "/assets/placeholder.webp"
                        }
                        alt={category.name}
                        width={800}
                        height={280}
                        className="w-full h-full"
                        loading="lazy"
                        fetchPriority="low"
                        isMobile={true}
                        usePicture={true}
                        objectFit="cover"
                        objectPosition="center 20%"
                        maintainAspectRatio={false}
                      />
                    </div>

                    {/* See All Button */}
                    <div className="p-4 flex-shrink-0 h-[84px] flex items-center">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSeeMore(category);
                        }}
                        className="w-full py-2 px-4 rounded-lg bg-white hover:bg-pink-50 transition-colors text-sm lg:text-base flex items-center justify-center gap-1"
                        variant="outline"
                        style={{ borderColor: colors.pink, color: colors.pink }}
                      >
                        See All Services
                        <ArrowRight
                          className="w-4 h-4 lg:w-5 lg:h-5"
                          style={{ color: colors.pink }}
                        />
                      </Button>
                    </div>
                  </div>
                ),
              )}
            </div>

            {/* See More Categories Button */}
            {!showAllCategories && categories.length > 6 && (
              <div className="mt-6 sm:mt-8 flex justify-center px-4">
                <button
                  onClick={() => setShowAllCategories(true)}
                  className="bg-white hover:opacity-90 transition-opacity border-0"
                  style={{
                    background: "white",
                    border: "none",
                    padding: "8px 16px",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      fontFamily:
                        'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      fontStyle: "normal",
                      fontWeight: 400,
                      fontSize: "clamp(16px, 2.5vw, 20px)",
                      lineHeight: "28px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FF63E9",
                      textAlign: "center",
                      textDecoration: "underline",
                      textDecorationColor: "#FF63E9",
                      textUnderlineOffset: "4px",
                    }}
                  >
                    {t("home.seeMoreCategories")}
                  </span>
                </button>
              </div>
            )}

            {/* Show Less Button */}
            {showAllCategories && (
              <div className="mt-6 sm:mt-8 flex justify-center px-4">
                <button
                  onClick={() => setShowAllCategories(false)}
                  className="bg-white hover:opacity-90 transition-opacity border-0"
                  style={{
                    background: "white",
                    border: "none",
                    padding: "8px 16px",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      fontFamily:
                        'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      fontStyle: "normal",
                      fontWeight: 400,
                      fontSize: "clamp(16px, 2.5vw, 20px)",
                      lineHeight: "28px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FF63E9",
                      textAlign: "center",
                      textDecoration: "underline",
                      textDecorationColor: "#FF63E9",
                      textUnderlineOffset: "4px",
                    }}
                  >
                    {t("home.seeLess")}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Subcategories Modal */}
        <Dialog open={showCategoryModal} onOpenChange={setShowCategoryModal}>
          <DialogContent className="w-[88vw] lg:w-fit lg:max-h-[85vh] max-h-[75vh] lg:max-w-fit overflow-y-auto bg-white lg:p-4 p-4 lg:rounded-2xl rounded-xl shadow-xl border-0">
            <DialogTitle className="sr-only">
              {modalCategory?.name} Category
            </DialogTitle>
            <DialogDescription className="sr-only">
              {t("home.subcategory.discoverPerfectProtectiveHairstyle")}
            </DialogDescription>

            {/* Header optimisé mobile/desktop */}
            <div className="text-center lg:p-3 lg:pb-2 p-4 pb-6">
              <div className="flex items-center justify-center gap-3 lg:gap-2">
                <span className="lg:text-2xl text-3xl drop-shadow-sm">
                  {modalCategory?.emoji}
                </span>
                <h2
                  className="font-bold lg:text-xl text-xl lg:text-gray-900"
                  style={{ color: colors.pink }}
                >
                  {modalCategory?.name}
                </h2>
              </div>
              <div className="lg:hidden mt-2">
                <div
                  className="w-16 h-1 mx-auto rounded-full opacity-60"
                  style={{ backgroundColor: colors.pink }}
                ></div>
              </div>
            </div>

            {/* Services Grid - Responsive */}
            <div className="flex flex-col gap-2">
              {/* Desktop: 4 top, 4 bottom for 8 categories OR 3 top, 3 bottom for 6 categories OR single row for 3 categories | Mobile: 2x3 grid */}
              <div
                className={`hidden lg:flex flex-row justify-center ${modalCategory?.subcategories.length === 2 ? "gap-2" : modalCategory?.subcategories.length === 3 ? "gap-2" : "gap-3"}`}
              >
                {modalCategory?.subcategories
                  .slice(0, modalCategory?.subcategories.length === 3 ? 3 : 4)
                  .map((subcategory: any, index: number) => (
                    <div
                      key={subcategory.id}
                      className="cursor-pointer overflow-hidden relative bg-gray-50 transition-all duration-200"
                      onClick={() =>
                        handleSubcategoryClick(modalCategory.id, subcategory.id)
                      }
                      style={{
                        position: "relative",
                        width:
                          modalCategory?.subcategories.length === 2
                            ? "180px"
                            : modalCategory?.subcategories.length === 3
                              ? "160px"
                              : "180px",
                        height:
                          modalCategory?.subcategories.length === 2
                            ? "180px"
                            : modalCategory?.subcategories.length === 3
                              ? "160px"
                              : "180px",
                        borderRadius: "8px",
                        border: "2px solid transparent",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = colors.pink;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "transparent";
                      }}
                    >
                      <ResponsiveImage
                        src={
                          loadCategories
                            ? subcategory.image
                            : "/assets/placeholder.webp"
                        }
                        alt={subcategory.name}
                        width={
                          modalCategory?.subcategories.length === 2
                            ? 180
                            : modalCategory?.subcategories.length === 3
                              ? 160
                              : 180
                        }
                        className="bg-gray-50 object-contain"
                        loading="lazy"
                        fetchPriority="low"
                        isMobile={true}
                        usePicture={true}
                        objectFit="cover"
                        objectPosition="center 20%"
                        maintainAspectRatio={false}
                        style={{
                          position: "absolute",
                          left: "0px",
                          top: "0px",
                          width:
                            modalCategory?.subcategories.length === 2
                              ? "180px"
                              : modalCategory?.subcategories.length === 3
                                ? "160px"
                                : "180px",
                          height: "auto",
                          maxHeight:
                            modalCategory?.subcategories.length === 2
                              ? "115px"
                              : modalCategory?.subcategories.length === 3
                                ? "105px"
                                : "115px",
                          borderRadius: "8px 8px 0 0",
                        }}
                      />
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-white text-center p-2"
                        style={{
                          borderRadius: "0 0 8px 8px",
                          height:
                            modalCategory?.subcategories.length === 2
                              ? "45px"
                              : modalCategory?.subcategories.length === 3
                                ? "40px"
                                : "45px",
                        }}
                      >
                        {modalCategory?.subcategories.length === 2 ? (
                          <div className="flex flex-col justify-center h-full">
                            <h3 className="font-bold text-sm text-gray-900">
                              {subcategory.name}
                            </h3>
                          </div>
                        ) : (
                          <h3 className="font-bold text-sm text-gray-900">
                            {subcategory.name}
                          </h3>
                        )}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Desktop bottom row - always show for Be Sexy and categories with 5+ items */}
              {modalCategory?.subcategories.length >= 5 && (
                <div
                  className={`hidden lg:flex flex-row justify-center ${modalCategory?.subcategories.length === 2 ? "gap-2" : modalCategory?.subcategories.length === 3 ? "gap-2" : "gap-3"}`}
                >
                  {modalCategory?.subcategories
                    .slice(4)
                    .map((subcategory: any, index: number) => (
                      <div
                        key={subcategory.id}
                        className="cursor-pointer overflow-hidden relative bg-gray-50 transition-all duration-200"
                        onClick={() =>
                          handleSubcategoryClick(
                            modalCategory.id,
                            subcategory.id,
                          )
                        }
                        style={{
                          position: "relative",
                          width: "180px",
                          height: "180px",
                          borderRadius: "8px",
                          border: "2px solid transparent",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = colors.pink;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "transparent";
                        }}
                      >
                        <ResponsiveImage
                          src={
                            loadCategories
                              ? subcategory.image
                              : "/assets/placeholder.webp"
                          }
                          alt={subcategory.name}
                          width={180}
                          className="bg-gray-50 object-contain"
                          loading="lazy"
                          fetchPriority="low"
                          isMobile={true}
                          usePicture={true}
                          objectFit="cover"
                          objectPosition="center 20%"
                          maintainAspectRatio={false}
                          style={{
                            position: "absolute",
                            left: "0px",
                            top: "0px",
                            width: "180px",
                            height: "auto",
                            maxHeight: "115px",
                            borderRadius: "8px 8px 0 0",
                          }}
                        />
                        <div
                          className="absolute bottom-0 left-0 right-0 bg-white text-center p-2"
                          style={{
                            borderRadius: "0 0 8px 8px",
                            height: "45px",
                          }}
                        >
                          <h3 className="font-bold text-sm text-gray-900">
                            {subcategory.name}
                          </h3>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {/* Mobile: Layout responsive avec plus d'espace */}
              <div className="lg:hidden px-1">
                {/* Layout grid pour toutes les catégories */}
                <div className="grid grid-cols-2 gap-4">
                  {modalCategory?.subcategories.map(
                    (subcategory: any, index: number) => (
                      <div
                        key={subcategory.id}
                        className="group cursor-pointer bg-white hover:shadow-md active:scale-95 transition-all duration-200 rounded-xl shadow-sm"
                        onClick={() =>
                          handleSubcategoryClick(
                            modalCategory.id,
                            subcategory.id,
                          )
                        }
                        style={{
                          border: "1px solid #E5E7EB",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(255, 99, 233, 0.1)";
                          e.currentTarget.style.borderColor = colors.pink;
                          const h3 = e.currentTarget.querySelector("h3");
                          if (h3) {
                            h3.style.color = colors.pink;
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "white";
                          e.currentTarget.style.borderColor = "#E5E7EB";
                          const h3 = e.currentTarget.querySelector("h3");
                          if (h3) {
                            h3.style.color = "#111827";
                          }
                        }}
                      >
                        <div className="p-3">
                          <ResponsiveImage
                            src={
                              loadCategories
                                ? subcategory.image
                                : "/assets/placeholder.webp"
                            }
                            alt={subcategory.name}
                            width={300}
                            className="w-full bg-gray-50 rounded-lg mb-3 group-hover:scale-105 transition-transform duration-200 object-contain"
                            loading="lazy"
                            fetchPriority="low"
                            isMobile={true}
                            usePicture={true}
                            objectFit="cover"
                            objectPosition="center 20%"
                            maintainAspectRatio={false}
                            style={{ height: "auto", maxHeight: "128px" }}
                          />
                          <div className="space-y-2">
                            <h3
                              className="font-bold text-sm leading-relaxed flex items-center transition-colors duration-200"
                              style={{
                                fontFamily: "Roboto",
                                fontSize: "14px",
                                lineHeight: "18px",
                                fontWeight: "700",
                                minHeight: "40px",
                                display: "flex",
                                alignItems: "center",
                                color: "#111827",
                              }}
                            >
                              {subcategory.name}
                            </h3>
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Bottom spacing for mobile */}
              <div className="h-4 lg:hidden"></div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Why Book On TressMee? Section */}
        <Suspense fallback={null}>
          <WhyBookSection />
        </Suspense>

        {/* Call to Action Section */}
        <div className="py-12 sm:py-16 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              {t("home.readyToGrow")}
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-6 sm:mb-8">
              {t("home.trustedByThousands")}
            </p>
            <div
              className="relative z-50 flex justify-center"
              style={{ position: "relative", zIndex: 50 }}
            >
              <button
                type="button"
                onClick={() => {
                  navigate("/become-stylist");
                }}
                className="inline-flex items-center gap-2 px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg border-2 transition-all duration-200 hover:shadow-lg cursor-pointer"
                style={{
                  borderColor: "#FF63E9",
                  color: "#FF63E9",
                  backgroundColor: "transparent",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                  position: "relative",
                  zIndex: 50,
                  pointerEvents: "auto",
                }}
              >
                <Sparkles
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  style={{ color: "#FF63E9" }}
                />
                <span className="font-medium text-sm sm:text-base">
                  {t("home.becomeABeautyPro")}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
