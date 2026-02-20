import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useParams } from 'wouter';
import { useSelector } from 'react-redux';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, PlusIcon, ChevronLeftIcon, ChevronRightIcon, CheckIcon, X, Loader2, AlertTriangle, Info, Trash2, ShieldCheck, Square, DollarSign } from 'lucide-react';
import Loader from '@/components/Loader';
import { AddressAutocomplete, AddressDetails } from '@/components/AddressAutocomplete';
import bookingApi from '../api/bookingApi';
// @ts-ignore
import apiClient from '../api/apiClient.js';
import { checkServiceRadius, checkServiceRadiusWithGoogleMaps } from '@/utils/distanceUtils';
import { calculateTravelFee, TravelFeeCalculation } from '@/utils/travelFeeUtils';
import HeartIcon from '@/components/HeartIcon';
// @ts-ignore
import favoritesApi from '@/api/favoritesApi';
import { calculatePaymentBreakdown, formatPaymentDisplay, calculateDiscountedPrice, isPromotionActive } from '../utils/paymentCalculation';
import BookingSummary from '../components/BookingSummary';
import referralApi from '../api/referralApi';
// @ts-ignore
import loyaltyApi from '../api/loyaltyApi';
import { formatDateInTimezone, formatTimeInTimezone, getBrowserTimezone } from '../utils/timeUtils';
import { useLanguage } from '@/contexts/LanguageContext';
import { translateServiceName, translateVariation, translateServiceDisplayName } from '@/utils/serviceTranslations';

// --- INTERFACE DEFINITIONS ---
interface Service {
  _id: string;
  price: number;
  duration: number;
  serviceDefinition: { name: string };
  variationName?: string;
  products?: Product[];
  image?: { url: string };
  images?: { url: string }[];
  // Promotion fields
  isOnPromotion?: boolean;
  promoDiscountType?: 'percentage' | 'fixed';
  promoDiscountValue?: number;
  promoDescription?: string;
  promoEndDate?: string;
}
interface Product { _id: string; name: string; price: number; image?: { url: string }; description?: string; quantityAvailable?: number; }
interface Professional {
  _id: string;
  name: string;
  avatar: string;
  plan?: 'free' | 'pro' | 'promo' | string; // Professional plan (free, pro, promo)
  products?: Product[];
  tagline?: string[];
  serviceRadius?: number;
  coordinates?: [number, number] | { type: 'Point'; coordinates: [number, number] }; // Can be array or GeoJSON Point
  businessAddress?: {
    address: string;
    city: string;
    province: string;
    postalCode: string;
    coordinates?: { type: 'Point'; coordinates: [number, number] };
  };
  homeAddress?: {
    address: string;
    city: string;
    province: string;
    postalCode: string;
  };
}
interface AvailabilityDay { isAvailable: boolean; timeSlots: { startTime: string; endTime: string }[]; }

export default function Booking() {
  const [, navigate] = useLocation();
  const params = useParams();
  const { user, isAuthenticated } = useSelector((state: any) => state.auth);
  const { t, language } = useLanguage();

  // --- STATE MANAGEMENT ---
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendPaymentData, setBackendPaymentData] = useState<any>(null);
  const [showProcessingFeeBreakdown, setShowProcessingFeeBreakdown] = useState(false);
  const [referralDiscount, setReferralDiscount] = useState<{ eligible: boolean; discountAmount: number; referrerName: string | null } | null>(null);
  const [loyaltyDiscount, setLoyaltyDiscount] = useState<{ eligible: boolean; discountAmount: number; rewardDescription?: string } | null>(null);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [walletCreditToApply, setWalletCreditToApply] = useState<number | null>(null); // null = not set, 0 = don't apply, >0 = apply this amount

  // Simulate backend payment calculation for display purposes
  const simulateBackendPaymentCalculation = () => {
    if (selectedPaymentMethod === 'cash' || selectedPaymentMethod === 'interac') {
      // This is a simplified version of the backend logic for display
      // The actual calculation will be done by the backend
      // IMPORTANT: Apply loyalty discount to service total first, then calculate deposit
      const loyaltyDiscountAmount = loyaltyDiscount?.discountAmount || 0;
      const discountedServiceAmount = Math.max(0, serviceTotal - loyaltyDiscountAmount);
      const isProPlan = professional?.plan === 'pro' || professional?.plan === 'promo';

      let depositAmount = 0;
      let message = '';
      let commissionAmount = 0;
      let professionalAmount = 0;
      const MIN_DEPOSIT = 0.50; // Minimum deposit to cover processing fees

      if (isProPlan) {
        // pro plan: Fixed deposit amounts based on service + product + travel fee total
        // Travel fee commission is NOT included in deposit, but will be deducted at transfer
        // Use discounted service amount for calculation
        const totalServiceFee = discountedServiceAmount + productTotal + travelFee;
        let tierDeposit = 0;
        if (totalServiceFee < 150) {
          tierDeposit = 10.00;
        } else if (totalServiceFee < 500) {
          tierDeposit = 20.00;
        } else {
          tierDeposit = 50.00;
        }

        // Travel commission calculated for reference only (not added to deposit)
        const travelCommission = travelFee * 0.10;
        // Ensure minimum deposit
        const baseDeposit = Math.max(MIN_DEPOSIT, tierDeposit);

        // Add Stripe fee to deposit
        const estimatedStripeFee = Math.round(((baseDeposit) * 0.029 + 0.30) * 100) / 100;
        depositAmount = Math.round((baseDeposit + estimatedStripeFee) * 100) / 100;

        // Calculate remaining balance after discount
        const totalAfterDiscount = (serviceTotal - loyaltyDiscountAmount) + productTotal + travelFee;
        professionalAmount = Math.max(0, totalAfterDiscount - baseDeposit);
        message = `pro Member Deposit (includes processing fees). Pay remaining $${professionalAmount.toFixed(2)} for services + $${productTotal.toFixed(2)} for products directly to professional.`;

        // For pro plan cash/interac, show the deposit amount with fees breakdown
        return {
          amount: depositAmount,
          baseDeposit: baseDeposit,
          stripeFee: estimatedStripeFee,
          taxes: 0, // No tax estimation - Stripe will handle at checkout
          commissionAmount: 0, // Pro plan has no commission on service
          professionalAmount: professionalAmount,
          isDepositOnly: true,
          message: message
        };
      } else {
        // Free plan: Deposit covers commission: 10% of service + 10% of travel fee
        // Use discounted service amount for commission calculation
        const serviceCommission = discountedServiceAmount * 0.10; // 10% of discounted service
        const travelCommission = travelFee * 0.10; // 10% of travel fee
        // Ensure minimum deposit
        const baseDeposit = Math.max(MIN_DEPOSIT, serviceCommission + travelCommission);

        // Stripe fee is calculated on the deposit amount (what client is paying)
        const estimatedStripeFee = Math.round((baseDeposit * 0.029 + 0.30) * 100) / 100;
        depositAmount = Math.round((baseDeposit + estimatedStripeFee) * 100) / 100;

        // Commission calculation for reference
        commissionAmount = serviceCommission + travelCommission;
        // Calculate remaining balance after discount
        const totalAfterDiscount = (serviceTotal - loyaltyDiscountAmount) + travelFee;
        professionalAmount = Math.max(0, totalAfterDiscount - baseDeposit);

        message = `This deposit covers the reservation and commission fees (10% of service + 10% of travel). The remaining balance is to be paid directly to your beauty professional.`;

        // For cash/interac, show the deposit amount with fees breakdown
        return {
          amount: depositAmount,
          baseDeposit: baseDeposit,
          stripeFee: Math.round(estimatedStripeFee * 100) / 100,
          taxes: 0, // No tax estimation - Stripe will handle at checkout
          commissionAmount: commissionAmount,
          professionalAmount: professionalAmount,
          isDepositOnly: true,
          message: message
        };
      }
    }
    return null;
  };

  // --- VALIDATION CHECKS ---
  const isProfessional = user?.activeRole === 'professional';
  const isSelfBooking = user?._id === params.professionalId;
  const canBook = isAuthenticated && !isProfessional && !isSelfBooking;

  // Data from API
  const [professional, setProfessional] = useState<Professional | null>(null);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [availability, setAvailability] = useState<Record<string, AvailabilityDay>>({});
  const [locationOptions, setLocationOptions] = useState<'home' | 'salon' | 'professional_home' | 'both'>('salon');
  const [serviceLocationOptions, setServiceLocationOptions] = useState<string[]>(['client_comes_salon']);
  const [availablePaymentMethods, setAvailablePaymentMethods] = useState<string[]>([]);

  // User Selections
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Array<{ product: Product; quantity: number }>>([]);
  const [interestedInProducts, setInterestedInProducts] = useState<boolean | null>(null); // null = not asked, true/false = answered
  const [appointmentLocation, setAppointmentLocation] = useState<'home' | 'salon' | 'professional_home' | null>(null);
  const [clientAddress, setClientAddress] = useState('');
  const [clientCoordinates, setClientCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [radiusValidation, setRadiusValidation] = useState<{ isValid: boolean; distance?: number; message?: string | null } | null>(null);
  const [professionalAddress, setProfessionalAddress] = useState('');
  const [travelFeeCalculation, setTravelFeeCalculation] = useState<TravelFeeCalculation | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });
  const [selectedTime, setSelectedTime] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);

  // Billing address for tax calculation (only needed for card payments)
  const [billingAddress, setBillingAddress] = useState({
    line1: '',
    line2: '',
    city: '',
    state: 'ON', // Default to Ontario
    postal_code: '',
    country: 'CA'
  });


  // UI State
  const [showAddServices, setShowAddServices] = useState(false);
  const [showValidationMessages, setShowValidationMessages] = useState(false);
  const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
  const [timeSlotConflict, setTimeSlotConflict] = useState<string | null>(null);

  // Favorites state
  const [isFavorite, setIsFavorite] = useState(false);
  const queryClient = useQueryClient();
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  // --- FAVORITES FUNCTIONALITY ---
  const toggleFavoriteMutation = useMutation({
    mutationFn: (serviceId: string) => favoritesApi.toggleFavorite(serviceId),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      setIsFavorite(data.data.isFavorite);
    },
    onError: (error: any) => {
      console.error('Error toggling favorite:', error);
    },
  });

  // Check if service is in favorites
  const { data: favoriteStatus } = useQuery({
    queryKey: ['favoriteStatus', params.serviceId],
    queryFn: () => favoritesApi.checkFavoriteStatus(params.serviceId!),
    enabled: !!params.serviceId && isAuthenticated,
  });

  // Update favorite status when data is fetched
  useEffect(() => {
    if (favoriteStatus?.data?.data) {
      setIsFavorite(favoriteStatus.data.data.isFavorite);
    }
  }, [favoriteStatus]);

  const handleToggleFavorite = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (params.serviceId) {
      toggleFavoriteMutation.mutate(params.serviceId);
    }
  };

  // --- DATA FETCHING ---
  const loadBookingData = async () => {
    const professionalId = params.professionalId;
    const preselectedServiceId = params.serviceId;
    if (!professionalId) { setError(t('notifications.professionalIdRequired')); setIsLoading(false); return; }

    // Check if user can book (validation)
    if (!canBook) {
      if (!isAuthenticated) {
        setError(t('notifications.pleaseLogInMessage'));
      } else if (isProfessional) {
        setError(t('notifications.professionalsCannotBook'));
      } else if (isSelfBooking) {
        setError(t('notifications.cannotBookOwnServices'));
      }
      setIsLoading(false);
      return;
    }

    try {
      const response = await bookingApi.getBookingData(professionalId);
      const data = response.data.data;

      console.log('👤 Professional data loaded:', {
        professional: data.professional,
        hasCoordinates: !!data.professional?.coordinates,
        coordinates: data.professional?.coordinates,
        serviceRadius: data.professional?.serviceRadius,
        serviceLocationOptions: data.serviceLocationOptions,
        plan: data.professional?.plan,
        products: data.professional?.products,
        productsCount: data.professional?.products?.length || 0,
        isProPlan: data.professional?.plan === 'pro' || data.professional?.plan === 'promo'
      });

      // Merge products from root level if they exist and ensure proper structure
      const products = data.professional?.products || data.products || [];
      console.log('🔍 Products from API:', {
        productsCount: products.length,
        products: products,
        plan: data.professional?.plan,
        isProPlan: data.professional?.plan === 'pro' || data.professional?.plan === 'promo'
      });

      const professionalData = {
        ...data.professional,
        products: Array.isArray(products) ? products : []
      };
      setProfessional(professionalData);

      setAllServices(data.servicesOffered || []);
      if (data.servicesOffered && data.servicesOffered.length > 0 && selectedServices.length === 0) {
        setSelectedServices([data.servicesOffered[0]]);
      }
      setLocationOptions(data.locationOptions || 'salon');
      setServiceLocationOptions(data.serviceLocationOptions || ['client_comes_salon']);

      // Debug API response structure
      console.log('🔍 API Response Structure:', {
        servicesCount: data.servicesOffered?.length || 0,
        firstService: data.servicesOffered?.[0],
        allServiceFields: data.servicesOffered?.[0] ? Object.keys(data.servicesOffered[0]) : []
      });

      // Debug specific service with promotion
      if (data.servicesOffered && data.servicesOffered.length > 0) {
        const serviceWithPromotion = data.servicesOffered.find((s: any) => s.isOnPromotion);
        if (serviceWithPromotion) {
          console.log('🔍 Service with promotion details:', {
            service: serviceWithPromotion,
            allFields: Object.keys(serviceWithPromotion),
            promotionFields: {
              isOnPromotion: serviceWithPromotion.isOnPromotion,
              promoDiscountType: serviceWithPromotion.promoDiscountType,
              promoDiscountValue: serviceWithPromotion.promoDiscountValue,
              promoEndDate: serviceWithPromotion.promoEndDate
            }
          });
        }
      }

      // Set available payment methods
      const paymentMethods = data.paymentMethods || ['card']; // Default to card if none specified
      setAvailablePaymentMethods(paymentMethods);
      // Set default payment method if available
      if (paymentMethods.length > 0 && !selectedPaymentMethod) {
        setSelectedPaymentMethod(paymentMethods[0]);
      }

      const availabilityMap = (data.availability || []).reduce((acc: any, day: any) => {
        acc[day.day.toLowerCase()] = { isAvailable: day.isAvailable, timeSlots: day.timeSlots };
        return acc;
      }, {});
      setAvailability(availabilityMap);
      if (preselectedServiceId) {
        const serviceToSelect = data.servicesOffered.find((s: Service) => s._id === preselectedServiceId);
        if (serviceToSelect) setSelectedServices([serviceToSelect]);
      }
    } catch (err) {
      console.error("Error loading booking data:", err);
      setError(t('notifications.failedToLoadBookingInfo'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBookingData();
  }, [params.professionalId, params.serviceId]);

  // Re-validate radius when location changes to 'home' and we have client coordinates
  useEffect(() => {
    const validateDistance = async () => {
      console.log('🔍 Distance validation check:', {
        appointmentLocation,
        hasClientCoordinates: !!clientCoordinates,
        clientCoordinates,
        hasProfessionalCoordinates: !!professional?.coordinates,
        professionalCoordinates: professional?.coordinates,
        hasBusinessAddress: !!professional?.businessAddress,
        businessAddress: professional?.businessAddress,
        hasServiceRadius: !!professional?.serviceRadius,
        serviceRadius: professional?.serviceRadius
      });

      if (appointmentLocation === 'home' && clientCoordinates && professional?.serviceRadius) {
        console.log('🔍 Raw professional business coordinates:', professional.coordinates);
        console.log('🔍 Business address:', professional.businessAddress);

        // Check if professional has coordinates
        if (!professional.coordinates) {
          console.error('❌ No business coordinates available for professional');
          setRadiusValidation({
            isValid: false,
            distance: 0,
            message: `⚠️ ${t('booking.professionalLocationCalculating')}`
          });

          // Retry loading professional data after 3 seconds
          setTimeout(() => {
            console.log('🔄 Retrying to load professional data...');
            loadBookingData();
          }, 3000);
          return;
        }

        // Handle different coordinate formats for business address
        let professionalCoords;
        if (professional.coordinates && typeof professional.coordinates === 'object' && 'type' in professional.coordinates && professional.coordinates.type === 'Point' && Array.isArray(professional.coordinates.coordinates) && professional.coordinates.coordinates.length >= 2) {
          // GeoJSON Point format: {type: 'Point', coordinates: [longitude, latitude]}
          professionalCoords = {
            lat: professional.coordinates.coordinates[1], // latitude
            lng: professional.coordinates.coordinates[0]  // longitude
          };
        } else if (Array.isArray(professional.coordinates) && professional.coordinates.length >= 2) {
          // Direct array format: [longitude, latitude] - this is what backend sends
          professionalCoords = {
            lat: Number(professional.coordinates[1]), // latitude
            lng: Number(professional.coordinates[0])  // longitude
          };
        } else if (professional.coordinates && typeof professional.coordinates === 'object' && 'lat' in professional.coordinates && 'lng' in professional.coordinates) {
          // Object format: {lat: number, lng: number}
          professionalCoords = {
            lat: Number(professional.coordinates.lat),
            lng: Number(professional.coordinates.lng)
          };
        } else {
          console.error('❌ Invalid business coordinates format:', professional.coordinates);
          setRadiusValidation({
            isValid: false,
            distance: 0,
            message: `❌ ${t('booking.professionalLocationInvalid')}`
          });
          return;
        }

        console.log('📍 Calculating distance between client home and professional business:', {
          clientCoords: clientCoordinates,
          professionalBusinessCoords: professionalCoords,
          serviceRadius: professional.serviceRadius,
          businessAddress: professional.businessAddress
        });

        console.log('📍 Coordinate validation:', {
          clientLatType: typeof clientCoordinates.lat,
          clientLngType: typeof clientCoordinates.lng,
          professionalLatType: typeof professionalCoords.lat,
          professionalLngType: typeof professionalCoords.lng,
          clientLatValue: clientCoordinates.lat,
          clientLngValue: clientCoordinates.lng,
          professionalLatValue: professionalCoords.lat,
          professionalLngValue: professionalCoords.lng
        });

        const validation = await checkServiceRadiusWithGoogleMaps(
          clientCoordinates,
          professionalCoords,
          professional.serviceRadius
        );

        console.log('📏 Distance validation result:', validation);

        setRadiusValidation({
          isValid: validation.isWithinRadius,
          distance: validation.distance,
          message: validation.isWithinRadius
            ? null // Don't show success message when within service area
            : `❌ ${t('booking.outsideServiceArea').replace('{distance}', validation.distance.toFixed(1)).replace('{maxRadius}', professional.serviceRadius.toString())}`
        });

        // Calculate travel fee if within service radius
        if (validation.isWithinRadius) {
          const travelFee = calculateTravelFee(validation.distance, appointmentLocation);
          console.log('💰 Travel fee calculated (useEffect):', travelFee);
          setTravelFeeCalculation(travelFee);
        } else {
          setTravelFeeCalculation(null);
        }
      } else if (appointmentLocation !== 'home') {
        setRadiusValidation(null);
        setTravelFeeCalculation(null);
      }
    };

    validateDistance();
  }, [appointmentLocation, clientCoordinates, professional?.coordinates, professional?.serviceRadius]);

  // Debug totalDuration changes
  const totalDuration = selectedServices.reduce((sum, service) => sum + service.duration, 0);
  useEffect(() => {
    console.log('totalDuration updated:', totalDuration, 'Selected services:', selectedServices.map(s => ({
      id: s._id,
      name: s.variationName || s.serviceDefinition.name,
      duration: s.duration
    })));

  }, [totalDuration, selectedServices]);

  // --- DERIVED STATE & HELPERS ---
  // Use centralized payment calculation functions

  const serviceTotal = selectedServices.reduce((sum, s) => sum + calculateDiscountedPrice(s), 0);
  const productTotal = selectedProducts.reduce((sum, p) => sum + (p.product.price * p.quantity), 0);
  const travelFee = travelFeeCalculation?.isValid ? travelFeeCalculation.totalTravelFee : 0;
  const baseTotal = serviceTotal + productTotal + travelFee;

  // Calculate tax rate based on billing address
  const calculateTaxRate = (address: any) => {
    if (!address || !address.state || !address.line1 || !address.city || !address.postal_code) {
      return 0.13; // Default to Ontario HST when address is incomplete
    }

    const state = address.state.toUpperCase();
    const country = (address.country || 'CA').toUpperCase();

    if (country === 'CA') {
      switch (state) {
        case 'ON': return 0.13; // HST
        case 'QC': return 0.14975; // GST + QST
        case 'BC': return 0.12; // GST + PST
        case 'AB': return 0.05; // GST only
        case 'MB': return 0.12; // GST + PST
        case 'SK': return 0.11; // GST + PST
        case 'NS': return 0.15; // HST
        case 'NB': return 0.15; // HST
        case 'NL': return 0.15; // HST
        case 'PE': return 0.15; // HST
        case 'YT': return 0.05; // GST only
        case 'NT': return 0.05; // GST only
        case 'NU': return 0.05; // GST only
        default: return 0.13; // Default to Ontario HST
      }
    }

    return 0.0; // No tax for other countries
  };

  // Calculate payment amounts using centralized calculation
  const calculatePaymentAmounts = () => {
    // If we have backend payment data, use it
    if (backendPaymentData) {
      return {
        baseTotal,
        baseDeposit: backendPaymentData.baseDeposit || backendPaymentData.depositAmount || 0,
        stripeFee: backendPaymentData.stripeFee || 0,
        taxes: backendPaymentData.taxes || 0,
        totalPrice: backendPaymentData.amount || baseTotal,
        depositAmount: backendPaymentData.depositAmount || 0, // Deprecated
        isCardPayment: selectedPaymentMethod === 'card',
        commissionAmount: backendPaymentData.commissionAmount || 0,
        professionalAmount: backendPaymentData.professionalAmount || 0,
        isDepositOnly: backendPaymentData.isDepositOnly || false,
        message: backendPaymentData.message || '',
        loyaltyDiscount: backendPaymentData.loyaltyDiscount || 0,
        referralDiscount: backendPaymentData.referralDiscount || 0,
        walletCredit: backendPaymentData.walletCredit || 0
      };
    }

    // Use centralized payment calculation
    const isProPlan = professional?.plan === 'pro' || professional?.plan === 'promo';

    // Calculate applicable wallet credit (only for card payments)
    // Use user-selected amount if set, otherwise calculate maximum applicable
    // IMPORTANT: Minimum subtotal must be $1 after wallet credit is applied
    let applicableWalletCredit = 0;
    if (selectedPaymentMethod === 'card' && walletBalance > 0) {
      // Calculate total including services, products, and travel fee
      const serviceAndProductTotal = serviceTotal + productTotal + travelFee;
      const totalAfterLoyalty = serviceAndProductTotal - (loyaltyDiscount?.discountAmount || 0);
      const totalAfterReferral = totalAfterLoyalty - (referralDiscount?.discountAmount || 0);

      // Maximum wallet credit that can be applied while maintaining $1 minimum subtotal
      // If totalAfterReferral is less than $1, no wallet credit can be applied
      const minSubtotal = 1.00;
      const maxApplicable = totalAfterReferral > minSubtotal
        ? Math.min(walletBalance, Math.max(0, totalAfterReferral - minSubtotal))
        : 0;

      // Use user-selected amount if set, otherwise use maximum
      if (walletCreditToApply !== null) {
        // User has made a selection - ensure it doesn't exceed max and maintains $1 minimum
        applicableWalletCredit = Math.min(walletCreditToApply, maxApplicable);
      } else {
        // Default to maximum applicable (user hasn't made a choice yet)
        applicableWalletCredit = maxApplicable;
      }
    }

    const paymentBreakdown = calculatePaymentBreakdown({
      services: selectedServices,
      products: selectedProducts.map(sp => ({ ...sp.product, quantity: sp.quantity })),
      travelFee,
      paymentMethod: selectedPaymentMethod,
      isProPlan,
      taxRate: 0, // Tax will be calculated by Stripe
      loyaltyDiscount: loyaltyDiscount?.discountAmount || 0,
      referralDiscount: referralDiscount?.discountAmount || 0,
      walletCredit: applicableWalletCredit // Show preview of wallet credit
    });

    return {
      baseTotal: paymentBreakdown.baseTotal,
      productTotal: paymentBreakdown.productTotal,
      baseDeposit: paymentBreakdown.baseDeposit,
      stripeFee: paymentBreakdown.stripeFee,
      taxes: paymentBreakdown.taxes,
      totalPrice: paymentBreakdown.totalPrice,
      depositAmount: paymentBreakdown.depositAmount, // Deprecated: kept for backwards compatibility
      isCardPayment: paymentBreakdown.isCardPayment,
      commissionAmount: paymentBreakdown.commissionAmount,
      professionalAmount: paymentBreakdown.professionalAmount,
      isDepositOnly: paymentBreakdown.isDepositOnly,
      message: paymentBreakdown.message,
      loyaltyDiscount: paymentBreakdown.loyaltyDiscount,
      referralDiscount: paymentBreakdown.referralDiscount,
      walletCredit: paymentBreakdown.walletCredit,
      totalAfterDiscounts: paymentBreakdown.totalAfterDiscounts
    };
  };

  const paymentAmounts = calculatePaymentAmounts();
  // For cash/interac payments, use the deposit amount for checkout
  // For card payments, use the full amount with fees and taxes
  const totalPrice = selectedPaymentMethod === 'card' ? paymentAmounts.totalPrice : (paymentAmounts as any).amount || paymentAmounts.totalPrice;

  // Fetch referral discount when booking total and payment method are available
  useEffect(() => {
    const fetchReferralDiscount = async () => {
      if (!isAuthenticated || !user || selectedPaymentMethod !== 'card' || baseTotal === 0) {
        setReferralDiscount(null);
        return;
      }

      try {
        const discountInfo = await referralApi.checkReferralDiscount(baseTotal, selectedPaymentMethod);
        setReferralDiscount(discountInfo);
      } catch (error) {
        console.error('Error fetching referral discount:', error);
        setReferralDiscount(null);
      }
    };

    fetchReferralDiscount();
  }, [isAuthenticated, user, selectedPaymentMethod, baseTotal]);

  // Fetch loyalty discount
  useEffect(() => {
    const fetchLoyaltyDiscount = async () => {
      if (!isAuthenticated || !user || !professional?._id || baseTotal === 0) {
        setLoyaltyDiscount(null);
        return;
      }

      try {
        const response = await loyaltyApi.getAvailableRewards(professional._id);
        if (response.data.data?.reward) {
          const reward = response.data.data.reward;

          // Calculate discount amount based on current booking total
          let discountAmount = 0;
          if (reward.rewardType === 'fixed_amount') {
            discountAmount = Math.min(reward.rewardValue, baseTotal);
          } else if (reward.rewardType === 'percentage') {
            discountAmount = (baseTotal * reward.rewardValue) / 100;
            discountAmount = Math.min(discountAmount, baseTotal);
          }

          // Round to 2 decimal places
          discountAmount = Math.round(discountAmount * 100) / 100;
          if (discountAmount > 0) {
            setLoyaltyDiscount({
              eligible: true,
              discountAmount: discountAmount,
              rewardDescription: reward.rewardDescription || (reward.rewardType === 'fixed_amount'
                ? `$${reward.rewardValue} off`
                : `${reward.rewardValue}% off`)
            });
          } else {
            setLoyaltyDiscount(null);
          }
        } else {
          setLoyaltyDiscount(null);
        }
      } catch (error) {
        console.error('Error fetching loyalty discount:', error);
        setLoyaltyDiscount(null);
      }
    };

    fetchLoyaltyDiscount();
  }, [isAuthenticated, user, professional?._id, baseTotal]);

  // Fetch wallet balance
  useEffect(() => {
    const fetchWalletBalance = async () => {
      if (!isAuthenticated || !user) {
        setWalletBalance(0);
        return;
      }

      try {
        const balance = await referralApi.getWalletBalance();
        setWalletBalance(balance || 0);
      } catch (error) {
        console.error('Error fetching wallet balance:', error);
        setWalletBalance(0);
      }
    };

    fetchWalletBalance();
  }, [isAuthenticated, user]);

  // Reset wallet credit selection when wallet balance becomes 0
  useEffect(() => {
    if (walletBalance === 0) {
      setWalletCreditToApply(null);
    }
  }, [walletBalance]);

  // Reset wallet credit when payment method changes to cash/interac (wallet only works for card)
  useEffect(() => {
    if (selectedPaymentMethod === 'cash' || selectedPaymentMethod === 'interac') {
      setWalletCreditToApply(null);
    }
  }, [selectedPaymentMethod]);

  // Debug travel fee calculation
  console.log('💰 Price calculation debug:', {
    appointmentLocation,
    travelFeeCalculation,
    travelFee,
    serviceTotal,
    productTotal,
    baseTotal,
    paymentAmounts,
    totalPrice,
    selectedPaymentMethod,
    clientAddress,
    clientCoordinates,
    radiusValidation,
    isHomeService: appointmentLocation === 'home',
    hasTravelFee: travelFee > 0
  });

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const parseDuration = (minutes: number): string => {
    if (!minutes) return 'N/A';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    let result = '';
    if (h > 0) result += `${h}h`;
    if (m > 0) result += ` ${m}min`;
    return result.trim();
  };

  const calendarDays = useMemo(() => {
    const dates = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    for (let i = 0; i < firstDayOfMonth; i++) {
      dates.push({ day: null, isPast: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      dates.push({ day, date, isPast: date < today });
    }
    return dates;
  }, [currentMonth, currentYear]);

  // Fetch availability slots for the selected date (includes both available and unavailable slots)
  const { data: availabilityData } = useQuery({
    queryKey: ['professionalAvailability', professional?._id, selectedDate?.toISOString().split('T')[0], totalDuration],
    queryFn: async () => {
      if (!professional?._id || !selectedDate || totalDuration === 0) return null;
      // Format date using local date components to avoid timezone issues
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      try {
        const response = await apiClient.get(`/bookings/availability/${professional._id}?date=${dateStr}&duration=${totalDuration}`);
        return response.data;
      } catch (error) {
        console.error('Error fetching availability:', error);
        return null;
      }
    },
    enabled: !!professional?._id && !!selectedDate && totalDuration > 0,
  });

  const timeSlots = useMemo(() => {
    console.log('Computing timeSlots. Selected Date:', selectedDate?.toDateString(), 'totalDuration:', totalDuration, 'selectedServices:', selectedServices.length);
    if (!selectedDate || selectedServices.length === 0 || totalDuration === 0) {
      console.log('No slots: No date, no services, or totalDuration is 0');
      return { Morning: [], Afternoon: [], Evening: [] };
    }

    const dayOfWeek = dayNames[selectedDate.getDay()].toLowerCase();
    const dayAvailability = availability[dayOfWeek];
    if (!dayAvailability || !dayAvailability.isAvailable) {
      console.log(`No slots: ${dayOfWeek} is not available`);
      return { Morning: [], Afternoon: [], Evening: [] };
    }

    // Get availability data from backend
    const availabilityResponse = availabilityData?.data;
    if (!availabilityResponse) {
      console.log('No availability data from backend');
      return { Morning: [], Afternoon: [], Evening: [] };
    }

    const availableTimeRanges = availabilityResponse.availableTimeRanges || [];
    const bookedTimes = availabilityResponse.bookedTimes || [];
    const blockedTimes = availabilityResponse.blockedTimes || [];
    const serviceDuration = availabilityResponse.serviceDuration || totalDuration;

    if (availableTimeRanges.length === 0) {
      console.log('No available time ranges');
      return { Morning: [], Afternoon: [], Evening: [] };
    }

    // Get user's current time
    const now = new Date();
    const clientTimezone = getBrowserTimezone();
    
    // Get the selected date components (local time)
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const day = selectedDate.getDate();

    // Generate slots from available time ranges
    const generatedSlots: Array<{ startTime: Date; endTime: Date; available: boolean }> = [];

    availableTimeRanges.forEach((range: { startTime: string; endTime: string }) => {
      // Parse time range (format: "HH:mm" in UTC)
      const [startHour, startMin] = range.startTime.split(':').map(Number);
      const [endHour, endMin] = range.endTime.split(':').map(Number);

      // Create UTC dates for the slot boundaries
      // Use UTC date components from the selected date
      const slotDayStart = new Date(Date.UTC(year, month, day, startHour, startMin, 0, 0));
      let slotDayEnd = new Date(Date.UTC(year, month, day, endHour, endMin, 0, 0));
      
      // Handle overnight shifts
      if (slotDayEnd.getTime() <= slotDayStart.getTime()) {
        slotDayEnd = new Date(slotDayEnd.getTime() + 24 * 60 * 60 * 1000);
      }

      // Generate 30-minute interval slots
      let currentTime = new Date(slotDayStart);
      while (currentTime.getTime() < slotDayEnd.getTime()) {
        const slotStart = new Date(currentTime);
        const slotEnd = new Date(slotStart.getTime() + serviceDuration * 60000);

        // Skip if service doesn't fit before end of time range
        if (slotEnd.getTime() > slotDayEnd.getTime()) {
          break;
        }

        // Check if slot is in the past (based on user's current time in their timezone)
        // Get the slot time in user's timezone
        const slotStartInUserTz = new Date(slotStart.toLocaleString('en-US', { timeZone: clientTimezone }));
        const nowInUserTz = new Date(now.toLocaleString('en-US', { timeZone: clientTimezone }));
        
        // Check if the slot is today and in the past
        const slotDateStr = slotStartInUserTz.toDateString();
        const nowDateStr = nowInUserTz.toDateString();
        const isToday = slotDateStr === nowDateStr;
        
        // Only skip slots that are in the past (no buffer)
        if (isToday && slotStart < now) {
          // Skip past slots
          currentTime = new Date(currentTime.getTime() + 30 * 60000);
          continue;
        }

        // Check if slot conflicts with booked times
        const hasBookingConflict = bookedTimes.some((booking: { startTime: string; endTime: string }) => {
          const bookingStart = new Date(booking.startTime);
          const bookingEnd = new Date(booking.endTime);
          return slotStart < bookingEnd && slotEnd > bookingStart;
        });

        // Check if slot conflicts with blocked times
        const hasBlockedConflict = blockedTimes.some((blocked: { startTime: string; endTime: string }) => {
          const blockedStart = new Date(blocked.startTime);
          const blockedEnd = new Date(blocked.endTime);
          return slotStart < blockedEnd && slotEnd > blockedStart;
        });

        const isAvailable = !hasBookingConflict && !hasBlockedConflict;

        generatedSlots.push({
          startTime: slotStart,
          endTime: slotEnd,
          available: isAvailable
        });

        // Move to next 30-minute slot
        currentTime = new Date(currentTime.getTime() + 30 * 60000);
      }
    });

    // Sort slots by start time
    generatedSlots.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());

    // Categorize slots by time of day
    const morning: Array<{ time: string; available: boolean }> = [];
    const afternoon: Array<{ time: string; available: boolean }> = [];
    const evening: Array<{ time: string; available: boolean }> = [];

    generatedSlots.forEach((slot) => {
      // Format the time in the client's browser timezone - use language-aware format
      const isFrench = typeof window !== 'undefined' && localStorage.getItem('tressmee_language') === 'fr';
      const locale = isFrench ? 'fr-CA' : 'en-US';
      const use24Hour = isFrench;
      const formattedSlot = new Intl.DateTimeFormat(locale, {
        timeZone: clientTimezone,
        hour: use24Hour ? '2-digit' : 'numeric',
        minute: '2-digit',
        hour12: !use24Hour
      }).format(slot.startTime);

      const slotData = { time: formattedSlot, available: slot.available };

      // Categorize based on client's local hour in their timezone
      const clientHour = parseInt(formatTimeInTimezone(slot.startTime, clientTimezone, {
        hour: 'numeric',
        hour12: false
      }));

      if (clientHour < 12) morning.push(slotData);
      else if (clientHour < 17) afternoon.push(slotData);
      else evening.push(slotData);
    });

    console.log('Generated slots from time ranges:', { Morning: morning.length, Afternoon: afternoon.length, Evening: evening.length });
    return { Morning: morning, Afternoon: afternoon, Evening: evening };
  }, [selectedDate, availability, totalDuration, selectedServices, dayNames, availabilityData]);

  const addService = (service: Service) => {
    setSelectedServices(s => {
      const newServices = [...s, service];
      return newServices;
    });
    setSelectedTime(''); // Reset selected time to force re-selection
    if (showValidationMessages) setShowValidationMessages(false);
  };

  const removeService = (serviceId: string) => {
    setSelectedServices(s => {
      const newServices = s.filter(s => s._id !== serviceId);
      console.log('Removed service ID:', serviceId, 'New totalDuration:', newServices.reduce((sum, s) => sum + s.duration, 0));
      return newServices;
    });
    setSelectedTime(''); // Reset selected time to force re-selection
  };

  // Product selection functions with quantity management
  const updateProductQuantity = (product: Product, quantity: number) => {
    if (quantity <= 0) {
      // Remove product if quantity is 0 or less
      setSelectedProducts(prev => prev.filter(p => p.product._id !== product._id));
      return;
    }

    const maxQuantity = product.quantityAvailable || 0;
    const clampedQuantity = Math.min(quantity, maxQuantity);

    setSelectedProducts(prev => {
      const existingIndex = prev.findIndex(p => p.product._id === product._id);
      if (existingIndex >= 0) {
        // Update quantity
        const updated = [...prev];
        updated[existingIndex] = { product, quantity: clampedQuantity };
        return updated;
      } else {
        // Add product with quantity
        return [...prev, { product, quantity: clampedQuantity }];
      }
    });
  };

  const getProductQuantity = (productId: string): number => {
    const selected = selectedProducts.find(p => p.product._id === productId);
    return selected ? selected.quantity : 0;
  };

  const isProductSelected = (productId: string) => {
    return selectedProducts.some(p => p.product._id === productId);
  };

  const handleMonthChange = (direction: 'next' | 'prev') => {
    const newDate = new Date(currentYear, currentMonth);
    newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    setCurrentMonth(newDate.getMonth());
    setCurrentYear(newDate.getFullYear());
    setSelectedTime(''); // Reset selected time when changing month
    console.log('Month changed to:', newDate.toLocaleString('default', { month: 'long', year: 'numeric' }));
  };

  const handleClientAddressSelect = async (details: AddressDetails) => {
    console.log('🏠 Client address selected:', details);
    console.log('🏠 Client coordinates received:', { lat: details.lat, lng: details.lng });
    console.log('🏠 Client coordinates types:', {
      latType: typeof details.lat,
      lngType: typeof details.lng,
      latValue: details.lat,
      lngValue: details.lng
    });

    // Ensure coordinates are numbers (Google Places API returns functions)
    const clientCoords = {
      lat: Number(details.lat),
      lng: Number(details.lng)
    };

    console.log('🏠 Processed client coordinates:', clientCoords);

    setClientAddress(details.fullAddress);
    setClientCoordinates(clientCoords);

    console.log('🔍 Address select validation check:', {
      hasProfessionalCoordinates: !!professional?.coordinates,
      professionalCoordinates: professional?.coordinates,
      hasServiceRadius: !!professional?.serviceRadius,
      serviceRadius: professional?.serviceRadius,
      appointmentLocation
    });

    // Validate radius if professional has coordinates and service radius
    if (professional?.serviceRadius && appointmentLocation === 'home') {
      console.log('🔍 Address select - Raw professional business coordinates:', professional.coordinates);
      console.log('🔍 Address select - Business address:', professional.businessAddress);

      // Check if professional has coordinates
      if (!professional.coordinates) {
        console.error('❌ Address select - No business coordinates available for professional');
        setRadiusValidation({
          isValid: false,
          distance: 0,
          message: `❌ ${t('booking.professionalLocationUnavailable')}`
        });
        return;
      }

      // Handle different coordinate formats for business address
      let professionalCoords;
      if (professional.coordinates && typeof professional.coordinates === 'object' && 'type' in professional.coordinates && professional.coordinates.type === 'Point' && Array.isArray(professional.coordinates.coordinates) && professional.coordinates.coordinates.length >= 2) {
        // GeoJSON Point format: {type: 'Point', coordinates: [longitude, latitude]}
        professionalCoords = {
          lat: professional.coordinates.coordinates[1], // latitude
          lng: professional.coordinates.coordinates[0]  // longitude
        };
      } else if (Array.isArray(professional.coordinates) && professional.coordinates.length >= 2) {
        // Direct array format: [longitude, latitude] - this is what backend sends
        professionalCoords = {
          lat: Number(professional.coordinates[1]), // latitude
          lng: Number(professional.coordinates[0])  // longitude
        };
      } else if (professional.coordinates && typeof professional.coordinates === 'object' && 'lat' in professional.coordinates && 'lng' in professional.coordinates) {
        // Object format: {lat: number, lng: number}
        professionalCoords = {
          lat: Number(professional.coordinates.lat),
          lng: Number(professional.coordinates.lng)
        };
      } else {
        console.error('❌ Address select - Invalid business coordinates format:', professional.coordinates);
        setRadiusValidation({
          isValid: false,
          distance: 0,
          message: '❌ Professional business location data is invalid'
        });
        return;
      }

      console.log('📍 Address select - Calculating distance between client home and professional business:', {
        clientCoords: clientCoords,
        professionalBusinessCoords: professionalCoords,
        serviceRadius: professional.serviceRadius,
        businessAddress: professional.businessAddress
      });

      const validation = await checkServiceRadiusWithGoogleMaps(
        clientCoords,
        professionalCoords,
        professional.serviceRadius
      );

      console.log('📏 Address select - Distance validation result:', validation);

      setRadiusValidation({
        isValid: validation.isWithinRadius,
        distance: validation.distance,
        message: validation.isWithinRadius
          ? null // Don't show success message when within service area
          : `❌ Outside service area (${validation.distance} km from business, max ${professional.serviceRadius} km)`
      });

      // Calculate travel fee if within service radius
      if (validation.isWithinRadius) {
        const travelFee = calculateTravelFee(validation.distance, appointmentLocation);
        console.log('💰 Travel fee calculated:', travelFee);
        setTravelFeeCalculation(travelFee);
      } else {
        setTravelFeeCalculation(null);
      }
    } else {
      console.log('❌ Address select - Validation skipped:', {
        reason: !professional?.coordinates ? 'No professional coordinates' :
          !professional?.serviceRadius ? 'No service radius' :
            appointmentLocation !== 'home' ? 'Not home appointment' : 'Unknown'
      });
      setRadiusValidation(null);
      setTravelFeeCalculation(null);
    }
  };

  // Check for booking conflicts when time is selected
  const checkTimeSlotConflicts = async (selectedDate: Date, selectedTime: string) => {
    if (!selectedDate || !selectedTime || !professional?._id) return;

    setIsCheckingConflicts(true);
    setTimeSlotConflict(null);

    try {
      // Parse the selectedTime (e.g., "2:34 PM")
      const [time, period] = selectedTime.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      const bookingStartTime = new Date(selectedDate);
      bookingStartTime.setHours(hours, minutes, 0, 0);
      const bookingEndTime = new Date(bookingStartTime.getTime() + totalDuration * 60000);

      const response = await bookingApi.checkConflicts({
        professionalId: professional._id,
        bookingStartTime: bookingStartTime.toISOString(),
        bookingEndTime: bookingEndTime.toISOString()
      });

      if (response.data.data.hasConflicts) {
        setTimeSlotConflict(t('booking.timeSlotBooked'));
        return false;
      } else {
        setTimeSlotConflict(null);
        return true;
      }
    } catch (error) {
      console.error('Error checking conflicts:', error);
      setTimeSlotConflict(t('booking.unableToVerify'));
      return false;
    } finally {
      setIsCheckingConflicts(false);
    }
  };

  const handleContinue = async () => {
    const isLocationValid = appointmentLocation === 'salon' ||
      (appointmentLocation === 'home' && clientAddress.trim() !== '' && radiusValidation?.isValid !== false) ||
      appointmentLocation === 'professional_home';

    // Stripe Checkout will handle billing address collection
    const isBookingComplete = selectedServices.length > 0 && isLocationValid && selectedDate && selectedTime && selectedPaymentMethod && agreedToPolicy;
    if (!isBookingComplete) {
      setShowValidationMessages(true);
      const firstError = document.querySelector('[data-error="true"]');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Check for conflicts before proceeding
    if (selectedDate && selectedTime) {
      const hasNoConflicts = await checkTimeSlotConflicts(selectedDate, selectedTime);
      if (!hasNoConflicts) {
        return; // Stop if there are conflicts
      }
    }
    setIsSaving(true);
    try {
      // Parse the selectedTime (e.g., "2:34 PM")
      const [time, period] = selectedTime.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      // Create date in local timezone
      // When sent via JSON, Date objects are automatically converted to UTC ISO strings
      // This ensures the time the user selected is correctly stored in UTC
      const localDate = new Date(selectedDate!);
      localDate.setHours(hours, minutes, 0, 0);

      // Create Date objects - they'll be automatically converted to UTC ISO strings when sent via JSON
      const bookingStartTime = new Date(localDate);
      const bookingEndTime = new Date(localDate.getTime() + totalDuration * 60000);

      console.log('🕐 Booking time conversion:', {
        selectedTime,
        localTime: localDate.toLocaleString(),
        localTimeISO: localDate.toISOString(),
        bookingStartTimeISO: bookingStartTime.toISOString(),
        localHours: hours,
        localMinutes: minutes,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      });
      // Collect all selected product IDs
      const allSelectedProductIds = selectedProducts.map(p => p.product._id);

      const payload = {
        professionalId: params.professionalId!,
        serviceIds: selectedServices.map(s => s._id),
        productIds: allSelectedProductIds,
        bookingStartTime,
        bookingEndTime,
        locationType: appointmentLocation,
        clientAddress: appointmentLocation === 'home' ? clientAddress : undefined,
        professionalAddress: appointmentLocation === 'professional_home' ? professional?.homeAddress?.address : undefined,
        specialInstructions,
        // totalPrice removed - backend calculates it server-side for consistency
        travelDistance: appointmentLocation === 'home' && travelFeeCalculation ? travelFeeCalculation.distance : undefined,
        paymentMethod: selectedPaymentMethod,
        billingAddress: selectedPaymentMethod === 'card' ? billingAddress : undefined,
        walletCreditToApply: walletCreditToApply, // Include wallet credit amount
        clientTimezone: getBrowserTimezone() // Pass browser timezone for notifications
      };
      console.log('Submitting booking:', payload);
      const response = await bookingApi.createBooking(payload);
      console.log('📝 Booking response:', response.data);

      // ALL payment methods use Stripe Checkout
      console.log('✅ Creating checkout session for payment method:', selectedPaymentMethod);

      // Store booking data for after payment
      const bookingData = {
        bookingId: response.data.data.booking._id,
        professionalId: professional?._id,
        professionalName: professional?.name,
        professionalPlan: professional?.plan || 'free', // Add professional plan
        services: selectedServices.map(service => ({
          ...service,
          priceAtBooking: calculateDiscountedPrice(service)
        })),
        totalPrice: response.data.data.payment.amount, // Use backend calculated amount
        baseTotal: response.data.data.payment.baseAmount,
        travelFee: travelFee,
        stripeFee: response.data.data.payment.stripeFee,
        taxes: response.data.data.payment.taxes,
        commissionAmount: response.data.data.payment.commissionAmount,
        professionalAmount: response.data.data.payment.professionalAmount,
        depositAmount: response.data.data.payment.depositAmount || 0, // Base deposit (before Stripe fee)
        isDepositOnly: response.data.data.payment.isDepositOnly || false,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        locationType: appointmentLocation,
        clientAddress: appointmentLocation === 'home' ? clientAddress : undefined,
        professionalAddress: appointmentLocation === 'professional_home' ? professional?.homeAddress?.address : undefined,
        specialInstructions: specialInstructions,
        paymentMethod: selectedPaymentMethod,
        billingAddress: billingAddress, // All payment methods need billing address for tax calculation
        status: 'pending_payment',
        paymentStatus: 'pending',
        fundsReleased: false
      };

      console.log('💾 Booking.tsx - Storing booking data in localStorage:', bookingData);
      localStorage.setItem('pendingBooking', JSON.stringify(bookingData));
      console.log('✅ Booking.tsx - Booking data stored successfully');

      // Create checkout session for ALL payment methods
      try {
        // Calculate proper end time
        const [time, period] = selectedTime.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (period === 'PM' && hours !== 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;

        const bookingStartTime = new Date(selectedDate!);
        bookingStartTime.setHours(hours, minutes, 0, 0);
        const bookingEndTime = new Date(bookingStartTime.getTime() + totalDuration * 60000);

        const productsArray = selectedProducts.map(sp => sp.product);
        const productQuantities = selectedProducts.map(sp => ({
          productId: sp.product._id,
          quantity: sp.quantity
        }));
        console.log('🔍 Products debug:', {
          selectedProducts,
          productsArray,
          productQuantities,
          bookingStartTime,
          bookingEndTime
        });

        // Calculate wallet credit to apply (for all payment methods)
        let walletCreditAmount = 0;
        if (walletBalance > 0) {
          const serviceAndProductTotal = serviceTotal + productTotal + travelFee;
          const totalAfterLoyalty = serviceAndProductTotal - (loyaltyDiscount?.discountAmount || 0);
          const totalAfterReferral = totalAfterLoyalty - (referralDiscount?.discountAmount || 0);
          const maxApplicable = Math.min(walletBalance, Math.max(0, totalAfterReferral));

          if (walletCreditToApply !== null) {
            walletCreditAmount = Math.min(walletCreditToApply, maxApplicable);
          } else {
            walletCreditAmount = maxApplicable; // Default to maximum if not set
          }
        }

        const checkoutPayload = {
          bookingId: response.data.data.booking._id,
          paymentMethod: selectedPaymentMethod,
          cancelUrl: window.location.href, // Send current page URL so user can go back
          walletCredit: walletCreditAmount, // Pass user-selected wallet credit amount
          bookingData: {
            professionalId: professional?._id,
            professionalName: professional?.name,
            services: selectedServices.map(service => ({
              ...service,
              priceAtBooking: calculateDiscountedPrice(service)
            })),
            products: productsArray,
            productQuantities: productQuantities,
            bookingStartTime: bookingStartTime,
            bookingEndTime: bookingEndTime,
            locationType: appointmentLocation,
            clientAddress: appointmentLocation === 'home' ? clientAddress : undefined,
            professionalAddress: appointmentLocation === 'professional_home' ? professional?.homeAddress?.address : undefined,
            specialInstructions: specialInstructions,
            // totalPrice removed - using backend calculated value from response
            totalPrice: response.data.data.payment.amount,
            travelDistance: appointmentLocation === 'home' && travelFeeCalculation ? travelFeeCalculation.distance : undefined
          }
        };

        console.log('🔍 Sending checkout payload:', checkoutPayload);

        const checkoutResponse = await apiClient.post('/checkout/create-session', checkoutPayload);

        console.log('✅ Checkout session created:', checkoutResponse.data.data);

        // Redirect to Stripe Checkout
        window.location.href = checkoutResponse.data.data.url;
      } catch (checkoutError) {
        console.error('❌ Error creating checkout session:', checkoutError);
        alert(t('payment.checkoutFailed'));
      }
    } catch (err) {
      alert(t('booking.createFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <Loader fullScreen size="lg" text={t('common.loading')} />;
  }
  if (error || !professional) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('booking.notAvailable')}</h2>
          <p className="text-gray-600 mb-6">{error || t('booking.couldNotLoad')}</p>
          <div className="space-y-3">
            {!isAuthenticated && (
              <Button
                onClick={() => navigate('/login')}
                className="w-full bg-[#FF63E9] hover:bg-[#E452E1] text-white"
              >
                {t('booking.loginToBook')}
              </Button>
            )}
            {isProfessional && (
              <Button
                onClick={() => navigate('/dashboard')}
                className="w-full bg-[#FF63E9] hover:bg-[#E452E1] text-white"
              >
                {t('booking.goToDashboard')}
              </Button>
            )}
            <Button
              onClick={() => navigate('/search')}
              variant="outline"
              className="w-full"
            >
              {t('booking.browseOthers')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  console.log('Rendering Booking component. selectedTime:', selectedTime, 'totalDuration:', totalDuration);

  const renderContent = () => (
    <div className="space-y-0" style={{ border: '1px solid rgba(0, 0, 0, 0.3)', borderRadius: '0.375rem', padding: '0.75rem sm:1rem md:1.5rem' }}>
      <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg" data-error={showValidationMessages && selectedServices.length === 0 ? "true" : undefined}>
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 pb-4 sm:pb-6" style={{ borderBottom: '1px solid rgba(0, 0, 0, 0.3)' }}>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{t('booking.selectServices')}</h2>
            {selectedServices.length > 0 && (
              <p className="text-xs sm:text-sm text-gray-500">{t('booking.followingAreYourSelectedServices')}</p>
            )}
          </div>
          <button 
            onClick={() => setShowAddServices(true)} 
            className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-white text-sm sm:text-base font-medium transition-all duration-200 hover:opacity-90 shadow-md w-full sm:w-auto"
            style={{ 
              background: 'linear-gradient(135deg, #FF63E9 0%, #E452E1 100%)'
            }}
          >
            <PlusIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{t('booking.addService')}</span>
          </button>
        </div>

        {/* Services List */}
        {selectedServices.length > 0 ? (
          <div className="space-y-3">
            {selectedServices.map(service => {
              const serviceImage = (service as any).image?.url || (service as any).images?.[0]?.url || '/placeholder-service.jpg';
              return (
                <div key={service._id} className="bg-white p-3 sm:p-4 rounded-md flex items-center gap-3 sm:gap-4" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}>
                  {/* Service Image */}
                  <div className="flex-shrink-0">
                    <img 
                      src={serviceImage} 
                      alt={translateServiceDisplayName(service.serviceDefinition.name, service.variationName, language)}
                      className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 object-cover rounded-md sm:rounded-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/placeholder-service.jpg';
                      }}
                    />
                  </div>
                  
                  {/* Service Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-sm sm:text-base mb-1">
                      {translateServiceDisplayName(service.serviceDefinition.name, service.variationName, language)}
                    </p>
                    {isPromotionActive(service) ? (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2">
                        <p className="text-gray-900 font-semibold text-xs sm:text-sm">$ {calculateDiscountedPrice(service).toFixed(2)}</p>
                        <p className="text-xs sm:text-sm text-gray-500 line-through">$ {service.price.toFixed(2)}</p>
                        </div>
                      ) : (
                      <p className="text-gray-900 font-semibold text-xs sm:text-sm">$ {service.price.toFixed(2)}</p>
                      )}
                    </div>
                  
                  {/* Delete Button */}
                  <button 
                    onClick={() => removeService(service._id)} 
                    className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 bg-gray-100 hover:bg-gray-200 rounded-md sm:rounded-lg flex items-center justify-center transition-colors"
                    aria-label="Remove service"
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-gray-600" />
            </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm mb-4">{t('booking.noServicesSelected') || 'No services selected yet'}</p>
          </div>
        )}
        {showValidationMessages && selectedServices.length === 0 && <p className="text-red-500 text-sm mt-2">{t('booking.selectAtLeastOne')}</p>}
      </div>

      {/* Global Products Section for Pro Plan Professionals */}
      {((professional?.plan === 'pro' || professional?.plan === 'promo') && Array.isArray(professional?.products) && professional.products.length > 0) && (
        <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">{t('booking.availableProducts')}</h2>

          {/* Show product selection */}
            <div className="space-y-4">
            <div className="mb-3">
                <p className="text-sm text-gray-600">Select the products you'd like to purchase:</p>
              </div>

              <div className="space-y-2">
                {professional.products.map(product => {
                  const quantity = getProductQuantity(product._id);
                  // If quantityAvailable is undefined/null, treat as unlimited stock (available)
                  // Only check stock if quantityAvailable is explicitly set (number >= 0)
                  const hasStockTracking = product.quantityAvailable !== undefined && product.quantityAvailable !== null;
                  const availableQuantity = hasStockTracking ? (product.quantityAvailable as number) : Infinity;
                  const isOutOfStock = hasStockTracking && availableQuantity === 0;
                  const maxQuantity = hasStockTracking ? Math.max(0, availableQuantity) : Infinity;

                  return (
                    <div
                      key={product._id}
                      className={`flex items-center justify-between p-3 rounded-lg transition-all ${quantity > 0
                        ? 'bg-pink-50'
                        : isOutOfStock
                          ? 'bg-gray-50 opacity-60'
                          : 'bg-white'
                        }`}
                      style={{
                        border: quantity > 0 
                          ? '1px solid #FF63E9'
                          : '1px solid rgba(0, 0, 0, 0.3)'
                      }}
                    >
                      <div className="flex items-center space-x-3 flex-1">
                        {product.image && (
                          <img
                            src={product.image?.url || '/beauty-salon.jpg'}
                            alt={product.name}
                            className="w-10 h-10 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{product.name}</p>
                          {product.description && (
                            <p className="text-xs text-gray-500">{product.description}</p>
                          )}
                          {isOutOfStock ? (
                            <p className="text-xs text-red-600 font-semibold mt-1">{t('booking.outOfStock')}</p>
                          ) : hasStockTracking ? (
                            <p className="text-xs text-gray-600 mt-1">{t('booking.unitsAvailable')}: {availableQuantity}</p>
                          ) : (
                            <p className="text-xs text-gray-600 mt-1">{t('common.available')}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right mr-3">
                          <p className="text-sm font-semibold text-gray-800">${product.price}</p>
                          {quantity > 0 && (
                            <p className="text-xs text-gray-600">{t('common.total')}: ${(product.price * quantity).toFixed(2)}</p>
                          )}
                        </div>
                        {!isOutOfStock && (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateProductQuantity(product, Math.max(0, quantity - 1));
                              }}
                              className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-pink-50 hover:border-[#FF63E9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              disabled={quantity <= 0}
                            >
                              <span className="text-gray-600">−</span>
                            </button>
                            <input
                              type="number"
                              min="0"
                              max={maxQuantity === Infinity ? undefined : maxQuantity}
                              value={quantity}
                              onChange={(e) => {
                                const newQuantity = parseInt(e.target.value) || 0;
                                const maxAllowed = maxQuantity === Infinity ? newQuantity : Math.min(maxQuantity, newQuantity);
                                updateProductQuantity(product, maxAllowed);
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="w-12 h-8 text-center border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FF63E9] focus:border-[#FF63E9] transition-colors"
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const newQuantity = maxQuantity === Infinity ? quantity + 1 : Math.min(maxQuantity, quantity + 1);
                                updateProductQuantity(product, newQuantity);
                              }}
                              className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-pink-50 hover:border-[#FF63E9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              disabled={maxQuantity !== Infinity && quantity >= maxQuantity}
                            >
                              <span className="text-gray-600">+</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedProducts.length > 0 && (
                <div className="mt-3 p-3 bg-pink-50 rounded-lg border border-pink-200">
                  <p className="text-xs text-pink-700">
                    💡 {t('booking.productsSelected').replace('{units}', selectedProducts.reduce((sum, p) => sum + p.quantity, 0).toString()).replace('{count}', selectedProducts.length.toString())}
                    {t('common.total')}: ${selectedProducts.reduce((sum, p) => sum + (p.product.price * p.quantity), 0).toFixed(2)}
                  </p>
                </div>
              )}
            </div>
            </div>
          )}
      <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg" data-error={showValidationMessages && !appointmentLocation ? "true" : undefined}>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">{t('booking.selectLocation') || 'Select Location'}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {serviceLocationOptions.includes('client_comes_salon') && (
            <label 
              className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-md sm:rounded-lg cursor-pointer transition-all ${appointmentLocation === 'salon' ? 'bg-pink-50' : 'bg-white'}`}
              style={{ border: appointmentLocation === 'salon' ? '1px solid #FF63E9' : '1px solid rgba(0, 0, 0, 0.3)' }}
            >
              <input
                type="radio"
                name="location"
                value="salon"
                checked={appointmentLocation === 'salon'}
                onChange={() => setAppointmentLocation('salon')}
                className="w-4 h-4 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] flex-shrink-0"
              />
              <div className="flex-1">
                <div className="font-medium text-sm sm:text-base text-gray-900">{t('booking.atSalon')}</div>
            </div>
            </label>
          )}
          {serviceLocationOptions.includes('travel_to_client') && (
            <label 
              className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-md sm:rounded-lg cursor-pointer transition-all ${appointmentLocation === 'home' ? 'bg-pink-50' : 'bg-white'}`}
              style={{ border: appointmentLocation === 'home' ? '1px solid #FF63E9' : '1px solid rgba(0, 0, 0, 0.3)' }}
            >
              <input
                type="radio"
                name="location"
                value="home"
                checked={appointmentLocation === 'home'}
                onChange={() => setAppointmentLocation('home')}
                className="w-4 h-4 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] flex-shrink-0"
              />
              <div className="flex-1">
                <div className="font-medium text-sm sm:text-base text-gray-900">{t('booking.atMyAddress')}</div>
        </div>
            </label>
          )}
          {serviceLocationOptions.includes('client_comes_home') && (
            <label 
              className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-md sm:rounded-lg cursor-pointer transition-all ${appointmentLocation === 'professional_home' ? 'bg-pink-50' : 'bg-white'}`}
              style={{ border: appointmentLocation === 'professional_home' ? '1px solid #FF63E9' : '1px solid rgba(0, 0, 0, 0.3)' }}
            >
              <input
                type="radio"
                name="location"
                value="professional_home"
                checked={appointmentLocation === 'professional_home'}
                onChange={() => setAppointmentLocation('professional_home')}
                className="w-4 h-4 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] flex-shrink-0"
              />
              <div className="flex-1">
                <div className="font-medium text-sm sm:text-base text-gray-900">{t('booking.atProHome')}</div>
              </div>
            </label>
          )}
        </div>
        {appointmentLocation === 'home' && (
          <div className="mt-4">
            <label className="block text-sm font-medium">{t('booking.yourAddress')}</label>
            <style>{`
              .address-input-wrapper input {
                border: 1px solid rgba(0, 0, 0, 0.3) !important;
              }
              .address-input-wrapper input:hover {
                border: 1px solid rgba(0, 0, 0, 0.3) !important;
              }
              .address-input-wrapper input:focus {
                border: 1px solid rgba(0, 0, 0, 0.3) !important;
              }
            `}</style>
            <div className="address-input-wrapper">
            <AddressAutocomplete value={clientAddress} onChange={(v: string) => setClientAddress(v)} onAddressSelect={handleClientAddressSelect} />
            </div>
            {radiusValidation && radiusValidation.message && (
              <div className={`mt-2 p-3 rounded-lg text-sm ${radiusValidation.isValid
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
                }`}>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{radiusValidation.message}</span>
                </div>
                {professional?.serviceRadius && (
                  <div className="text-xs mt-1 opacity-75">
                    {t('booking.serviceRadius')}: {professional.serviceRadius} km
                  </div>
                )}
              </div>
            )}
            {/* Travel Fee Display */}
            {travelFeeCalculation && travelFeeCalculation.isValid && (
              <div className="mt-4 p-4 bg-pink-50 border border-pink-200 rounded-lg">
                <h4 className="text-sm font-semibold text-pink-800 mb-2">{t('booking.travelFee')}</h4>
                <div className="space-y-1 text-sm text-pink-700">

                  <div className="flex justify-between">
                    <span>{t('booking.distance')} (1-5km):</span>
                    <span>${travelFeeCalculation.baseFee} CAD</span>
                  </div>
                  {travelFeeCalculation.additionalFee > 0 && (
                    <div className="flex justify-between">
                      <span>{t('booking.additionalFee')} ({travelFeeCalculation.distance - 5} km × $1):</span>
                      <span>${travelFeeCalculation.additionalFee} CAD</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold border-t border-pink-300 pt-1">
                    <span>{t('booking.totalTravelFee')}:</span>
                    <span>${travelFeeCalculation.totalTravelFee} CAD</span>
                  </div>

                </div>
              </div>
            )}
          </div>
        )}
        {timeSlotConflict && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              {timeSlotConflict}
            </p>
          </div>
        )}
        {showValidationMessages && !appointmentLocation && <p className="text-red-500 text-sm mt-2">{t('booking.chooseLocation')}</p>}
        {showValidationMessages && appointmentLocation === 'home' && !clientAddress.trim() && <p className="text-red-500 text-sm mt-2">{t('booking.enterYourAddress')}</p>}
        {showValidationMessages && appointmentLocation === 'home' && clientAddress.trim() && radiusValidation?.isValid === false && <p className="text-red-500 text-sm mt-2">{t('booking.addressOutsideRadius')}</p>}
      </div>
      <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg" data-error={showValidationMessages && (!selectedDate || !selectedTime) ? "true" : undefined}>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">{t('booking.selectDateTime')}</h2>
        <div style={{ border: '1px solid rgba(0, 0, 0, 0.3)', borderRadius: '0.375rem', padding: '0.75rem sm:1rem' }}>
          <div className="flex justify-between items-center mb-3 sm:mb-4">
            <button onClick={() => handleMonthChange('prev')} className="p-1"><ChevronLeftIcon className="w-4 h-4 sm:w-5 sm:h-5" /></button>
            <h3 className="font-semibold text-sm sm:text-base">{new Date(currentYear, currentMonth).toLocaleString(language === 'fr' ? 'fr-CA' : 'en-US', { month: 'long', year: 'numeric' })}</h3>
            <button onClick={() => handleMonthChange('next')} className="p-1"><ChevronRightIcon className="w-4 h-4 sm:w-5 sm:h-5" /></button>
          </div>
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1 text-center text-xs sm:text-sm mb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <div key={d} className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
            {calendarDays.map((d, i) => {
              const isSelected = d.date && selectedDate &&
                d.date.getFullYear() === selectedDate.getFullYear() &&
                d.date.getMonth() === selectedDate.getMonth() &&
                d.date.getDate() === selectedDate.getDate();

              return (
                <button
                  key={i}
                  disabled={d.isPast}
                  onClick={() => {
                    if (d.date) {
                      setSelectedDate(d.date);
                      setSelectedTime(''); // Reset time when date changes
                      // Auto-scroll to selected date section
                      setTimeout(() => {
                        const timeSlotsSection = document.querySelector('[data-time-slots-section]');
                        if (timeSlotsSection) {
                          timeSlotsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }, 100);
                    }
                  }}
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full text-xs sm:text-sm ${isSelected ? 'bg-[#FF63E9] text-white ring-2 ring-pink-300' : d.isPast ? 'text-gray-300' : 'hover:bg-pink-100'}`}
                >
                  {d.day}
                </button>
              );
            })}
          </div>
        </div>
        {selectedDate && (
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6" data-time-slots-section>
            <div className="mb-3 sm:mb-4">
              <p className="text-base sm:text-lg font-semibold text-gray-800">
                {formatDateInTimezone(selectedDate, undefined, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
            {Object.entries(timeSlots).map(([period, times]) => (
              <div key={period} className="mb-3 sm:mb-4">
                <h4 className="font-semibold text-sm sm:text-base mb-2">{period}</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1.5 sm:gap-2">
                  {times.length > 0 ? times.map((slot: any) => {
                    const time = typeof slot === 'string' ? slot : slot.time;
                    const available = typeof slot === 'string' ? true : slot.available;
                    return (
                      <button
                        key={time}
                        onClick={async () => {
                          if (!available) return; // Prevent selection of unavailable slots
                          setSelectedTime(time);
                          if (selectedDate) {
                            await checkTimeSlotConflicts(selectedDate, time);
                          }
                        }}
                        disabled={isCheckingConflicts || !available}
                        className={`px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-xs sm:text-sm transition-all ${!available
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                          : selectedTime === time
                            ? 'bg-[#FF63E9] text-white'
                            : timeSlotConflict && selectedTime === time
                              ? 'bg-red-50 text-red-700'
                              : 'bg-white hover:bg-pink-50'
                          } ${isCheckingConflicts ? 'opacity-50 cursor-not-allowed' : ''}`}
                        style={{
                          border: !available 
                            ? '1px solid rgba(0, 0, 0, 0.3)'
                            : selectedTime === time
                              ? '1px solid #FF63E9'
                              : timeSlotConflict && selectedTime === time
                                ? '1px solid rgba(239, 68, 68, 0.5)'
                                : '1px solid rgba(0, 0, 0, 0.3)'
                        }}
                        title={!available ? t('booking.timeSlotBooked') : ''}
                      >
                        {isCheckingConflicts && selectedTime === time ? t('booking.checking') : time}
                      </button>
                    );
                  }) : <p>{t('booking.noSlotsAvailable')}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
        {showValidationMessages && !selectedTime && <p className="text-red-500 text-sm mt-2">{t('booking.selectTimeSlot')}</p>}
      </div>
      <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{t('booking.specialInstructions')}</h2>
        <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">{t('booking.specialInstructionsDesc').replace('{name}', professional.name)}</p>
        <textarea value={specialInstructions} onChange={e => setSpecialInstructions(e.target.value)} rows={4} className="w-full p-2 sm:p-3 rounded-md sm:rounded-lg text-sm sm:text-base" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }} />
      </div>
      <div className="bg-white p-3 sm:p-4 md:p-6 rounded-lg" data-error={showValidationMessages && !selectedPaymentMethod ? "true" : undefined}>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">{t('payment.selectMethod')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {availablePaymentMethods.map((method) => {
            const methodLabels: { [key: string]: string } = {
              'cash': t('payment.cash'),
              'interac': t('payment.interac'),
              'card': t('payment.card')
            };
            return (
              <label
                key={method}
                className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-md sm:rounded-lg cursor-pointer transition-all ${selectedPaymentMethod === method ? 'bg-pink-50' : 'bg-white'}`}
                style={{ border: selectedPaymentMethod === method ? '1px solid #FF63E9' : '1px solid rgba(0, 0, 0, 0.3)' }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={selectedPaymentMethod === method}
                  onChange={() => setSelectedPaymentMethod(method)}
                  className="w-4 h-4 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] flex-shrink-0"
                />
                <div className="flex-1">
                  <div className="font-medium text-sm sm:text-base text-gray-900">{methodLabels[method] || method}</div>
                </div>
              </label>
            );
          })}
        </div>
        {showValidationMessages && !selectedPaymentMethod && <p className="text-red-500 text-sm mt-2">{t('payment.selectMethodRequired')}</p>}

        {/* Policy Agreement - Hidden on small screens, shown on large screens */}
        <div className="hidden lg:block mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
          <div className={`border-2 border-dashed rounded-md sm:rounded-lg p-3 sm:p-4 bg-white ${showValidationMessages && !agreedToPolicy ? 'border-red-500' : 'border-[#FF63E9]'}`}>
            <label className="flex items-start gap-2 sm:gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToPolicy}
                onChange={(e) => setAgreedToPolicy(e.target.checked)}
                className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 border-2 border-[#FF63E9] rounded text-[#FF63E9] focus:ring-[#FF63E9] focus:ring-offset-0 flex-shrink-0"
                style={{ accentColor: '#FF63E9' }}
              />
              <p className="text-xs sm:text-sm text-[#FF63E9] leading-relaxed">
                {t('booking.agreeToCancellationPolicy')}
              </p>
            </label>
          </div>
          {showValidationMessages && !agreedToPolicy && (
            <p className="text-red-500 text-xs sm:text-sm mt-2">{t('booking.mustAgreeToPolicy')}</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[90rem] mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">
        <button onClick={() => window.history.back()} className="flex items-center gap-2 text-gray-600 font-semibold mb-4 sm:mb-6 text-sm sm:text-base"><ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />{t('common.back')}</button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 xl:gap-12 items-start">
          <div className="lg:col-span-2">{renderContent()}</div>
          <aside className="lg:col-span-1 lg:sticky lg:top-8 space-y-4 sm:space-y-6">
            <div className="bg-white p-4 sm:p-5 md:p-6 rounded-lg" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{t('booking.bookingSummary')}</h2>
              <div className="flex items-center gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-gray-200">
                <img src={professional.avatar} alt={professional.name} className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm sm:text-base text-gray-900 truncate">{professional.name}</p>
                  <p className="text-xs sm:text-sm text-gray-600 truncate">
                    ★ {((professional as any).averageRating || 0).toFixed(1)}
                  </p>
                </div>
              </div>
              
              {/* Services Booked Section */}
              <div className="py-3 sm:py-4 space-y-2 border-b border-gray-200">
                <h3 className="text-xs sm:text-sm font-bold text-gray-900 mb-2">Services Booked</h3>
                {selectedServices.length > 0 ? selectedServices.map(s => {
                  const originalPrice = s.price;
                  const discountedPrice = calculateDiscountedPrice(s);
                  const hasPromotion = isPromotionActive(s);
                  const discountAmount = originalPrice - discountedPrice;
                  
                  return (
                    <div key={s._id} className="space-y-1">
                      <div className="flex justify-between items-start sm:items-center gap-2 text-xs sm:text-sm">
                        <span className="text-gray-900 flex-1 min-w-0">{translateServiceDisplayName(s.serviceDefinition.name, s.variationName, language)}</span>
                      <div className="text-right flex-shrink-0">
                          {hasPromotion ? (
                            <>
                              <span className="font-semibold text-gray-900">${discountedPrice.toFixed(2)}</span>
                              <span className="text-xs text-gray-500 line-through ml-1 sm:ml-2">${originalPrice.toFixed(2)}</span>
                            </>
                          ) : (
                            <span className="font-semibold text-gray-900">${originalPrice.toFixed(2)}</span>
                        )}
                      </div>
                      </div>
                      {hasPromotion && (
                        <div className="flex justify-end items-center text-xs text-green-600">
                          <span>Promotion: -${discountAmount.toFixed(2)}</span>
                          {s.promoDiscountType === 'percentage' && s.promoDiscountValue && (
                            <span className="ml-1">({s.promoDiscountValue}% off)</span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                }) : <p className="text-xs sm:text-sm text-gray-500">{t('booking.noServicesSelected')}</p>}
              </div>

              {/* Products Purchased Section */}
              {selectedProducts.length > 0 && (
                <div className="py-3 sm:py-4 space-y-2 border-b border-gray-200">
                  <h3 className="text-xs sm:text-sm font-bold text-gray-900 mb-2">
                    Products Purchased
                  </h3>
                  {selectedProducts.map(sp => (
                    <div key={sp.product._id} className="flex justify-between items-start sm:items-center gap-2 text-xs sm:text-sm">
                      <span className="text-gray-900 flex-1 min-w-0">{sp.product.name} (x{sp.quantity})</span>
                      <span className="font-semibold text-gray-900 flex-shrink-0">${(sp.product.price * sp.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Payment Details Section */}
              <div className="py-3 sm:py-4 space-y-2">
                <h3 className="text-xs sm:text-sm font-bold text-gray-900 mb-2 sm:mb-3">Payment Details</h3>
                
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <span className="text-gray-900">Service Total:</span>
                  <span className="text-gray-900 font-semibold">${serviceTotal.toFixed(2)}</span>
                </div>

                {/* Service Promotions Summary */}
                {selectedServices.some(s => isPromotionActive(s)) && (
                  <div className="ml-4 text-xs text-green-600">
                    {selectedServices.filter(s => isPromotionActive(s)).map(s => {
                      const discountAmount = s.price - calculateDiscountedPrice(s);
                      return (
                        <div key={s._id} className="flex justify-between">
                          <span>{translateServiceDisplayName(s.serviceDefinition.name, s.variationName, language)} Promotion:</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {productTotal > 0 && (
                  <div className="flex justify-between items-center text-xs sm:text-sm">
                    <span className="text-gray-900">Product Total:</span>
                    <span className="text-gray-900 font-semibold">${productTotal.toFixed(2)}</span>
                  </div>
                )}

                {travelFee > 0 && (
                  <div className="flex justify-between items-center text-xs sm:text-sm">
                    <span className="text-gray-900">{t('payment.travelFee')}:</span>
                    <span className="text-gray-900 font-semibold">${travelFee.toFixed(2)}</span>
                  </div>
                )}

                {/* Loyalty Reward Discount */}
                {loyaltyDiscount && loyaltyDiscount.eligible && loyaltyDiscount.discountAmount > 0 && (
                  <div className="flex justify-between items-center text-sm text-green-600">
                    <span>Loyalty Reward Discount{loyaltyDiscount.rewardDescription ? ` (${loyaltyDiscount.rewardDescription})` : ''}:</span>
                    <span className="font-semibold">-${loyaltyDiscount.discountAmount.toFixed(2)}</span>
                  </div>
                )}

                {/* Referral Discount */}
                {referralDiscount && referralDiscount.eligible && referralDiscount.discountAmount > 0 && (
                  <div className="flex justify-between items-center text-sm text-green-600">
                    <span>Referral Discount{referralDiscount.referrerName ? ` (${referralDiscount.referrerName})` : ''}:</span>
                    <span className="font-semibold">-${referralDiscount.discountAmount.toFixed(2)}</span>
                  </div>
                )}

                {/* Wallet Credit Applied */}
                {selectedPaymentMethod === 'card' && paymentAmounts.walletCredit > 0 && (
                  <div className="flex justify-between items-center text-sm text-green-600">
                    <span>Wallet Credit Applied:</span>
                    <span className="font-semibold">-${paymentAmounts.walletCredit.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-900">Base Total:</span>
                  <span className="text-gray-900 font-semibold">${((paymentAmounts as any).totalAfterDiscounts !== undefined ? (paymentAmounts as any).totalAfterDiscounts : paymentAmounts.baseTotal).toFixed(2)}</span>
              </div>

                {/* Deposit and Processing Fee (for cash/interac payments) */}
                {paymentAmounts.isDepositOnly && (
                  <>
                    <div className="flex justify-between items-center text-xs sm:text-sm">
                      <span className="text-gray-900">{t('payment.baseDeposit')}</span>
                      <span className="text-gray-900 font-semibold">${(paymentAmounts.baseDeposit || paymentAmounts.depositAmount || 0).toFixed(2)}</span>
                  </div>
                    <div className="flex justify-between items-center text-xs sm:text-sm">
                      <div className="flex items-center gap-1">
                        <span className="text-gray-900">{t('payment.processingFees')} •</span>
                          <button
                          onClick={() => setShowProcessingFeeBreakdown(!showProcessingFeeBreakdown)}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                          title={t('payment.feeBreakdown')}
                        >
                          <Info className="w-3 h-3" />
                          </button>
                        </div>
                      <span className="text-gray-900 font-semibold">${paymentAmounts.stripeFee.toFixed(2)}</span>
                          </div>
                    {showProcessingFeeBreakdown && (
                      <div className="ml-2 sm:ml-4 mt-2 p-2 sm:p-3 bg-pink-50 border border-pink-200 rounded-md sm:rounded-lg text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between gap-2">
                            <span className="text-pink-700">{t('payment.stripeFeeBreakdown')}</span>
                            <span className="text-pink-800 font-medium flex-shrink-0">${paymentAmounts.stripeFee.toFixed(2)}</span>
                        </div>
                          <div className="text-pink-600">
                            <p>• {t('payment.stripeSecure')}</p>
                      </div>
                    </div>
                  </div>
                    )}
                  </>
                )}

                {/* Processing Fee (for card payments) */}
                {!paymentAmounts.isDepositOnly && selectedPaymentMethod === 'card' && (
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <div className="flex items-center gap-1">
                      <span className="text-gray-900">{t('payment.processingFees')} •</span>
                    <button
                      onClick={() => setShowProcessingFeeBreakdown(!showProcessingFeeBreakdown)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                      title={t('payment.feeBreakdown')}
                    >
                      <Info className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="text-gray-900 font-semibold">${paymentAmounts.stripeFee.toFixed(2)}</span>
                </div>
                )}

                {showProcessingFeeBreakdown && !paymentAmounts.isDepositOnly && selectedPaymentMethod === 'card' && (
                  <div className="ml-2 sm:ml-4 mt-2 p-2 sm:p-3 bg-pink-50 border border-pink-200 rounded-md sm:rounded-lg text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between gap-2">
                        <span className="text-pink-700">{t('payment.stripeFeeBreakdown')}</span>
                        <span className="text-pink-800 font-medium flex-shrink-0">${paymentAmounts.stripeFee.toFixed(2)}</span>
                      </div>
                      <div className="text-pink-600">
                        <p>• {t('payment.stripeSecure')}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center font-bold border-t border-gray-200 pt-2">
                  <span className="text-xs sm:text-sm text-gray-900">{t('payment.totalToPayNow')}</span>
                  <span className="text-lg sm:text-xl text-gray-900">${totalPrice.toFixed(2)}</span>
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  {t('payment.taxCalculatedAtCheckout')}
                </p>

                {selectedPaymentMethod && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex justify-between items-center text-xs sm:text-sm gap-2">
                      <span className="text-gray-900">Payment Method</span>
                      <span className="text-gray-900 font-semibold flex-shrink-0">
                        {selectedPaymentMethod === 'cash' ? t('payment.cash') :
                          selectedPaymentMethod === 'interac' ? t('payment.interac') :
                            selectedPaymentMethod === 'card' ? 'Credit Card / Debit Card' : selectedPaymentMethod}
                      </span>
                    </div>

                    {!paymentAmounts.isCardPayment && (
                      <div className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                        {(selectedPaymentMethod === 'cash' || selectedPaymentMethod === 'interac') && paymentAmounts.isDepositOnly && (
                          <p className="text-xs text-yellow-700 mt-2 font-medium">
                            💡 {t('payment.remainingBalanceMessage').replace('{amount}', ((paymentAmounts as any).professionalAmount || 0).toFixed(2))}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Available Wallet Balance Section - Only show for card payments */}
              {walletBalance > 0 && selectedPaymentMethod === 'card' && (() => {
                const serviceAndProductTotal = serviceTotal + productTotal + travelFee;
                const totalAfterLoyalty = serviceAndProductTotal - (loyaltyDiscount?.discountAmount || 0);
                const totalAfterReferral = totalAfterLoyalty - (referralDiscount?.discountAmount || 0);

                // Maximum wallet credit that can be applied while maintaining $1 minimum subtotal
                const minSubtotal = 1.00;
                const maxApplicable = totalAfterReferral > minSubtotal
                  ? Math.min(walletBalance, Math.max(0, totalAfterReferral - minSubtotal))
                  : 0;

                const currentApplied = walletCreditToApply !== null
                  ? Math.min(walletCreditToApply, maxApplicable)
                  : maxApplicable;

                return (
                  <div className="py-3 sm:py-4 border-b border-gray-200">
                    <div className="border-2 border-dashed border-[#FF63E9] rounded-md sm:rounded-lg p-3 sm:p-4 bg-pink-50">
                      <div className="flex justify-between items-center mb-2 sm:mb-3 gap-2">
                        <span className="text-xs sm:text-sm font-bold text-[#FF63E9]">Available wallet balance</span>
                        <span className="text-xs sm:text-sm font-bold text-[#FF63E9] flex-shrink-0">${walletBalance.toFixed(2)}</span>
                      </div>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="walletApply"
                            checked={walletCreditToApply !== null && walletCreditToApply === maxApplicable}
                            onChange={() => setWalletCreditToApply(maxApplicable)}
                            className="w-4 h-4 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] flex-shrink-0"
                          />
                          <span className="text-xs sm:text-sm text-gray-900">Apply All</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="walletApply"
                            checked={walletCreditToApply === 0}
                            onChange={() => setWalletCreditToApply(0)}
                            className="w-4 h-4 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] flex-shrink-0"
                          />
                          <span className="text-xs sm:text-sm text-gray-900">Don't Apply</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="walletApply"
                            checked={walletCreditToApply !== null && walletCreditToApply > 0 && walletCreditToApply < maxApplicable}
                            onChange={() => {
                              if (walletCreditToApply === null || walletCreditToApply === 0 || walletCreditToApply === maxApplicable) {
                                setWalletCreditToApply(Math.max(1, Math.min(maxApplicable, maxApplicable / 2)));
                              }
                            }}
                            className="w-4 h-4 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] flex-shrink-0"
                          />
                          <span className="text-xs sm:text-sm text-gray-900">Custom Amount</span>
                          <input
                            type="number"
                            min="0"
                            max={maxApplicable}
                            step="0.01"
                            value={walletCreditToApply !== null && walletCreditToApply > 0 && walletCreditToApply < maxApplicable ? walletCreditToApply : ''}
                            onChange={(e) => {
                              const value = parseFloat(e.target.value) || 0;
                              if (value >= 0 && value <= maxApplicable) {
                                setWalletCreditToApply(value);
                              } else if (value > maxApplicable) {
                                setWalletCreditToApply(maxApplicable);
                              }
                            }}
                            onFocus={() => {
                              if (walletCreditToApply === null || walletCreditToApply === 0 || walletCreditToApply === maxApplicable) {
                                setWalletCreditToApply(Math.max(1, Math.min(maxApplicable, maxApplicable / 2)));
                              }
                            }}
                            placeholder="0.00"
                            className="flex-1 ml-1 sm:ml-2 px-1.5 sm:px-2 py-0.5 sm:py-1 text-xs sm:text-sm border-b border-gray-400 bg-transparent focus:outline-none focus:border-[#FF63E9]"
                            style={{ borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <Button onClick={handleContinue} disabled={isSaving} className="w-full bg-[#FF63E9] hover:bg-[#E452E1] text-white text-sm sm:text-base font-bold py-2.5 sm:py-3 rounded-md transition-all">
                {isSaving ? <Loader2 className="animate-spin w-4 h-4 sm:w-5 sm:h-5" /> :
                  selectedPaymentMethod === 'card' ? 'Continue to Payment' :
                    selectedPaymentMethod === 'cash' ? t('payment.confirmCash') :
                      selectedPaymentMethod === 'interac' ? t('payment.confirmInterac') :
                        'Continue to Payment'}
              </Button>
            </div>

            {/* Policy Agreement - Shown on small screens only, after booking summary */}
            <div className="lg:hidden mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
              <div className={`border-2 border-dashed rounded-md sm:rounded-lg p-3 sm:p-4 bg-white ${showValidationMessages && !agreedToPolicy ? 'border-red-500' : 'border-[#FF63E9]'}`}>
                <label className="flex items-start gap-2 sm:gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToPolicy}
                    onChange={(e) => setAgreedToPolicy(e.target.checked)}
                    className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 border-2 border-[#FF63E9] rounded text-[#FF63E9] focus:ring-[#FF63E9] focus:ring-offset-0 flex-shrink-0"
                    style={{ accentColor: '#FF63E9' }}
                  />
                  <p className="text-xs sm:text-sm text-[#FF63E9] leading-relaxed">
                    {t('booking.agreeToCancellationPolicy')}
                  </p>
                </label>
              </div>
              {showValidationMessages && !agreedToPolicy && (
                <p className="text-red-500 text-xs sm:text-sm mt-2">{t('booking.mustAgreeToPolicy')}</p>
              )}
            </div>

            {/* Security and Payment Protection Section */}
            <div className="bg-white p-4 sm:p-5 md:p-6 rounded-lg mt-4 sm:mt-6" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}>
              <div className="space-y-3 sm:space-y-4">
                {/* 100% Secure Payments */}
                <div className="flex items-start gap-2 sm:gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 stroke-[1.5]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 mb-1">{t('booking.securePayments')}</h4>
                    <p className="text-xs sm:text-sm text-gray-600">{t('booking.financialInfoProtected')}</p>
                  </div>
                </div>

                {/* Payment Protection */}
                <div className="flex items-start gap-2 sm:gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="relative w-5 h-5 sm:w-6 sm:h-6">
                      <Square className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 stroke-[1.5] fill-none" />
                      <DollarSign className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 mb-1">{t('booking.weGotYourBack')}</h4>
                    <p className="text-xs sm:text-sm text-gray-600">{t('booking.paymentHeldUntilService')}</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
      {showAddServices && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-lg max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-3 sm:mb-4">
              <h2 className="text-lg sm:text-xl font-bold">{t('booking.addServices')}</h2>
              <button onClick={() => setShowAddServices(false)} className="p-1"><X className="w-5 h-5 sm:w-6 sm:h-6" /></button>
            </div>
            <div className="overflow-y-auto space-y-2">
              {allServices.filter(s => !selectedServices.find(ss => ss._id === s._id)).map((service) => (
                <button key={service._id} onClick={() => { addService(service); setShowAddServices(false); }} className="w-full text-left p-3 sm:p-4 border rounded-md sm:rounded-lg hover:border-[#FF63E9] hover:bg-pink-50 transition-colors">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm sm:text-base">{translateServiceDisplayName(service.serviceDefinition.name, service.variationName, language)}</p>
                      <p className="text-xs sm:text-sm text-gray-500">{parseDuration(service.duration)}</p>
                    </div>
                    <div className="text-left sm:text-right flex-shrink-0">
                      {isPromotionActive(service) ? (
                        <div>
                          <p className="text-xs sm:text-sm text-gray-500 line-through">${service.price}</p>
                          <p className="font-bold text-sm sm:text-base text-green-600">${calculateDiscountedPrice(service)}</p>
                          <p className="text-xs text-gray-500">
                            {service.promoDiscountType === 'percentage'
                              ? `${service.promoDiscountValue}% off`
                              : `$${service.promoDiscountValue} off`}
                          </p>
                        </div>
                      ) : (
                        <p className="font-bold text-sm sm:text-base">${service.price}</p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

