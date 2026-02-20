import { Link, useSearch, useLocation } from "wouter";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, MapPin, Star, Calendar, Search, Home, Clock, ChevronDown, Filter, SlidersHorizontal, Heart, Award, Shield, Users, Sparkles, Check, X, MessageCircle } from "lucide-react";
import Footer from "@/components/Footer";
import Loader from "@/components/Loader";
import { useEffect, useMemo, useState, useRef, memo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// @ts-ignore
import searchApi from "../api/searchApi";
import { AddressAutocomplete, AddressDetails } from "../components/AddressAutocomplete";
// @ts-ignore
import { ServiceAutocomplete } from "../components/ServiceAutocomplete";
import ChatButton from "../components/ChatButton";
import { DatePicker } from "../components/DatePicker";
import HeartIcon from "../components/HeartIcon";
// @ts-ignore
import favoritesApi from "../api/favoritesApi";
import AuthModal from "../components/AuthModal";
import { PriceRangePicker } from "../components/PriceRangePicker";
import ServiceCard, { ServiceCardData } from "../components/ServiceCard";
import { useLanguage } from "@/contexts/LanguageContext";

// --- INTERFACE TO MATCH YOUR BACKEND RESPONSE EXACTLY ---
interface SearchResult {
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
    serviceLocationOptions?: string[];
    availableSlots: { startTime: string; endTime: string }[];
    serviceImages: { url: string }[];
    distance?: number;
    plan?: 'free' | 'pro' | 'promo';
  };
}


// --- MAIN SEARCH RESULTS COMPONENT ---
export default function SearchResults() {
  const [, navigate] = useLocation();
  const search = useSearch();
  const urlParams = useMemo(() => new URLSearchParams(search), [search]);
  const { user, isAuthenticated } = useSelector((state: any) => state.auth);
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  const [searchLocation, setSearchLocation] = useState(urlParams.get('location') || urlParams.get('area') || '');
  const [currentPage, setCurrentPage] = useState(parseInt(urlParams.get('page') || '1', 10));
  const pageLimit = 12;

  // Track last search params to detect changes
  const lastSearchKeyRef = useRef<string>('');
  // Ref for scrolling to first service on page change
  const servicesContainerRef = useRef<HTMLDivElement>(null);

  // Update currentPage when URL changes
  useEffect(() => {
    const pageFromUrl = parseInt(urlParams.get('page') || '1', 10);
    setCurrentPage(pageFromUrl);
  }, [urlParams]);

  // Invalidate cache when search parameters change (except page)
  useEffect(() => {
    // Create a key from all params except page to detect search changes
    const searchParamsKey = Array.from(urlParams.entries())
      .filter(([key]) => key !== 'page')
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    // Invalidate all search queries when search params change (not just page)
    if (lastSearchKeyRef.current !== searchParamsKey && lastSearchKeyRef.current !== '') {
      queryClient.invalidateQueries({ queryKey: ['searchResults'] });
    }
    lastSearchKeyRef.current = searchParamsKey;
  }, [urlParams, queryClient]);

  // Create a stable query key from all search parameters
  const queryKeyParams = useMemo(() => {
    const params = new URLSearchParams(urlParams);
    params.set('page', currentPage.toString());
    params.set('limit', pageLimit.toString());
    // Sort params to ensure consistent query key
    const sortedParams = Array.from(params.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    return Object.fromEntries(sortedParams);
  }, [urlParams, currentPage, pageLimit]);

  const { data: searchData, isLoading, error } = useQuery({
    queryKey: ['searchResults', queryKeyParams],
    queryFn: () => {
      const params = new URLSearchParams(urlParams);
      params.set('page', currentPage.toString());
      params.set('limit', pageLimit.toString());

      return searchApi.search(params);
    },
    staleTime: 1000, // Consider data stale after 1 second
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });

  const services: SearchResult[] = (searchData as any)?.data?.data?.results || [];
  const pagination = (searchData as any)?.data?.data?.pagination || {
    currentPage: 1,
    limit: pageLimit,
    totalCount: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  };

  // Scroll to first service when page changes
  // Use requestAnimationFrame to batch DOM operations and avoid forced reflows
  useEffect(() => {
    if (servicesContainerRef.current && services.length > 0) {
      // Use requestAnimationFrame to ensure DOM is updated before scrolling
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (servicesContainerRef.current) {
            servicesContainerRef.current.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
              inline: 'nearest'
            });
          }
        });
      });
    }
  }, [urlParams.get('page'), services.length]);

  // Favorites mutations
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
      const favoriteIds = new Set<string>(favoritesData.data.data.map((fav: any) => fav._id));
      setFavorites(favoriteIds);
    }
  }, [favoritesData]);

  // Validation checks
  const isProfessional = user?.activeRole === 'professional';
  const canBook = isAuthenticated && !isProfessional;

  // State management
  const [searchService, setSearchService] = useState(urlParams.get('service') || '');
  const [searchLocationDisplay, setSearchLocationDisplay] = useState(urlParams.get('location') || urlParams.get('city') || '');
  const [searchCityQuery, setSearchCityQuery] = useState(urlParams.get('location') || urlParams.get('city') || '');
  const [searchDate, setSearchDate] = useState(urlParams.get('date') || '');
  const [searchCoords, setSearchCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [searchPriceRange, setSearchPriceRange] = useState(urlParams.get('priceRange') || '');
  const [searchDistance, setSearchDistance] = useState(urlParams.get('distance') || '');
  const [searchBusinessName, setSearchBusinessName] = useState(urlParams.get('businessName') || '');

  // Filter states
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState({
    rating: '',
    duration: '',
    distance: '',
    homeService: '',
    priceRange: '',
    sortBy: 'relevance'
  });

  // AuthModal state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingBookAction, setPendingBookAction] = useState<{ professionalId: string; serviceId: string } | null>(null);

  // Distance dropdown state
  const [showDistanceDropdown, setShowDistanceDropdown] = useState(false);
  const distanceRef = useRef<HTMLDivElement>(null);

  // Handle post-login book action
  useEffect(() => {
    if (isAuthenticated && pendingBookAction) {
      const { professionalId, serviceId } = pendingBookAction;
      setPendingBookAction(null);
      // Small delay to ensure auth state is fully updated
      setTimeout(() => {
        navigate(`/booking/${professionalId}/${serviceId}`);
      }, 500);
    }
  }, [isAuthenticated, pendingBookAction, navigate]);

  // Handle distance dropdown click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (distanceRef.current && !distanceRef.current.contains(event.target as Node)) {
        setShowDistanceDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBookClick = (professionalId: string, serviceId: string) => {
    if (!isAuthenticated) {
      setPendingBookAction({ professionalId, serviceId });
      setAuthModalOpen(true);
      return;
    }
    navigate(`/booking/${professionalId}/${serviceId}`);
  };

  // Function to handle favorite toggle
  const handleToggleFavorite = (serviceId: string) => {
    if (!isAuthenticated) {
      const currentUrl = window.location.href;
      const returnUrl = encodeURIComponent(currentUrl);
      navigate(`/login?returnUrl=${returnUrl}`);
      return;
    }
    toggleFavoriteMutation.mutate(serviceId);
  };

  // Handlers
  const handleAddressSelect = useCallback((details: AddressDetails) => {
    setSearchLocationDisplay(details.fullAddress);
    setSearchCityQuery(details.city);
    setSearchCoords({ lat: details.lat, lng: details.lng });
  }, []);

  const handleLocationInputChange = useCallback((value: string) => {
    setSearchLocationDisplay(value);
    setSearchCityQuery(value);
    setSearchCoords(null);
  }, []);

  // Filter handlers
  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilter = (filterType: string) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: ''
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      rating: '',
      duration: '',
      distance: '',
      homeService: '',
      priceRange: '',
      sortBy: 'relevance'
    });
  };

  const getActiveFiltersCount = useCallback(() => {
    return Object.values(filters).filter(value => value !== '' && value !== 'relevance').length;
  }, [filters]);

  const toggleFavorite = (serviceId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(serviceId)) {
        newFavorites.delete(serviceId);
      } else {
        newFavorites.add(serviceId);
      }
      return newFavorites;
    });
  };

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    // Close all dropdowns when search is triggered
    setShowFilterMenu(false);
    setShowDistanceDropdown(false);
    // Dispatch custom event to close other dropdowns (AddressAutocomplete, DatePicker, ServiceAutocomplete, PriceRangePicker)
    window.dispatchEvent(new CustomEvent('closeAllDropdowns'));

    let finalLocationQuery = searchLocationDisplay.trim();
    if (searchCityQuery) {
      finalLocationQuery = searchCityQuery;
    } else {
      try {
        const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDtIPVKNm-YRg-0RPaB3tiam1xuGtampj4';
        const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(searchLocationDisplay)}&key=${apiKey}&components=country:CA`;
        const response = await fetch(endpoint);
        const data = await response.json();

        if (data.status === 'OK' && data.results.length > 0) {
          const result = data.results[0];
          const city = result.address_components.find((c: any) => c.types.includes('locality') || c.types.includes('sublocality') || c.types.includes('administrative_area_level_2'))?.long_name;
          if (city) {
            finalLocationQuery = city;
          }
        }
      } catch (error) {
      }
    }

    const params = new URLSearchParams();
    if (searchService) params.set("service", searchService.trim());
    if (finalLocationQuery) params.set("location", finalLocationQuery);
    if (searchDate) params.set("date", searchDate);
    if (searchBusinessName) params.set("businessName", searchBusinessName.trim());
    if (searchPriceRange) {
      const [minPrice, maxPrice] = searchPriceRange.split('-');
      if (minPrice && !isNaN(Number(minPrice))) params.set("minPrice", minPrice);
      if (maxPrice && !isNaN(Number(maxPrice))) params.set("maxPrice", maxPrice);
      if (searchPriceRange === '500+') {
        params.set("minPrice", "500");
      }
    }
    if (searchDistance) {
      params.set("distance", searchDistance);
    }
    if (searchCoords) {
      params.set("lat", searchCoords.lat.toString());
      params.set("lng", searchCoords.lng.toString());
    }
    // Reset to page 1 on new search
    params.set("page", "1");

    navigate(`/search?${params.toString()}`);
  }, [searchLocationDisplay, searchCityQuery, searchService, searchDate, searchBusinessName, searchPriceRange, searchDistance, searchCoords, navigate]);

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'SearchResults.tsx:318', message: 'Reading URL params', data: { location: urlParams.get('location'), city: urlParams.get('city'), area: urlParams.get('area'), service: urlParams.get('service'), allParams: Array.from(urlParams.entries()) }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'E' }) }).catch(() => { });
    // #endregion

    const cityFromUrl = urlParams.get('location') || urlParams.get('city') || urlParams.get('area') || '';
    setSearchService(urlParams.get('service') || '');
    setSearchLocationDisplay(cityFromUrl);
    setSearchCityQuery(cityFromUrl);
    setSearchDate(urlParams.get('date') || '');
    setSearchBusinessName(urlParams.get('businessName') || '');
    setSearchPriceRange(urlParams.get('priceRange') || '');
    setSearchDistance(urlParams.get('distance') || '');

    // Handle coordinates if present
    const lat = urlParams.get('lat');
    const lng = urlParams.get('lng');
    if (lat && lng) {
      setSearchCoords({ lat: parseFloat(lat), lng: parseFloat(lng) });
    } else {
      setSearchCoords(null);
    }
  }, [urlParams]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;

      // Don't close if clicking on filter button or filter panel
      if (target.closest('[data-filter-button]') || target.closest('[data-filter-panel]')) {
        return;
      }

      if (activeFilter) {
        setActiveFilter(null);
      }
      if (showFilterMenu) {
        setShowFilterMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeFilter, showFilterMenu]);

  // Distance options
  const distanceOptions = [
    { value: '5', label: '5 Km' },
    { value: '10', label: '10 Km' },
    { value: '20', label: '20 Km' },
    { value: '30', label: '30 Km' },
    { value: '50', label: '50 Km' },
    { value: '100', label: '100+ Km' },
  ];

  // Memoize search form to prevent re-renders
  const searchForm = useMemo(() => (
    <div className="relative z-40 w-full" style={{ background: 'rgba(255, 99, 233, 0.2)' }}>
      <div className="relative max-w-7xl mx-auto px-2 sm:px-3 md:px-4 lg:px-6 py-3 sm:py-4 md:py-5 lg:py-6 z-40 w-full">
        <div className="relative z-[70] w-full">
          <style>{`
            /* Ensure icons are visible and properly positioned */
            .search-form-container [class*="AddressAutocomplete"] [class*="right-4"],
            .search-form-container [class*="DatePicker"] [class*="right-4"],
            .search-form-container [class*="ServiceAutocomplete"] [class*="right"] {
              display: block !important;
            }
            /* Ensure dropdowns are visible and above other content */
            .search-form-container [class*="DatePicker"] [class*="absolute"][class*="top-full"],
            .search-form-container [class*="ServiceAutocomplete"] [class*="absolute"][class*="top-full"],
            .search-form-container [class*="AddressAutocomplete"] [class*="absolute"][class*="top-full"],
            .search-form-container [class*="DatePicker"] > div > [class*="absolute"][class*="top-full"],
            .search-form-container [class*="ServiceAutocomplete"] > div > [class*="absolute"][class*="top-full"],
            .search-form-container [class*="AddressAutocomplete"] > div > [class*="absolute"][class*="top-full"] {
              z-index: 999999 !important;
              position: absolute !important;
              display: block !important;
            }
            /* Ensure AddressAutocomplete dropdown appears above everything - highest priority */
            .search-form-container [class*="AddressAutocomplete"] > div[class*="absolute"],
            .search-form-container [class*="AddressAutocomplete"] [class*="absolute"][class*="top-full"],
            .search-form-container [class*="AddressAutocomplete"] [class*="z-\\[99999\\]"],
            .search-form-container [class*="AddressAutocomplete"] [class*="z-\\[999999\\]"],
            .search-form-container [class*="AddressAutocomplete"] [class*="z-\\[1000000\\]"],
            .search-form-container [class*="AddressAutocomplete"] div[style*="zIndex"],
            .search-form-container [class*="AddressAutocomplete"] [role="listbox"] {
              z-index: 1000000 !important;
              position: absolute !important;
            }
            /* Ensure ServiceAutocomplete dropdown appears above Business Name but below AddressAutocomplete */
            .search-form-container [class*="ServiceAutocomplete"] > div[class*="absolute"],
            .search-form-container [class*="ServiceAutocomplete"] [class*="absolute"][class*="top-full"],
            .search-form-container [class*="ServiceAutocomplete"] [class*="z-\\[99999\\]"],
            .search-form-container [class*="ServiceAutocomplete"] [class*="z-\\[999998\\]"],
            .search-form-container [class*="ServiceAutocomplete"] div[style*="zIndex"] {
              z-index: 999998 !important;
              position: absolute !important;
            }
            /* Ensure DatePicker calendar appears above everything but below AddressAutocomplete */
            .search-form-container [class*="DatePicker"] > div[class*="absolute"] {
              z-index: 999999 !important;
            }
            /* Remove bottom padding from inputs */
            .search-form-container [class*="AddressAutocomplete"] input,
            .search-form-container [class*="DatePicker"] input,
            .search-form-container [class*="ServiceAutocomplete"] input {
              padding-bottom: 0 !important;
              pb: 0 !important;
            }
          `}</style>
          <form onSubmit={handleSearch} className="search-form-container w-full">
            {/* Unified Layout - Horizontal Row of 5 Elements (Responsive) */}
            <div className="flex flex-col md:flex-row flex-wrap lg:flex-nowrap items-stretch lg:items-center gap-2 sm:gap-2.5 md:gap-3 lg:gap-4 w-full">
              {/* 1. Your Location Input */}
              <div className="flex-[1.5] relative min-w-[200px] lg:min-w-[220px] w-full md:w-[48%] lg:w-auto" style={{ zIndex: 1000000 }}>
                <div className="bg-white rounded-xl shadow-sm relative w-full border border-gray-100" style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <div className="[&_input]:border-0 [&_input]:bg-transparent [&_input]:focus:ring-0 [&_input]:shadow-none [&_input]:rounded-xl [&_input]:h-12 [&_input]:text-gray-700 [&_input]:placeholder:text-gray-400 [&_input]:text-sm [&_input]:w-full [&_input]:pb-0">
                    <AddressAutocomplete
                      value={searchLocationDisplay}
                      onChange={handleLocationInputChange}
                      onAddressSelect={handleAddressSelect}
                      placeholder={t('search.yourLocation')}
                      iconPosition="right"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Date Input */}
              <div className="flex-1 relative min-w-[150px] lg:min-w-[170px] w-full md:w-[48%] lg:w-auto" style={{ zIndex: 999999 }}>
                <div className="bg-white rounded-xl shadow-sm relative w-full border border-gray-100" style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <div className="[&_input]:border-0 [&_input]:bg-transparent [&_input]:focus:ring-0 [&_input]:shadow-none [&_input]:rounded-xl [&_input]:h-12 [&_input]:text-gray-700 [&_input]:placeholder:text-gray-400 [&_input]:text-sm [&_input]:cursor-pointer [&_input]:w-full [&_input]:pb-0">
                    <DatePicker
                      value={searchDate}
                      onChange={setSearchDate}
                      placeholder={t('search.date')}
                      iconPosition="right"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Select A Service Dropdown */}
              <div className="flex-[1.5] relative min-w-[200px] lg:min-w-[240px] w-full md:w-[48%] lg:w-auto" style={{ zIndex: 999998 }}>
                <div className="bg-white rounded-xl shadow-sm relative w-full border border-gray-100" style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <div className="[&_input]:border-0 [&_input]:bg-transparent [&_input]:focus:ring-0 [&_input]:shadow-none [&_input]:rounded-xl [&_input]:h-12 [&_input]:text-gray-700 [&_input]:placeholder:text-gray-400 [&_input]:text-sm [&_input]:w-full [&_input]:pb-0">
                    <ServiceAutocomplete
                      value={searchService}
                      onChange={setSearchService}
                      placeholder={t('search.selectService')}
                    />
                  </div>
                </div>
              </div>

              {/* 3.5. Business Name Input */}
              <div className="flex-1 relative min-w-[160px] lg:min-w-[180px] w-full md:w-[48%] lg:w-auto" style={{ zIndex: 10 }}>
                <div className="bg-white rounded-xl shadow-sm relative w-full border border-gray-100" style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <div className="h-12 flex items-center">
                    <Input
                      type="text"
                      value={searchBusinessName}
                      onChange={(e) => setSearchBusinessName(e.target.value)}
                      placeholder={t('search.businessName') || 'Business Name'}
                      className="w-full h-full border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none rounded-xl text-sm px-4 text-gray-700 placeholder:text-gray-400"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Select Price Range Dropdown */}
              <div className="flex-1 relative min-w-[150px] lg:min-w-[170px] w-full md:w-[48%] lg:w-auto" style={{ zIndex: 5 }}>
                <div className="bg-white rounded-xl shadow-sm relative w-full border border-gray-100" style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                  <div className="h-12 flex items-center w-full">
                    <PriceRangePicker
                      value={searchPriceRange}
                      onChange={setSearchPriceRange}
                      placeholder={t('search.selectPriceRange')}
                    />
                  </div>
                </div>
              </div>

              {/* 5. SEARCH Button */}
              <Button
                type="submit"
                className="h-12 px-6 rounded-xl shadow-sm flex items-center justify-center gap-2 font-semibold text-white uppercase whitespace-nowrap w-full lg:w-auto min-w-[140px] text-sm md:text-base transition-all duration-200"
                style={{ backgroundColor: '#FF63E9', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
              >
                <Search className="h-5 w-5 flex-shrink-0" />
                <span>{t('search.search')}</span>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  ), [
    searchLocationDisplay,
    searchDate,
    searchService,
    searchBusinessName,
    searchPriceRange,
    searchDistance,
    showDistanceDropdown,
    showFilterMenu,
    distanceOptions,
    handleSearch,
    handleLocationInputChange,
    handleAddressSelect,
    setSearchDate,
    setSearchService,
    setSearchBusinessName,
    setSearchPriceRange,
    setSearchDistance,
    setShowDistanceDropdown,
    setShowFilterMenu,
    getActiveFiltersCount,
    t
  ]);

  return (
    <div className="min-h-screen bg-white">
      {/* Modern Search Header - Matching Image Design */}
      {searchForm}

      {/* Filter Panel */}
      {showFilterMenu && (
        <div className="relative bg-white/95 backdrop-blur-md border-b border-gray-200/30 shadow-lg z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <div className="bg-white/98 backdrop-blur-md rounded-3xl shadow-2xl border border-gray-200/50 p-8 animate-in fade-in-0 slide-in-from-top-2 duration-300 relative z-50">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Sort By */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800 flex items-center">
                    <SlidersHorizontal className="w-4 h-4 mr-2 text-purple-500" />
                    Sort by
                  </h3>
                  <div className="space-y-2">
                    {[
                      { value: 'relevance', label: 'Most Relevant' },
                      { value: 'rating', label: 'Highest Rated' },
                      { value: 'price-low', label: 'Price: Low to High' },
                      { value: 'price-high', label: 'Price: High to Low' },
                      { value: 'newest', label: 'Newest First' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleFilterChange('sortBy', option.value)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200 flex items-center justify-between ${filters.sortBy === option.value
                          ? 'bg-pink-100 text-pink-700 border border-pink-200'
                          : 'hover:bg-gray-100 text-gray-700 border border-transparent'
                          }`}
                      >
                        <span className="font-medium">{option.label}</span>
                        {filters.sortBy === option.value && <Check className="w-4 h-4 text-pink-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rating Filter */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800 flex items-center">
                    <Star className="w-4 h-4 mr-2 text-yellow-500" />
                    Rating
                  </h3>
                  <div className="space-y-2">
                    {[
                      { value: '4.5+', label: '4.5+ Stars' },
                      { value: '4.0+', label: '4.0+ Stars' },
                      { value: '3.5+', label: '3.5+ Stars' },
                      { value: '3.0+', label: '3.0+ Stars' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleFilterChange('rating', option.value)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200 flex items-center justify-between ${filters.rating === option.value
                          ? 'bg-pink-100 text-pink-700 border border-pink-200'
                          : 'hover:bg-gray-100 text-gray-700 border border-transparent'
                          }`}
                      >
                        <span className="font-medium">{option.label}</span>
                        {filters.rating === option.value && <Check className="w-4 h-4 text-pink-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration Filter */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800 flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-blue-500" />
                    Duration
                  </h3>
                  <div className="space-y-2">
                    {[
                      { value: '30min', label: '30 minutes' },
                      { value: '60min', label: '1 hour' },
                      { value: '90min', label: '1.5 hours' },
                      { value: '120min', label: '2+ hours' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleFilterChange('duration', option.value)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200 flex items-center justify-between ${filters.duration === option.value
                          ? 'bg-pink-100 text-pink-700 border border-pink-200'
                          : 'hover:bg-gray-100 text-gray-700 border border-transparent'
                          }`}
                      >
                        <span className="font-medium">{option.label}</span>
                        {filters.duration === option.value && <Check className="w-4 h-4 text-pink-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Distance Filter */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800 flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-green-500" />
                    Distance
                  </h3>
                  <div className="space-y-2">
                    {[
                      { value: '5km', label: 'Within 5 km' },
                      { value: '10km', label: 'Within 10 km' },
                      { value: '25km', label: 'Within 25 km' },
                      { value: '50km', label: 'Within 50 km' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleFilterChange('distance', option.value)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200 flex items-center justify-between ${filters.distance === option.value
                          ? 'bg-pink-100 text-pink-700 border border-pink-200'
                          : 'hover:bg-gray-100 text-gray-700 border border-transparent'
                          }`}
                      >
                        <span className="font-medium">{option.label}</span>
                        {filters.distance === option.value && <Check className="w-4 h-4 text-pink-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Service Type Filter */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800 flex items-center">
                    <Home className="w-4 h-4 mr-2 text-emerald-500" />
                    Service Type
                  </h3>
                  <div className="space-y-2">
                    {[
                      { value: 'home', label: 'Home Service Only' },
                      { value: 'salon', label: 'Salon Service Only' },
                      { value: 'both', label: 'Both Available' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleFilterChange('homeService', option.value)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200 flex items-center justify-between ${filters.homeService === option.value
                          ? 'bg-pink-100 text-pink-700 border border-pink-200'
                          : 'hover:bg-gray-100 text-gray-700 border border-transparent'
                          }`}
                      >
                        <span className="font-medium">{option.label}</span>
                        {filters.homeService === option.value && <Check className="w-4 h-4 text-pink-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range Filter */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-800 flex items-center">
                    <span className="text-lg mr-2">💰</span>
                    Price Range
                  </h3>
                  <div className="space-y-2">
                    {[
                      { value: '0-50', label: 'Under $50' },
                      { value: '50-100', label: '$50 - $100' },
                      { value: '100-200', label: '$100 - $200' },
                      { value: '200-300', label: '$200 - $300' },
                      { value: '300-500', label: '$300 - $500' },
                      { value: '500-', label: '$500+' }
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleFilterChange('priceRange', option.value)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200 flex items-center justify-between ${filters.priceRange === option.value
                          ? 'bg-pink-100 text-pink-700 border border-pink-200'
                          : 'hover:bg-gray-100 text-gray-700 border border-transparent'
                          }`}
                      >
                        <span className="font-medium">{option.label}</span>
                        {filters.priceRange === option.value && <Check className="w-4 h-4 text-pink-600" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clear Filters Button */}
              {getActiveFiltersCount() > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-200 flex justify-center">
                  <Button
                    variant="outline"
                    onClick={clearAllFilters}
                    className="bg-white border-2 border-red-200 hover:border-red-300 hover:bg-red-50 transition-all duration-300 rounded-xl px-6 py-2"
                  >
                    <X className="w-4 h-4 mr-2 text-red-500" />
                    <span className="font-medium text-red-600">Clear All Filters</span>
                    <span className="ml-2 text-xs bg-red-200 text-red-700 px-2 py-1 rounded-full font-semibold">
                      {getActiveFiltersCount()}
                    </span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="relative py-4 sm:py-5 md:py-6 lg:py-8 bg-white z-10">
        <div className="max-w-7xl mx-auto px-2 sm:px-3 md:px-4 lg:px-6">
          <div className="text-center mb-3 sm:mb-4 md:mb-5 lg:mb-6">
            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-2 sm:mb-2.5 md:mb-3 tracking-tight px-2 sm:px-0">
              <span className="text-gray-900">{t('search.resultsFor')} </span>
              <span className="text-[#FF63E9] break-words">"{urlParams.get('service') || t('search.allServices')}"</span>
            </h1>
            <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-600 font-bold px-2 sm:px-0">
              {pagination.totalCount} {t('search.professionalServicesAvailable')} {urlParams.get('city') || t('search.yourArea')}
            </p>
          </div>

        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 relative z-10">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader size="lg" text={t('search.loading')} />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Search Failed</h2>
              <p className="text-gray-600 mb-6">We couldn't load the search results. Please try again.</p>
              <Button onClick={() => navigate('/')} className="bg-brand-button hover:bg-brand-button/90 text-white">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-12 h-12 text-gray-400" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('search.noServicesFound')}</h2>
              <p className="text-lg text-gray-600 mb-8">
                {t('search.noServicesMessage')}
              </p>
              <Button
                onClick={() => navigate('/')}
                className="bg-brand-button hover:bg-brand-button/90 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                {t('search.backToHome')}
              </Button>
            </div>
          </div>
        ) : (
          <div ref={servicesContainerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((result) => {
              // Convert SearchResult to ServiceCardData format
              const serviceCardData: ServiceCardData = {
                serviceId: result.serviceId,
                serviceName: result.serviceName,
                price: result.price,
                duration: result.duration,
                isActive: true,
                isOnPromotion: result.isOnPromotion,
                promoDiscountType: result.promoDiscountType,
                promoDiscountValue: result.promoDiscountValue,
                promoDescription: result.promoDescription,
                promoEndDate: result.promoEndDate,
                professional: {
                  id: result.professional.id,
                  name: result.professional.name,
                  avatar: result.professional.avatar,
                  tagline: result.professional.tagline,
                  specialties: result.professional.specialties,
                  rating: result.professional.rating,
                  reviewCount: result.professional.reviewCount,
                  bookedCount: result.professional.bookedCount,
                  location: result.professional.location,
                  homeService: result.professional.homeService,
                  serviceLocationOptions: result.professional.serviceLocationOptions || (result as any).serviceLocationOptions,
                  availableSlots: result.professional.availableSlots,
                  serviceImages: result.professional.serviceImages,
                  plan: result.professional.plan,
                },
              };

              return (
                <ServiceCard
                  key={result.serviceId}
                  service={serviceCardData}
                  isFavorite={favorites.has(result.serviceId)}
                  onToggleFavorite={handleToggleFavorite}
                  onBookClick={(professionalId, serviceId) => {
                    if (canBook) {
                      navigate(`/booking/${professionalId}/${serviceId}`);
                    } else if (!isAuthenticated) {
                      handleBookClick(professionalId, serviceId);
                    } else if (isProfessional) {
                      navigate('/dashboard');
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

        {/* Pagination Controls */}
        {pagination.totalPages > 1 && (
          <div className="mt-12 flex flex-col items-center justify-center gap-4 px-4">
            <div className="flex items-center gap-1 sm:gap-2 w-full max-w-full overflow-x-auto pb-2 sm:pb-0">
              <Button
                variant="outline"
                onClick={() => {
                  const params = new URLSearchParams(urlParams);
                  params.set('page', (pagination.currentPage - 1).toString());
                  navigate(`/search?${params.toString()}`);
                }}
                disabled={!pagination.hasPrev}
                className="rounded border border-gray-300 text-gray-800 hover:opacity-80 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm flex-shrink-0"
                style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}
              >
                <span className="hidden sm:inline">{t('search.previous')}</span>
                <span className="sm:hidden">{t('search.previousShort')}</span>
              </Button>

              {/* Mobile: Show fewer pages, Desktop: Show more */}
              <div className="hidden sm:flex items-center gap-1 flex-1 justify-center min-w-0">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.currentPage >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = pagination.currentPage - 2 + i;
                  }

                  const isActive = pagination.currentPage === pageNum;

                  return (
                    <Button
                      key={pageNum}
                      variant={isActive ? "default" : "outline"}
                      onClick={() => {
                        const params = new URLSearchParams(urlParams);
                        params.set('page', pageNum.toString());
                        navigate(`/search?${params.toString()}`);
                      }}
                      className="transition-all duration-300 flex-shrink-0 w-10 h-10 p-0 text-sm"
                      style={{
                        borderRadius: '4px',
                        ...(isActive ? {
                          backgroundColor: '#FF63E9',
                          border: 'none',
                          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                          color: 'white'
                        } : {
                          backgroundColor: 'rgba(255, 99, 233, 0.2)',
                          border: '1px solid #D1D5DB',
                          color: '#1F2937'
                        })
                      }}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              {/* Mobile: Show only 3 pages */}
              <div className="flex sm:hidden items-center gap-0.5 flex-1 justify-center min-w-0">
                {(() => {
                  const pagesToShow = Math.min(3, pagination.totalPages);
                  return Array.from({ length: pagesToShow }, (_, i) => {
                    let pageNum;
                    if (pagination.totalPages <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.currentPage <= 2) {
                      pageNum = i + 1;
                    } else if (pagination.currentPage >= pagination.totalPages - 1) {
                      pageNum = pagination.totalPages - 2 + i;
                    } else {
                      pageNum = pagination.currentPage - 1 + i;
                    }

                    const isActive = pagination.currentPage === pageNum;

                    return (
                      <Button
                        key={pageNum}
                        variant={isActive ? "default" : "outline"}
                        onClick={() => {
                          const params = new URLSearchParams(urlParams);
                          params.set('page', pageNum.toString());
                          navigate(`/search?${params.toString()}`);
                        }}
                        className="transition-all duration-300 flex-shrink-0 w-8 h-8 p-0 text-xs"
                        style={{
                          borderRadius: '4px',
                          ...(isActive ? {
                            backgroundColor: '#FF63E9',
                            border: 'none',
                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                            color: 'white'
                          } : {
                            backgroundColor: '#F5E6FF',
                            border: '1px solid #D1D5DB',
                            color: '#1F2937'
                          })
                        }}
                      >
                        {pageNum}
                      </Button>
                    );
                  });
                })()}
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  const params = new URLSearchParams(urlParams);
                  params.set('page', (pagination.currentPage + 1).toString());
                  navigate(`/search?${params.toString()}`);
                }}
                disabled={!pagination.hasNext}
                className="rounded border border-gray-300 text-gray-800 hover:opacity-80 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm flex-shrink-0"
                style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}
              >
                {t('search.next')}
              </Button>
            </div>

            <p className="text-xs sm:text-sm text-gray-500 text-center px-4">
              {pagination.totalCount > 0 ? (
                <>Showing {((pagination.currentPage - 1) * pagination.limit) + 1} to {Math.min((pagination.currentPage - 1) * pagination.limit + services.length, pagination.totalCount)} of {pagination.totalCount} results</>
              ) : (
                <>No results found</>
              )}
            </p>
          </div>
        )}
      </main>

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

      <Footer />
    </div>
  );
}