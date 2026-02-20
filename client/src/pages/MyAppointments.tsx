import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Calendar, Star, Clock, MapPin, MessageCircle, Phone, MoreVertical, X, RotateCcw, Home, UserX, Info, CheckCircle, AlertTriangle, AlertCircle, CreditCard, CalendarX, History, Camera } from "lucide-react";
import Loader from "@/components/Loader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import bookingApi from "@/api/bookingApi";
// @ts-ignore
import chatApi from "@/api/chatApi";
import BookingCancellationDialog from "@/components/BookingCancellationDialog";
import RescheduleBookingDialog from "@/components/RescheduleBookingDialog";
import ServiceConfirmationDialog from "@/components/ServiceConfirmationDialog";
import RatingDialog from "@/components/RatingDialog";
import ViewRatingDialog from "@/components/ViewRatingDialog";
import ReportIssueDialog from "@/components/ReportIssueDialog";
import RescheduleProposalsList from "@/components/RescheduleProposalsList";
import { useToast } from "@/hooks/use-toast";
import { calculateDiscountedPrice, isPromotionActive } from "@/utils/paymentCalculation";
import referralApi, { InviteeRewardHistory } from "@/api/referralApi";
import { formatDateInTimezone, formatTimeInTimezone, formatDateTimeInTimezone, getBrowserTimezone } from "@/utils/timeUtils";
import { useLanguage } from "@/contexts/LanguageContext";
import { translateServiceName, translateVariation, translateServiceDisplayName } from "@/utils/serviceTranslations";

// --- INTERFACE (Matches the backend response) ---
interface Appointment {
  id: string;
  stylist: { id: string; name: string; avatar: string; rating: number; business: string; phone: string; timezone?: string; };
  service: string;
  serviceType: 'home' | 'salon' | 'professional_home';
  homeService: boolean;
  date: string;
  time: string;
  bookingStartTime: string; // Raw booking start time from backend
  bookingEndTime?: string; // Raw booking end time from backend
  duration: number; // in hours
  price: number;
  location: { address: string; city: string; distance?: string; province?: string; postalCode?: string; };
  locationType?: 'home' | 'salon' | 'professional_home';
  clientAddress?: string | { address?: string; city?: string; [key: string]: any };
  professionalAddress?: string | { address?: string; city?: string; [key: string]: any };
  professionalBusinessName?: string;
  salonAddress?: { address?: string; city?: string; province?: string; postalCode?: string; [key: string]: any };
  status: 'upcoming' | 'completed' | 'cancelled_by_client' | 'cancelled_by_pro' | 'cancelled_by_professional' | 'pending' | 'pending_payment' | 'confirmed' | 'no_show' | 'reschedule_pending';
  _processedStatus?: 'upcoming' | 'completed' | 'cancelled_by_client' | 'cancelled_by_pro' | 'cancelled_by_professional' | 'pending' | 'pending_payment' | 'confirmed' | 'no_show' | 'reschedule_pending'; // Processed status for filtering
  notes?: string;
  bookingRef: string;
  cancellationPolicy: string;
  rescheduledAt?: string; // Timestamp when appointment was rescheduled
  userRating?: number;
  userReview?: string;
  payment: { 
    status: 'paid_full' | 'paid_deposit' | 'pending' | 'paid' | 'released' | 'refunded';
    method?: string;
    breakdown?: {
      serviceTotal: number;
      productTotal: number;
      travelFee: number;
      baseTotal: number;
      commissionAmount: number;
      professionalAmount: number;
      baseDeposit?: number; // Base deposit without processing fee
      stripeFee: number;
      taxAmount: number;
      totalPaidByClient: number;
      depositAmount: number; // Deprecated: use baseDeposit instead
      remainingAmount: number;
      amountStillOwed: number;
      isDepositOnly: boolean;
      fundsReleased: boolean;
      paymentReleasedAt?: string;
      transferId?: string;
      loyaltyDiscount?: number;
      referralDiscount?: number;
      walletCredit?: number;
    };
    paymentMethodInfo?: {
      isCashPayment: boolean;
      isInteracPayment: boolean;
      isCardPayment: boolean;
      requiresDirectPayment: boolean;
    };
  };
  rating?: {
    overallRating: number;
    review: string;
    serviceQuality: number;
    punctuality: number;
    communication: number;
    cleanliness: number;
    valueForMoney: number;
    wouldRecommend: boolean;
    ratedAt: string;
  };
  completedWorkPhotos?: Array<{
    url: string;
    objectKey: string;
    uploadedAt: string;
  }>;
  services?: Array<{
    service: {
      _id: string;
      name: string;
      variationName?: string;
      price: number;
      duration: number;
      isOnPromotion?: boolean;
      promoDiscountType?: 'percentage' | 'fixed';
      promoDiscountValue?: number;
      promoDescription?: string;
      promoEndDate?: string;
    };
    priceAtBooking: number;
  }>;
  products?: Array<{
    product: {
      _id: string;
      name: string;
      price: number;
    };
    priceAtBooking: number;
    quantity: number;
  }>;
}

export default function MyAppointments() {
  const [, navigate] = useLocation();
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<string>('upcoming');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [serviceConfirmDialogOpen, setServiceConfirmDialogOpen] = useState(false);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [viewRatingDialogOpen, setViewRatingDialogOpen] = useState(false);
  const [reportIssueDialogOpen, setReportIssueDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedCancelReason, setSelectedCancelReason] = useState<string>('');
  const [isStartingChat, setIsStartingChat] = useState<Record<string, boolean>>({});
  const [serviceTitleOverrides, setServiceTitleOverrides] = useState<Record<string, string>>({});

  // Fetch referral reward history for invited clients
  const { data: referralRewardHistory } = useQuery<InviteeRewardHistory | null>({
    queryKey: ['inviteeRewardHistory'],
    queryFn: async () => {
      try {
        return await referralApi.getInviteeRewardHistory();
      } catch (error) {
        console.error('Error fetching invitee reward history:', error);
        return null;
      }
    }
  });

  const { data: appointments, isLoading, error } = useQuery<Appointment[]>({
    queryKey: ['myAppointments'],
    staleTime: 0, // Force fresh fetch
    gcTime: 0, // Don't cache
    queryFn: async () => { 
      try {
        const response = await bookingApi.getMyBookings(); 
        
        // Handle different response structures
        // Backend returns: ApiResponse(200, { data: [...], pagination: {...} }, "message")
        // Structure: response.data = { statusCode, data: { data: [...], pagination: {...} }, message, success }
        // So: response.data.data.data = bookings array
        let rawBookings = [];
        
        if (response?.data?.data?.data && Array.isArray(response.data.data.data)) {
          // Structure: response.data.data.data (ApiResponse wrapper -> data object -> data array)
          rawBookings = response.data.data.data;
        } else if (response?.data?.data && Array.isArray(response.data.data)) {
          // Structure: response.data.data (direct data array, no wrapper object)
          rawBookings = response.data.data;
        } else if (response?.data && Array.isArray(response.data)) {
          // Structure: response.data (direct array)
          rawBookings = response.data;
        } else if (Array.isArray(response)) {
          // Structure: response is directly an array
          rawBookings = response;
        } else {
          // Log the actual structure for debugging if we can't find the bookings
          console.warn('⚠️ MyAppointments - Unexpected response structure:', {
            hasData: !!response?.data,
            hasDataData: !!response?.data?.data,
            hasDataDataData: !!response?.data?.data?.data,
            dataType: typeof response?.data,
            dataDataType: typeof response?.data?.data,
            dataDataDataType: typeof response?.data?.data?.data,
            isDataArray: Array.isArray(response?.data),
            isDataDataArray: Array.isArray(response?.data?.data),
            isDataDataDataArray: Array.isArray(response?.data?.data?.data),
            responseKeys: response?.data ? Object.keys(response.data) : [],
            dataDataKeys: response?.data?.data ? Object.keys(response.data.data) : [],
            sampleResponse: JSON.stringify(response, null, 2).substring(0, 1000)
          });
          rawBookings = [];
        }
        
        // Ensure rawBookings is an array
        const bookingsArray = Array.isArray(rawBookings) ? rawBookings : [];
        
        console.log('📋 MyAppointments - Processed bookings:', {
          rawBookingsLength: rawBookings.length,
          bookingsArrayLength: bookingsArray.length,
          firstBooking: bookingsArray[0] ? {
            id: bookingsArray[0].id,
            status: bookingsArray[0].status,
            date: bookingsArray[0].date
          } : null
        });
      
      // Process and transform the data
      const processedBookings = bookingsArray.map((booking: any) => {
        const bookingStartTime = new Date(booking.bookingStartTime || booking.date);
        const now = new Date();
        
        const isUpcoming = bookingStartTime > now && (booking.status === 'pending' || booking.status === 'pending_payment' || booking.status === 'confirmed' || booking.status === 'reschedule_pending');
        const isCompleted = booking.status === 'completed';
        const isCancelled = booking.status === 'cancelled_by_client' || booking.status === 'cancelled_by_pro' || booking.status === 'cancelled_by_professional' || booking.status === 'no_show';
        
        // Set status based on date and current status
        let finalStatus = booking.status;
        // If booking is in the past and not completed or cancelled, mark as completed
        if (bookingStartTime <= now && !isCompleted && !isCancelled) {
          finalStatus = 'completed';
        } else if (!isCompleted && !isCancelled && isUpcoming) {
          // If booking is in the future and not completed/cancelled, mark as upcoming
          finalStatus = 'upcoming';
        }
        
        return {
          ...booking,
          bookingStartTime: booking.bookingStartTime || booking.date,
          date: bookingStartTime.toISOString().split('T')[0],
          time: bookingStartTime.toISOString(),
          status: finalStatus,
          // Ensure we have proper status for filtering
          _processedStatus: finalStatus
        };
      });
      
        return processedBookings;
      } catch (error) {
        console.error('❌ MyAppointments - Error fetching bookings:', error);
        return [];
      }
    },
  });

  // Fix the filtering logic
  const filteredAppointments = Array.isArray(appointments) ? (() => {
    if (activeTab === 'all') return appointments;
    if (activeTab === 'upcoming') {
      return appointments.filter(app => app._processedStatus === 'upcoming');
    }
    if (activeTab === 'completed') {
      return appointments.filter(app => app._processedStatus === 'completed');
    }
    if (activeTab === 'rescheduled') {
      return appointments.filter(app => app.rescheduledAt);
    }
    if (activeTab === 'cancelled') {
      return appointments.filter(app => 
        app.status === 'cancelled_by_client' || 
        app.status === 'cancelled_by_pro' || 
        app.status === 'cancelled_by_professional'
      );
    }
    return appointments.filter(app => app.status === activeTab);
  })() : [];
  // Format date and time using professional's timezone (consistent with backend)
  const formatDate = (dateString: string | Date, timezone?: string) => {
    if (!dateString) return '';
    const date = dateString instanceof Date ? dateString : new Date(dateString);
    // Check if date is valid
    if (isNaN(date.getTime())) return '';
    return formatDateInTimezone(date, timezone, {
      weekday: 'long', 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };
  
  const formatTime = (timeString: string | Date, timezone?: string) => {
    if (!timeString) return '';
    const date = timeString instanceof Date ? timeString : new Date(timeString);
    // Check if date is valid
    if (isNaN(date.getTime())) return '';
    return formatTimeInTimezone(date, timezone, {
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };
  
  const formatAddress = (address: string | { address?: string; city?: string; province?: string; postalCode?: string } | undefined) => {
    if (!address) return t('appointments.notSpecified');
    if (typeof address === 'string') return address;
    if (typeof address === 'object') {
      const parts = [];
      if (address.address) parts.push(address.address);
      if (address.city) parts.push(address.city);
      if (address.province) parts.push(address.province);
      if (address.postalCode) parts.push(address.postalCode);
      return parts.join(', ');
    }
    return t('appointments.notSpecified');
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled_by_client': return 'bg-red-100 text-red-800 border-red-200';
      case 'cancelled_by_pro': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cancelled_by_professional': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'no_show': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };
  
  const getStatusText = (status: string) => {
    switch (status) {
      case 'upcoming': return t('status.upcoming');
      case 'completed': return t('status.completed');
      case 'cancelled_by_client': return t('status.cancelledByClient');
      case 'cancelled_by_pro': return t('status.cancelledByPro');
      case 'cancelled_by_professional': return t('status.cancelledByPro');
      case 'no_show': return t('status.noShow');
      case 'pending': return t('status.pending');
      default: return status;
    }
  };

  // Helper function to determine if call button should be shown
  const canShowCallButton = (appointment: Appointment): boolean => {
    const bookingStartTime = new Date(appointment.bookingStartTime);
    const now = new Date();
    const isUpcoming = bookingStartTime > now;
    const isConfirmed = appointment.status === 'confirmed' || appointment._processedStatus === 'upcoming';
    const isCancelled = appointment.status === 'cancelled_by_client' || 
                        appointment.status === 'cancelled_by_pro' || 
                        appointment.status === 'cancelled_by_professional' || 
                        appointment.status === 'no_show';
    const isCompleted = appointment.status === 'completed' || appointment._processedStatus === 'completed';
    
    return isUpcoming && isConfirmed && !isCancelled && !isCompleted;
  };
  
  const handleRateAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setRatingDialogOpen(true);
  };
  
  const handleCancelAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setCancelDialogOpen(true);
  };

  const handleRescheduleAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setRescheduleDialogOpen(true);
  };
  
  const handleConfirmService = (appointment: Appointment) => {
    console.log('🔍 handleConfirmService called with appointment:', appointment);
    console.log('🔍 Appointment details:', {
      id: appointment.id,
      status: appointment.status,
      paymentStatus: appointment.payment?.status,
      fundsReleased: appointment.payment?.breakdown?.fundsReleased
    });
    setSelectedAppointment(appointment);
    setServiceConfirmDialogOpen(true);
  };

  const confirmCancellation = () => {
    setCancelDialogOpen(false);
    // Refresh appointments after cancellation
    window.location.reload();
  };

  const confirmRescheduling = () => {
    setCancelDialogOpen(false);
    // Refresh appointments after rescheduling
    window.location.reload();
  };

  const confirmServiceCompletion = () => {
    setServiceConfirmDialogOpen(false);
    toast({
      title: t('appointments.serviceConfirmed'),
      description: t('appointments.serviceConfirmedDesc'),
      variant: 'default'
    });
    
    // Invalidate and refetch appointments data
    queryClient.invalidateQueries({ queryKey: ['myAppointments'] });
  };

  const confirmRating = () => {
    setRatingDialogOpen(false);
    toast({
      title: t('appointments.reviewSubmitted'),
      description: t('appointments.reviewSubmittedDesc'),
      variant: 'default'
    });
    // Invalidate and refetch appointments data
    queryClient.invalidateQueries({ queryKey: ['myAppointments'] });
  };

  const canCancel = (appointment: Appointment) => {
    // Show cancel option for all upcoming appointments - backend will handle validation
    const appointmentTime = new Date(appointment.bookingStartTime || appointment.time);
    const now = new Date();
    const isUpcoming = appointmentTime > now;
    const isCancelled = appointment.status === 'cancelled_by_client' || 
                        appointment.status === 'cancelled_by_pro' || 
                        appointment.status === 'cancelled_by_professional' || 
                        appointment.status === 'no_show';
    const isCompleted = appointment.status === 'completed' || appointment._processedStatus === 'completed';
    return isUpcoming && !isCancelled && !isCompleted && 
           (appointment.status === 'upcoming' || appointment.status === 'pending' || appointment.status === 'pending_payment' || appointment.status === 'confirmed' || appointment.status === 'reschedule_pending' || 
            appointment._processedStatus === 'upcoming');
  };

  const canReschedule = (appointment: Appointment) => {
    const appointmentTime = new Date(appointment.bookingStartTime || appointment.time);
    const now = new Date();
    const hoursUntilAppointment = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    // Allow rescheduling up to 2 hours before appointment (more lenient than cancellation)
    return hoursUntilAppointment > 2 && (appointment.status === 'upcoming' || appointment._processedStatus === 'upcoming');
  };

  const canConfirmService = (appointment: Appointment) => {
    // Don't show if service is already completed
    if (appointment.status === 'completed' || appointment._processedStatus === 'completed') {
      return false;
    }
    
    // Don't show if funds have already been released (service already confirmed)
    const fundsReleased = appointment.payment?.breakdown?.fundsReleased === true;
    if (fundsReleased) {
      return false;
    }
    
    // Show button for confirmed or upcoming appointments (not completed)
    // The modal will check if appointment time has passed
    const isConfirmed = appointment.status === 'confirmed';
    const isUpcoming = appointment.status === 'upcoming' || 
                       appointment._processedStatus === 'upcoming';
    
    return isConfirmed || isUpcoming;
  };
  
  const isConfirmServiceDisabled = (appointment: Appointment) => {
    // Disable button only if funds have already been released
    // Even if appointment is completed, allow client to confirm if funds not released yet
    const isPaidService = appointment.payment.status === 'paid' || 
                         appointment.payment.status === 'paid_full' || 
                         appointment.payment.status === 'paid_deposit';
    const fundsReleased = appointment.payment.breakdown?.fundsReleased === true;
    
    return isPaidService && fundsReleased;
  };
  
  const handleReportIssue = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setReportIssueDialogOpen(true);
  };

  const hasRating = (appointment: Appointment) => {
    return appointment.rating && 
           appointment.rating.overallRating && 
           appointment.rating.overallRating > 0;
  };

  const canRate = (appointment: Appointment) => {
    // Check if rating exists and has a valid overallRating
    const hasValidRating = hasRating(appointment);
    
    const canRateResult = appointment.status === 'completed' && !hasValidRating;
    
    console.log('🔍 canRate check for appointment:', appointment.id, {
      status: appointment.status,
      hasRating: !!appointment.rating,
      hasValidRating: hasValidRating,
      rating: appointment.rating,
      canRate: canRateResult
    });
    return canRateResult;
  };

  const handleViewRating = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setViewRatingDialogOpen(true);
  };

  // Get all service names for an appointment
  const getAllServiceNames = (appointment: any): string[] => {
    // If services array exists and has items, extract all service names
    if (appointment?.services && Array.isArray(appointment.services) && appointment.services.length > 0) {
      const serviceNames = appointment.services.map((serviceItem: any) => {
        const service = serviceItem?.service;
        // Try multiple sources for service name in order of priority:
        // 1. variationName (most specific)
        // 2. name (set by backend from variationName or serviceDefinition.name)
        // 3. serviceDefinition.name (if service object has nested serviceDefinition)
        // 4. Fallback to 'Service' only if all else fails
        const serviceName = service?.variationName || 
                           service?.name || 
                           service?.serviceDefinition?.name ||
                           (service?.serviceDefinition && typeof service.serviceDefinition === 'object' ? service.serviceDefinition.name : null) ||
                           t('appointments.service');
        
        // Log if we're falling back to generic 'Service' to help debug
        if (serviceName === t('appointments.service') && service) {
          console.warn('⚠️ Service name fallback to generic "Service" for service:', {
            serviceId: service._id,
            variationName: service.variationName,
            name: service.name,
            serviceDefinition: service.serviceDefinition,
            fullService: service
          });
        }
        
        // Translate the service name
        if (serviceName && serviceName !== t('appointments.service')) {
          // If we have both service definition name and variation, use translateServiceDisplayName
          const mainServiceName = service?.serviceDefinition?.name || service?.name || serviceName;
          const variation = service?.variationName;
          if (variation && mainServiceName !== variation) {
            return translateServiceDisplayName(mainServiceName, variation, language);
          }
          // Otherwise just translate the service name
          return translateServiceName(serviceName, language);
        }
        
        return serviceName;
      });
      
      // Filter out generic 'Service' only if we have at least one real service name
      const realServices = serviceNames.filter((name: string) => name && name.toLowerCase() !== t('appointments.service').toLowerCase());
      if (realServices.length > 0) {
        return realServices;
      }
      // If all are generic but we have services, return them anyway (better than nothing)
      return serviceNames.length > 0 ? serviceNames : [t('appointments.service')];
    }
    
    // Fallback to other sources
    const explicit = typeof appointment?.service === 'string' ? appointment.service : '';
    const fromServices = appointment?.services?.[0]?.service?.variationName || 
                        appointment?.services?.[0]?.service?.name ||
                        appointment?.services?.[0]?.service?.serviceDefinition?.name;
    const fromBooking = appointment?.booking?.services?.[0]?.service?.variationName || 
                       appointment?.booking?.services?.[0]?.service?.name ||
                       appointment?.booking?.services?.[0]?.service?.serviceDefinition?.name;
    const fromAlt = appointment?.serviceName || appointment?.serviceLabel;
    const override = serviceTitleOverrides[appointment.id];
    const chosen = override || (explicit && explicit.toLowerCase() !== t('appointments.service').toLowerCase() ? explicit : (fromServices || fromBooking || fromAlt));
    
    return chosen && chosen.toLowerCase() !== t('appointments.service').toLowerCase() ? [chosen] : [t('appointments.service')];
  };

  // Derive a displayable service name (for backward compatibility)
  const getServiceTitle = (appointment: any) => {
    const allServices = getAllServiceNames(appointment);
    return allServices.length > 0 ? allServices.join(', ') : t('appointments.service');
  };

  // If any appointment still shows generic 'Service', fetch its booking details to resolve the correct name
  useEffect(() => {
    if (!Array.isArray(appointments) || appointments.length === 0) return;
    const missing = appointments.filter((a: any) => {
      const title = getServiceTitle(a);
      return !title || title.toLowerCase() === 'service';
    });
    if (missing.length === 0) return;
    (async () => {
      const updates: Record<string, string> = {};
      await Promise.all(missing.map(async (a: any) => {
        try {
          const resp = await bookingApi.getBookingById(a.id);
          const booking = resp?.data?.data?.booking;
          const name = booking?.services?.[0]?.service?.variationName || booking?.services?.[0]?.service?.name || '';
          if (name) updates[a.id] = name;
        } catch {}
      }));
      if (Object.keys(updates).length) setServiceTitleOverrides(prev => ({ ...prev, ...updates }));
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Array.isArray(appointments) ? appointments.map((a:any)=>a.id).join(',') : '']);

  // Get first service with promotion info
  const getFirstService = (appointment: Appointment) => {
    return appointment.services && appointment.services.length > 0 
      ? appointment.services[0].service 
      : null;
  };

  // --- Transaction helpers (UI only) ---
  const getTransactionObject = (booking: any) => {
    // Try common paths where a transaction might be attached
    const candidates = [
      booking?.transaction,
      booking?.latestTransaction,
      booking?.payment?.transaction,
      booking?.payment?.transactionDetails,
      booking?.transactionDetails
    ];
    return candidates.find((c: any) => c && (c.formattedAmounts || c.amounts)) || null;
  };

  const readAmount = (val: any) => {
    if (val == null) return 0;
    if (typeof val === 'number') return val;
    const n = parseFloat(val);
    return isNaN(n) ? 0 : n;
  };

  const getTxAmounts = (booking: any) => {
    const tx = getTransactionObject(booking) || {};
    const fa = tx.formattedAmounts || {};
    const a = tx.amounts || {};
    return {
      serviceTotal: readAmount(fa.serviceAmount ?? a.serviceAmount ? (a.serviceAmount / 100) : 0),
      stripeFee: readAmount(fa.stripeFee ?? a.stripeFee ? (a.stripeFee / 100) : 0),
      tax: readAmount(fa.tax ?? a.tax ? (a.tax / 100) : 0),
      deposit: readAmount(fa.depositBase ?? a.depositBase ? (a.depositBase / 100) : 0),
      travelFee: readAmount(fa.travelFee ?? a.travelFee ? (a.travelFee / 100) : 0),
    };
  };

  const handleStartChat = async (appointment: Appointment) => {
    const appointmentId = appointment.id;
    const professionalId = appointment.stylist.id; // Use the professional ID from the stylist object
    
    setIsStartingChat(prev => ({ ...prev, [appointmentId]: true }));
    
    try {
      // Start a conversation with the professional
      const response = await chatApi.startConversation(professionalId);
      const conversation = response.data.data;
      
      // Navigate to the chat page
      navigate('/chat');
      
      toast({
        title: t('appointments.chatStarted'),
        description: t('appointments.canNowChatWith').replace('{name}', appointment.stylist.name)
      });
    } catch (error: any) {
      console.error('Error starting chat:', error);
      toast({
        title: t('appointments.error'),
        description: error.response?.data?.message || t('appointments.failedToStartChat'),
        variant: 'destructive'
      });
    } finally {
      setIsStartingChat(prev => ({ ...prev, [appointmentId]: false }));
    }
  };
  // --- END OF FIX ---

  if (isLoading) { 
    return <Loader fullScreen size="lg" text={t('appointments.loadingAppointments')} />;
  }
  
  if (error) { 
    console.error('❌ MyAppointments - Error loading appointments:', error);
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto w-full">
          <div className="text-red-500 mb-3 sm:mb-4">
            <svg className="h-12 w-12 sm:h-16 sm:w-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">{t('appointments.couldNotLoad')}</h2>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
            {t('appointments.errorLoading')}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold py-2 sm:py-2.5 px-4 sm:px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200 text-sm sm:text-base touch-manipulation min-h-[44px]"
          >
            {t('appointments.tryAgain')}
          </button>
        </div>
      </div>
    ); 
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        {/* Header */}
        <div className="mb-4 sm:mb-6 md:mb-8">
          <div className="text-center">
            <p className="text-sm sm:text-base md:text-lg text-[#FF63E9] font-medium mb-1 sm:mb-2">
              {t('appointments.manageBookings')}
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
              {t('appointments.title')}
            </h1>
          </div>
        </div>
        
        {/* Reschedule Proposals Section */}
        <div className="mb-4 sm:mb-6 md:mb-8">
          <RescheduleProposalsList 
            userType="client" 
            limit={3} 
            showHeader={true}
          />
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="overflow-x-auto -mx-3 sm:mx-0 mb-4 sm:mb-6 md:mb-8">
            <TabsList className="grid w-full grid-cols-5 min-w-[600px] sm:min-w-0 sm:max-w-4xl bg-transparent border-b border-gray-200 rounded-none p-0 h-auto mx-auto">
              <TabsTrigger 
                value="upcoming"
                className={`rounded-none border-b-2 border-transparent data-[state=active]:border-[#FF63E9] data-[state=active]:bg-transparent data-[state=active]:text-[#FF63E9] data-[state=active]:shadow-none px-2 sm:px-3 md:px-4 py-2 text-xs sm:text-sm`}
              >
                <span className="whitespace-nowrap">{t('appointments.upcoming')}</span>
                <span className="ml-1">({Array.isArray(appointments) ? appointments.filter((a: any) => a._processedStatus === 'upcoming').length : 0})</span>
              </TabsTrigger>
              <TabsTrigger 
                value="completed"
                className={`rounded-none border-b-2 border-transparent data-[state=active]:border-[#FF63E9] data-[state=active]:bg-transparent data-[state=active]:text-[#FF63E9] data-[state=active]:shadow-none px-2 sm:px-3 md:px-4 py-2 text-xs sm:text-sm`}
              >
                <span className="whitespace-nowrap">{t('appointments.completed')}</span>
                <span className="ml-1">({Array.isArray(appointments) ? appointments.filter((a: any) => a._processedStatus === 'completed').length : 0})</span>
              </TabsTrigger>
              <TabsTrigger 
                value="rescheduled"
                className={`rounded-none border-b-2 border-transparent data-[state=active]:border-[#FF63E9] data-[state=active]:bg-transparent data-[state=active]:text-[#FF63E9] data-[state=active]:shadow-none px-2 sm:px-3 md:px-4 py-2 text-xs sm:text-sm`}
              >
                <span className="whitespace-nowrap">{t('appointments.rescheduled')}</span>
                <span className="ml-1">({Array.isArray(appointments) ? appointments.filter((a: any) => a.rescheduledAt).length : 0})</span>
              </TabsTrigger>
              <TabsTrigger 
                value="cancelled"
                className={`rounded-none border-b-2 border-transparent data-[state=active]:border-[#FF63E9] data-[state=active]:bg-transparent data-[state=active]:text-[#FF63E9] data-[state=active]:shadow-none px-2 sm:px-3 md:px-4 py-2 text-xs sm:text-sm`}
              >
                <span className="whitespace-nowrap">{t('appointments.cancelled')}</span>
                <span className="ml-1">({Array.isArray(appointments) ? appointments.filter((a: any) => a.status === 'cancelled_by_client' || a.status === 'cancelled_by_pro' || a.status === 'cancelled_by_professional').length : 0})</span>
              </TabsTrigger>
              <TabsTrigger 
                value="all"
                className={`rounded-none border-b-2 border-transparent data-[state=active]:border-[#FF63E9] data-[state=active]:bg-transparent data-[state=active]:text-[#FF63E9] data-[state=active]:shadow-none px-2 sm:px-3 md:px-4 py-2 text-xs sm:text-sm`}
              >
                <span className="whitespace-nowrap">{t('common.all')}</span>
                <span className="ml-1">({Array.isArray(appointments) ? appointments.length : 0})</span>
              </TabsTrigger>
            </TabsList>
          </div>
          
          {/* Referral Reward History Section */}
          {referralRewardHistory && (
            <div className="mb-4 sm:mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 sm:p-4 md:p-6">
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <Star className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 flex-shrink-0" />
                <h3 className="text-base sm:text-lg font-bold text-gray-900">{t('appointments.referralRewardHistory')}</h3>
              </div>
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-3 sm:p-4 border border-green-200">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-sm sm:text-base text-gray-900">{t('appointments.referralRewardEarned').replace('${amount}', referralRewardHistory.rewardAmount.toFixed(2))}</p>
                      <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        {t('appointments.appliedToFirstBooking')}
                      </p>
                    </div>
                    <Badge className={`${referralRewardHistory.status === 'Used' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'} self-start sm:self-auto`}>
                      {referralRewardHistory.status}
                    </Badge>
                  </div>
                  <div className="mt-3 space-y-1 text-xs sm:text-sm text-gray-600">
                    <p><span className="font-medium">{t('appointments.referredBy')}</span> {referralRewardHistory.referrerName}</p>
                    {referralRewardHistory.dateApplied && (
                      <p><span className="font-medium">{t('appointments.dateApplied')}</span> {formatDateInTimezone(referralRewardHistory.dateApplied, undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    )}
                    {referralRewardHistory.bookingDate && (
                      <p><span className="font-medium">{t('appointments.bookingDate')}</span> {formatDateInTimezone(referralRewardHistory.bookingDate, undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <TabsContent value={activeTab}>
            {!filteredAppointments || filteredAppointments.length === 0 ? (
              <Card className="p-4 sm:p-6 md:p-8 text-center">
                <div className="max-w-md mx-auto">
                  <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 ${
                    activeTab === 'upcoming' ? 'bg-pink-100' :
                    activeTab === 'completed' ? 'bg-green-100' :
                    activeTab === 'rescheduled' ? 'bg-pink-100' :
                    activeTab === 'cancelled' ? 'bg-pink-100' :
                    'bg-gray-100'
                  }`}>
                    {activeTab === 'upcoming' && <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-[#FF63E9]" />}
                    {activeTab === 'completed' && <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-[#FF63E9]" />}
                    {activeTab === 'rescheduled' && <RotateCcw className="h-6 w-6 sm:h-8 sm:w-8 text-[#FF63E9]" />}
                    {activeTab === 'cancelled' && <CalendarX className="h-6 w-6 sm:h-8 sm:w-8 text-[#FF63E9]" />}
                    {activeTab === 'all' && <History className="h-6 w-6 sm:h-8 sm:w-8 text-[#FF63E9]" />}
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                    {activeTab === 'upcoming' ? t('appointments.noUpcoming') : 
                     activeTab === 'completed' ? t('appointments.noCompleted') : 
                     activeTab === 'rescheduled' ? t('appointments.noRescheduled') :
                     activeTab === 'cancelled' ? t('appointments.noCancelled') :
                     t('appointments.noAppointments')}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                    {activeTab === 'upcoming' ? t('appointments.noUpcomingDesc') :
                     activeTab === 'completed' ? t('appointments.noCompletedDesc') :
                     activeTab === 'rescheduled' ? t('appointments.noRescheduledDesc') :
                     activeTab === 'cancelled' ? t('appointments.noCancelledDesc') :
                     t('appointments.noAppointmentsDesc')}
                  </p>
                  {activeTab === 'upcoming' && (
                    <Button 
                      onClick={() => navigate('/')}
                      className="bg-[#FF63E9] hover:bg-[#E452E1] text-white font-semibold px-4 sm:px-6 py-2 sm:py-3 rounded-lg text-sm sm:text-base"
                    >
                      {t('booking.bookNow')}
                    </Button>
                  )}
                </div>
              </Card>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                {filteredAppointments.map((appointment) => {
                  const allServices = getAllServiceNames(appointment);
                  const serviceTitle = allServices.length > 0 ? (allServices.length === 1 ? allServices[0] : allServices.join(' + ')) : t('appointments.service');
                  const breakdown = appointment.payment?.breakdown || {} as any;
                  const serviceTotal = (breakdown.serviceTotal || 0) as number;
                  const productTotal = (breakdown.productTotal || 0) as number;
                  const travelFee = (breakdown.travelFee || 0) as number;
                  const baseTotal = (breakdown.baseTotal || 0) as number;
                  const paid = (breakdown.totalPaidByClient || breakdown.depositAmount || 0) as number;
                  const remaining = (breakdown.remainingAmount || breakdown.amountStillOwed || 0) as number;
                  const loyaltyDiscount = (breakdown.loyaltyDiscount || 0) as number;
                  const referralDiscount = (breakdown.referralDiscount || 0) as number;
                  const walletCredit = (breakdown.walletCredit || 0) as number;
                  const locationType = appointment.locationType === 'home' ? t('appointments.clientLocation') : 
                                      appointment.locationType === 'professional_home' ? t('appointments.professionalLocation') : 
                                      appointment.locationType === 'salon' ? t('appointments.professionalLocation') : t('appointments.locationGeneric');
                  
                  return (
                  <div key={appointment.id} className="bg-gray-100 rounded-lg p-3 sm:p-4 md:p-6">
                    {/* Title with Badge */}
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-4 mb-4 sm:mb-6">
                      <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 break-words">{serviceTitle}</h3>
                      <Badge className="bg-[#FFE5F7] text-[#FF63E9] border-[#FF63E9] hover:text-white self-start sm:self-auto text-xs sm:text-sm">
                        {getStatusText(appointment.status)}
                      </Badge>
                    </div>
                    
                    {/* Three Column Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
                      {/* Left Column: Client/Professional Details */}
                      <div className="space-y-3 sm:space-y-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <img 
                            src={appointment.stylist.avatar} 
                            alt={appointment.stylist.name} 
                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover flex-shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">{appointment.stylist.name}</p>
                          </div>
                        </div>
                        
                        {/* Your Rating Display */}
                        {hasRating(appointment) && appointment.rating && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2 sm:p-3">
                            <div className="flex items-center gap-2 mb-1 sm:mb-2">
                              <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500 fill-current flex-shrink-0" />
                              <span className="text-xs sm:text-sm font-semibold text-gray-900">{t('appointments.yourRating')}</span>
                            </div>
                            <div className="flex items-center gap-1 mb-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-3 w-3 sm:h-4 sm:w-4 ${
                                    star <= appointment.rating!.overallRating
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                              <span className="text-xs sm:text-sm font-medium text-gray-700 ml-1">
                                {appointment.rating.overallRating}/5
                              </span>
                            </div>
                            {appointment.rating.review && (
                              <p className="text-xs text-gray-600 line-clamp-2">
                                {appointment.rating.review}
                              </p>
                            )}
                          </div>
                        )}
                        
                        <div className="space-y-2 sm:space-y-3">
                          <div className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                            <Calendar className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span className="break-words">{formatDateInTimezone(appointment.bookingStartTime, getBrowserTimezone())}, {new Date(appointment.bookingStartTime).getFullYear()}</span>
                        </div>
                        
                          <div className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                            <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span className="break-words">{formatTimeInTimezone(appointment.bookingStartTime, getBrowserTimezone())} - {formatTimeInTimezone(appointment.bookingEndTime || appointment.bookingStartTime, getBrowserTimezone())} ({appointment.duration} {appointment.duration !== 1 ? t('appointments.hours') : t('appointments.hour')})</span>
                        </div>
                        
                          <div className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                            <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span className="break-words">{locationType} - {(() => {
                              const addr = appointment.locationType === 'home' ? appointment.clientAddress : appointment.locationType === 'salon' ? appointment.salonAddress : appointment.location;
                              if (!addr) return t('appointments.notAvailable');
                              if (typeof addr === 'string') return addr;
                              const address = addr.address || '';
                              const city = addr.city || '';
                              const province = addr.province || '';
                              const postalCode = addr.postalCode || '';
                              return [address, city, province, postalCode].filter(Boolean).join(', ');
                            })()}</span>
                        </div>
                        
                          <div className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span className="break-words">{t('appointments.bookingId')} - {appointment.bookingRef}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Middle Column: Services & Products */}
                      <div className="space-y-3 sm:space-y-4">
                        <div>
                          <h4 className="font-semibold text-sm sm:text-base text-gray-900 mb-2">{t('appointments.servicesBooked')}:</h4>
                          <div className="space-y-2">
                            {appointment.services && appointment.services.length > 0 ? (
                              appointment.services.map((serviceItem: any, index: number) => {
                                const service = serviceItem?.service || {};
                                const rawServiceName = service?.variationName || service?.name || `${t('appointments.service')} ${index + 1}`;
                                // Translate the service name
                                const serviceName = rawServiceName && rawServiceName !== `${t('appointments.service')} ${index + 1}` 
                                  ? (() => {
                                      const mainServiceName = service?.serviceDefinition?.name || service?.name || rawServiceName;
                                      const variation = service?.variationName;
                                      if (variation && mainServiceName !== variation) {
                                        return translateServiceDisplayName(mainServiceName, variation, language);
                                      }
                                      return translateServiceName(rawServiceName, language);
                                    })()
                                  : rawServiceName;
                                const originalPrice = service?.price || 0;
                                const priceAtBooking = serviceItem?.priceAtBooking || originalPrice;
                                const isOnPromotion = service?.isOnPromotion || false;
                                const promoDiscount = originalPrice - priceAtBooking;
                                const hasPromotion = isOnPromotion && promoDiscount > 0;
                                
                                // Calculate percentage discount if available
                                let discountPercentage = 0;
                                if (hasPromotion && service?.promoDiscountType === 'percentage') {
                                  discountPercentage = service?.promoDiscountValue || 0;
                                } else if (hasPromotion && originalPrice > 0) {
                                  discountPercentage = Math.round((promoDiscount / originalPrice) * 100);
                                }
                                
                                return (
                                  <div key={index} className="text-xs sm:text-sm text-gray-700">
                                    <div className="font-medium mb-1 break-words">{serviceName}</div>
                                    {hasPromotion ? (
                                      <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span className="text-gray-400 line-through text-xs">${originalPrice.toFixed(2)}</span>
                                          <span className="text-green-600 font-bold">${priceAtBooking.toFixed(2)}</span>
                                        </div>
                                        {discountPercentage > 0 && (
                                          <span className="text-green-600 text-xs font-semibold">{discountPercentage}{t('appointments.percentOff')}</span>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-gray-600">${priceAtBooking.toFixed(2)}</span>
                                    )}
                                  </div>
                                );
                              })
                            ) : (
                              <div className="text-xs sm:text-sm text-gray-700">
                                <span className="font-medium break-words">{serviceTitle}</span>
                                <span className="text-gray-600"> (${serviceTotal.toFixed(2)})</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Travel Fee */}
                        {travelFee > 0 && (
                          <div>
                            <h4 className="font-semibold text-sm sm:text-base text-gray-900 mb-2">{t('appointments.travelFee') || 'Travel Fee'}:</h4>
                            <div className="text-xs sm:text-sm text-gray-700">
                              <span className="text-gray-600">${travelFee.toFixed(2)}</span>
                            </div>
                          </div>
                        )}
                        
                        {appointment.products && appointment.products.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-sm sm:text-base text-gray-900 mb-2">{t('appointments.productsPurchased')}:</h4>
                            <p className="text-xs text-gray-600 italic mb-2">{t('appointments.toBeCollected')}</p>
                            <div className="space-y-2">
                              {appointment.products.map((productItem: any, index: number) => {
                                const product = productItem?.product || {};
                                const quantity = productItem?.quantity || 1;
                                const priceAtBooking = productItem?.priceAtBooking || product?.price || 0;
                                const totalPrice = priceAtBooking * quantity;
                                return (
                                  <div key={index} className="text-xs sm:text-sm text-gray-700">
                                    <span className="font-medium break-words">{product.name || t('appointments.product')}</span>
                                    <span className="text-gray-600"> (x{quantity}) (${totalPrice.toFixed(2)})</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Right Column: Payment Details */}
                      <div className="space-y-3 sm:space-y-4 relative">
                        <div className="flex justify-between items-start gap-2">
                          <Badge className="bg-[#FFE5F7] text-[#FF63E9] border-[#FF63E9] text-xs sm:text-sm">
                            {t('appointments.paid')}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="p-1.5 sm:p-1 hover:bg-gray-200 rounded touch-manipulation min-w-[32px] min-h-[32px] flex items-center justify-center">
                                <MoreVertical className="w-4 h-4 sm:w-4 sm:h-4 text-gray-600" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="min-w-[200px] sm:min-w-[220px]">
                              {canConfirmService(appointment) && (
                                <DropdownMenuItem onClick={() => handleConfirmService(appointment)} className="text-sm py-2.5 sm:py-2">
                                  <CheckCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                                  <span className="break-words">{t('appointments.confirmService')}</span>
                                </DropdownMenuItem>
                              )}
                              {canRate(appointment) && (
                                <DropdownMenuItem onClick={() => handleRateAppointment(appointment)} className="text-sm py-2.5 sm:py-2">
                                  <Star className="w-4 h-4 mr-2 flex-shrink-0" />
                                  <span className="break-words">{t('appointments.rateReview')}</span>
                                </DropdownMenuItem>
                              )}
                              {hasRating(appointment) && (
                                <DropdownMenuItem onClick={() => handleViewRating(appointment)} className="text-sm py-2.5 sm:py-2">
                                  <Star className="w-4 h-4 mr-2 flex-shrink-0" />
                                  <span className="break-words">{t('appointments.viewComment')}</span>
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handleReportIssue(appointment)} className="text-sm py-2.5 sm:py-2">
                                <AlertTriangle className="w-4 h-4 mr-2 flex-shrink-0" />
                                <span className="break-words">{t('appointments.reportIssue')}</span>
                              </DropdownMenuItem>
                              {appointment.stylist.phone && (
                                <DropdownMenuItem onClick={() => window.location.href = `tel:${appointment.stylist.phone}`} className="text-sm py-2.5 sm:py-2">
                                  <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                                  <span className="break-words">{t('appointments.contact')}</span>
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handleStartChat(appointment)} className="text-sm py-2.5 sm:py-2">
                                <MessageCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                                <span className="break-words">{t('appointments.message')}</span>
                              </DropdownMenuItem>
                              {(canReschedule(appointment) || canCancel(appointment)) && (
                                <DropdownMenuSeparator />
                              )}
                              {canReschedule(appointment) && (
                                <DropdownMenuItem onClick={() => handleRescheduleAppointment(appointment)} className="text-sm py-2.5 sm:py-2">
                                  <RotateCcw className="w-4 h-4 mr-2 flex-shrink-0" />
                                  <span className="break-words">{t('appointments.rescheduleAppointment')}</span>
                                </DropdownMenuItem>
                              )}
                              {canCancel(appointment) && (
                                <DropdownMenuItem onClick={() => handleCancelAppointment(appointment)} className="text-sm py-2.5 sm:py-2 text-red-600 focus:text-red-600 focus:bg-red-50">
                                  <X className="w-4 h-4 mr-2 flex-shrink-0" />
                                  <span className="break-words">{t('appointments.cancelAppointment')}</span>
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                          
                          <div className="space-y-2 text-xs sm:text-sm">
                            <div className="flex justify-between gap-2">
                              <span className="text-gray-600 break-words">{t('appointments.serviceTotal')}:</span>
                              <span className="font-medium whitespace-nowrap">${serviceTotal.toFixed(2)}</span>
                            </div>
                            {productTotal > 0 && (
                              <div className="flex justify-between gap-2">
                                <span className="text-gray-600 break-words">{t('appointments.productTotal')}:</span>
                                <span className="font-medium whitespace-nowrap">${productTotal.toFixed(2)}</span>
                              </div>
                            )}
                            {travelFee > 0 && (
                              <div className="flex justify-between gap-2">
                                <span className="text-gray-600 break-words">{t('appointments.travelFee')}:</span>
                                <span className="font-medium whitespace-nowrap">${travelFee.toFixed(2)}</span>
                              </div>
                            )}
                              <div className="flex justify-between gap-2">
                              <span className="text-gray-600 break-words">{t('appointments.baseTotal')}:</span>
                              <span className="font-medium whitespace-nowrap">${baseTotal.toFixed(2)}</span>
                            </div>
                            
                            {/* Discounts Section (for card payments) */}
                          {appointment.payment?.method === 'card' && (
                                <>
                                  {loyaltyDiscount > 0 && (
                                <div className="flex justify-between gap-2 text-xs sm:text-sm text-green-600 font-semibold">
                                      <span className="break-words">{t('appointments.rewardsDiscount')}</span>
                                      <span className="whitespace-nowrap">-${loyaltyDiscount.toFixed(2)}</span>
                                    </div>
                                  )}
                                  {referralDiscount > 0 && (
                                <div className="flex justify-between gap-2 text-xs sm:text-sm text-green-600 font-semibold">
                                      <span className="break-words">{t('appointments.referralDiscount')}</span>
                                      <span className="whitespace-nowrap">-${referralDiscount.toFixed(2)}</span>
                                    </div>
                                  )}
                              {walletCredit > 0 && (
                                <div className="flex justify-between gap-2 text-xs sm:text-sm text-green-600 font-semibold">
                                  <span className="break-words">{t('appointments.walletCredit')}</span>
                                  <span className="whitespace-nowrap">-${walletCredit.toFixed(2)}</span>
                                </div>
                              )}
                            </>
                            )}
                          
                          <div className="flex justify-between gap-2">
                            <span className="text-gray-600 break-words">{t('appointments.paid')}:</span>
                            <span className="font-medium whitespace-nowrap">${paid.toFixed(2)}</span>
                          </div>
                          {/* Only show remaining for deposit-only payments (cash/interac) */}
                          {appointment.payment?.method !== 'card' && remaining > 0 && (
                            <div className="flex justify-between gap-2">
                              <span className="text-gray-600 break-words">{t('appointments.remaining')}:</span>
                              <span className="font-medium whitespace-nowrap">${remaining.toFixed(2)}</span>
                      </div>
                    )}
                          <div className="pt-2 border-t">
                            <div className="flex justify-between gap-2 text-xs sm:text-sm text-gray-600 mb-1">
                              <span className="break-words">{t('appointments.paymentMethodLabel')}</span>
                              <span className="capitalize whitespace-nowrap">{appointment.payment?.method || 'Card'}</span>
                            </div>
                            {/* Only show "Still owed to professional" for deposit-only payments (cash/interac) */}
                            {appointment.payment?.method !== 'card' && remaining > 0 && (
                              <div className="flex justify-between gap-2">
                                <span className="text-gray-600 break-words">{t('appointments.stillOwed')}:</span>
                                <span className="font-semibold text-[#FF63E9] whitespace-nowrap">${remaining.toFixed(2)}</span>
                              </div>
                            )}
                          </div>
                                  </div>
                                </div>
                              </div>
                          </div>
                );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      {/* Dialogs */}
      {selectedAppointment && (
        <>
          <BookingCancellationDialog
            isOpen={cancelDialogOpen}
            onClose={() => setCancelDialogOpen(false)}
            bookingId={selectedAppointment.id}
            appointmentTime={selectedAppointment.time}
            professionalId={selectedAppointment.stylist.id}
            serviceDuration={selectedAppointment.duration}
            onCancelled={confirmCancellation}
          />
          
          <RescheduleBookingDialog
            isOpen={rescheduleDialogOpen}
            onClose={() => setRescheduleDialogOpen(false)}
            bookingId={selectedAppointment.id}
            appointmentTime={selectedAppointment.time}
            professionalId={selectedAppointment.stylist.id}
            serviceDuration={selectedAppointment.duration}
            onRescheduled={confirmRescheduling}
          />
          
          <ServiceConfirmationDialog
            isOpen={serviceConfirmDialogOpen}
            onClose={() => setServiceConfirmDialogOpen(false)}
            bookingId={selectedAppointment.id}
            professionalName={selectedAppointment.stylist.name}
            amount={selectedAppointment.price}
            appointmentTime={selectedAppointment.bookingStartTime || selectedAppointment.time}
            onConfirmed={confirmServiceCompletion}
          />
          
          <RatingDialog
            isOpen={ratingDialogOpen}
            onClose={() => setRatingDialogOpen(false)}
            bookingId={selectedAppointment.id}
            professionalName={selectedAppointment.stylist.name}
            onRated={confirmRating}
          />
          
          {selectedAppointment && selectedAppointment.rating && (
            <ViewRatingDialog
              isOpen={viewRatingDialogOpen}
              onClose={() => setViewRatingDialogOpen(false)}
              rating={selectedAppointment.rating}
              professionalName={selectedAppointment.stylist.name}
            />
          )}
          
          <ReportIssueDialog
            isOpen={reportIssueDialogOpen}
            onClose={() => setReportIssueDialogOpen(false)}
            bookingId={selectedAppointment.id}
            professionalName={selectedAppointment.stylist.name}
            onSubmitted={() => {
              toast({
                title: t('appointments.issueReported'),
                description: t('appointments.issueReportedDesc'),
              });
            }}
          />
        </>
      )}
    </div>
  );
}
