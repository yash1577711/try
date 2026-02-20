import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  CheckCircle, 
  Calendar, 
  MapPin, 
  Clock, 
  User, 
  ArrowLeft, 
  Download,
  CreditCard,
  DollarSign,
  AlertCircle,
  Info,
  Scissors,
  Home
} from 'lucide-react';
import { TransactionSummary } from '../components/TransactionSummary';
import { transactionApi, Transaction } from '../api/transactionApi';
import bookingApi from '../api/bookingApi';
// @ts-ignore
import professionalApi from '@/api/professionalApi';
import { formatDateInTimezone, formatTimeInTimezone, formatDateTimeInTimezone, getBrowserTimezone } from '../utils/timeUtils';
import Loader from '../components/Loader';

interface BookingData {
  _id: string;
  client: string;
  professional: {
    _id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    businessName?: string;
    specialties?: string[];
    tagline?: string | string[];
  };
  salonAddress?: {
    address?: string;
    city?: string;
    province?: string;
    postalCode?: string;
  };
  services: Array<{
    _id: string;
    service: {
      _id: string;
      name?: string;
      variationName?: string;
      price: number;
      duration?: number;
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
  }>;
  totalPrice: number;
  subtotal?: number;
  taxAmount?: number;
  stripeFee?: number;
  depositAmount?: number;
  remainingAmount?: number;
  bookingStartTime: string;
  bookingEndTime: string;
  locationType: 'home' | 'salon' | 'professional_home';
  clientAddress?: string;
  professionalAddress?: string;
  specialInstructions?: string;
  status: string;
  paymentMethod?: string;
  isDepositOnly?: boolean;
  paymentStatus?: string;
  createdAt: string;
  updatedAt: string;
}

const PaymentSuccess: React.FC = () => {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Promo helpers (UI-only)
  const isPromotionActive = (svc: any) => {
    if (!svc) return false;
    if (!svc.isOnPromotion || !svc.promoDiscountType || !svc.promoDiscountValue) return false;
    if (svc.promoEndDate && new Date(svc.promoEndDate) < new Date()) return false;
    return true;
  };

  const calculateDiscountedPrice = (svc: any) => {
    const original = typeof svc?.price === 'number' ? svc.price : 0;
    if (!isPromotionActive(svc)) return original;
    const type = svc.promoDiscountType;
    const value = Number(svc.promoDiscountValue || 0);
    if (type === 'percentage') return Math.max(0, Math.round((original * (1 - value / 100)) * 100) / 100);
    if (type === 'fixed') return Math.max(0, Math.round((original - value) * 100) / 100);
    return original;
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        // Get session ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const sessionId = urlParams.get('session_id');
        
        
        if (!sessionId) {
          throw new Error('No session ID found in URL');
        }

        // Try to get transaction data using the session ID (authenticated endpoint)
        // If this fails (transaction not created yet, auth issue, etc.), fallback to public endpoint
        let transactionLoaded = false;
        let professionalIdFromTransaction: string | null = null;
        let serviceIdsFromTransaction: string[] = [];
        
        try {
          console.log('🔍 PaymentSuccess - Attempting to fetch transaction by session ID:', sessionId);
          const matchingTransaction = await transactionApi.getTransactionBySessionId(sessionId);
          
          if (matchingTransaction) {
            console.log('✅ PaymentSuccess - Transaction found:', matchingTransaction._id);
            setTransaction(matchingTransaction);
            transactionLoaded = true;
            
            // Extract professional ID and service IDs from transaction for later use
            professionalIdFromTransaction = matchingTransaction.professional?._id || null;
            
            // Fetch professional details if not fully populated
            if (professionalIdFromTransaction && (!matchingTransaction.professional?.fullName || matchingTransaction.professional?.fullName === 'Professional Name')) {
              try {
                console.log('📞 Fetching professional details for transaction:', professionalIdFromTransaction);
                const profResponse = await professionalApi.getPublicProfileById(professionalIdFromTransaction);
                const professionalData = profResponse.data?.data || profResponse.data;
                
                // Flatten services from category groups if needed
                let servicesArray: any[] = [];
                if (professionalData?.services && typeof professionalData.services === 'object') {
                  Object.values(professionalData.services).forEach((categoryServices: any) => {
                    if (Array.isArray(categoryServices)) {
                      servicesArray.push(...categoryServices);
                    }
                  });
                }
                professionalData.servicesOffered = servicesArray;
                
                // Update transaction with complete professional data
                setTransaction({
                  ...matchingTransaction,
                  professional: {
                    ...matchingTransaction.professional,
                    _id: professionalData._id || professionalIdFromTransaction,
                    firstName: professionalData.name?.split(' ')[0] || professionalData.userId?.firstName || matchingTransaction.professional?.firstName || 'Professional',
                    lastName: professionalData.name?.split(' ').slice(1).join(' ') || professionalData.userId?.lastName || matchingTransaction.professional?.lastName || 'Name',
                    email: professionalData.email || professionalData.userId?.email || matchingTransaction.professional?.email || 'professional@example.com',
                    fullName: professionalData.name || professionalData.businessName || `${professionalData.userId?.firstName || ''} ${professionalData.userId?.lastName || ''}`.trim() || matchingTransaction.professional?.fullName || 'Professional Name'
                  } as any
                });
                console.log('✅ Professional details updated in transaction');
              } catch (profError) {
                console.error('⚠️ Failed to fetch professional details:', profError);
              }
            }
            
            // Fetch booking details if we have a booking ID
            if (matchingTransaction.booking?._id) {
              try {
                const bookingResponse = await bookingApi.getBookingById(matchingTransaction.booking._id);
                
                console.log('🔍 PaymentSuccess - Booking response:', bookingResponse.data?.data?.booking);
                console.log('🔍 PaymentSuccess - Salon address in booking:', bookingResponse.data?.data?.booking?.salonAddress);
                
                if (bookingResponse.data?.data?.booking) {
                  const booking = bookingResponse.data.data.booking;
                  
                  // Fetch professional profile to get specialties and tagline
                  if (booking.professional?._id) {
                    try {
                      const profResponse = await professionalApi.getPublicProfileById(booking.professional._id);
                      const profData = profResponse.data?.data || profResponse.data;
                      
                      // Enrich booking professional data with specialties and tagline
                      if (profData) {
                        booking.professional = {
                          ...booking.professional,
                          specialties: profData.specialties || profData.serviceSpecialties || [],
                          tagline: profData.tagline || profData.professionalTagline || null
                        };
                        console.log('✅ Enriched professional data with specialties:', {
                          specialties: booking.professional.specialties,
                          tagline: booking.professional.tagline
                        });
                      }
                    } catch (profError) {
                      console.error('⚠️ Failed to fetch professional specialties:', profError);
                    }
                  }
                  
                  setBookingData(booking);
                  
                  // Extract service IDs from booking
                  if (booking.services && Array.isArray(booking.services)) {
                    serviceIdsFromTransaction = booking.services.map((s: any) => s.service?._id).filter(Boolean);
                  }
                  
                  // If booking has professional info, use it to update transaction
                  if (booking.professional && (!matchingTransaction.professional?.fullName || matchingTransaction.professional?.fullName === 'Professional Name')) {
                    const profName = booking.professional.businessName || 
                      `${booking.professional.firstName || ''} ${booking.professional.lastName || ''}`.trim();
                    if (profName) {
                      setTransaction({
                        ...matchingTransaction,
                        professional: {
                          ...matchingTransaction.professional,
                          _id: booking.professional._id || matchingTransaction.professional?._id,
                          firstName: booking.professional.firstName || matchingTransaction.professional?.firstName || 'Professional',
                          lastName: booking.professional.lastName || matchingTransaction.professional?.lastName || 'Name',
                          fullName: profName,
                          businessName: booking.professional.businessName
                        } as any
                      });
                      console.log('✅ Updated professional name from booking:', profName);
                    }
                  }
                  
                  // Also try fetching from appointments to get stylist info (more reliable)
                  if ((!matchingTransaction.professional?.fullName || matchingTransaction.professional?.fullName === 'Professional Name') && 
                      booking.bookingStartTime) {
                    try {
                      const appointmentsResponse = await bookingApi.getMyBookings();
                      const allBookings = [
                        ...(appointmentsResponse?.data?.data?.data?.upcoming || []),
                        ...(appointmentsResponse?.data?.data?.data?.past || []),
                        ...(appointmentsResponse?.data?.data?.data?.cancelled || []),
                        ...(appointmentsResponse?.data?.data?.upcoming || []),
                        ...(appointmentsResponse?.data?.data?.past || []),
                        ...(appointmentsResponse?.data?.data?.cancelled || [])
                      ];
                      
                      const targetStartTime = new Date(booking.bookingStartTime).getTime();
                      const matchingAppointment = allBookings.find((appt: any) => {
                        const apptStartTime = new Date(appt.bookingStartTime || appt.time).getTime();
                        return Math.abs(apptStartTime - targetStartTime) < 5 * 60 * 1000; // 5 minute tolerance
                      });
                      
                      if (matchingAppointment?.stylist?.name) {
                        const stylistName = matchingAppointment.stylist.name;
                        setTransaction({
                          ...matchingTransaction,
                          professional: {
                            ...matchingTransaction.professional,
                            fullName: stylistName,
                            firstName: stylistName.split(' ')[0] || 'Professional',
                            lastName: stylistName.split(' ').slice(1).join(' ') || 'Name',
                            businessName: matchingAppointment.stylist.business
                          } as any
                        });
                        console.log('✅ Updated professional name from appointments stylist:', stylistName);
                      }
                    } catch (apptError) {
                      console.log('⚠️ Could not fetch from appointments for stylist info:', apptError);
                    }
                  }
                  
                  // If transaction metadata doesn't have discount info, populate it from booking transactionDetails
                  if (matchingTransaction && booking.transactionDetails) {
                    const metadata = matchingTransaction.metadata || {};
                    const transactionDetails = booking.transactionDetails;
                    
                    console.log('🔍 PaymentSuccess - Checking discount data:', {
                      transactionMetadata: metadata,
                      bookingTransactionDetails: transactionDetails
                    });
                    
                    // Only update if metadata doesn't already have these values
                    if (!metadata.referralDiscount && transactionDetails.referralDiscount) {
                      metadata.referralDiscount = transactionDetails.referralDiscount.toString();
                      console.log('✅ PaymentSuccess - Added referralDiscount from booking:', transactionDetails.referralDiscount);
                    }
                    if (!metadata.loyaltyDiscount && transactionDetails.loyaltyDiscount) {
                      metadata.loyaltyDiscount = transactionDetails.loyaltyDiscount.toString();
                      console.log('✅ PaymentSuccess - Added loyaltyDiscount from booking:', transactionDetails.loyaltyDiscount);
                    }
                    if (!metadata.walletCredit && transactionDetails.walletCredit) {
                      metadata.walletCredit = transactionDetails.walletCredit.toString();
                      console.log('✅ PaymentSuccess - Added walletCredit from booking:', transactionDetails.walletCredit);
                    }
                    
                    // Update transaction with enriched metadata
                    setTransaction({
                      ...matchingTransaction,
                      metadata: metadata
                    });
                    
                    console.log('✅ PaymentSuccess - Updated transaction metadata:', metadata);
                  }
                  
                  console.log('✅ PaymentSuccess - Booking data set:', {
                    locationType: booking.locationType,
                    salonAddress: booking.salonAddress
                  });
                }
              } catch (bookingError: any) {
                // Don't throw error here, just log it - we can still show transaction info
                console.log('⚠️ Could not fetch booking details, but transaction loaded successfully');
              }
            }
          }
        } catch (transactionError: any) {
          // Check if it's a 404 error (transaction not found yet) - this is expected
          const is404 = transactionError?.response?.status === 404 || 
                       transactionError?.message?.includes('404') ||
                       transactionError?.message?.includes('not found');
          
          if (is404) {
            console.log('ℹ️ Transaction not found yet (expected for new payments), using public endpoint fallback');
          } else {
            console.log('⚠️ Authenticated transaction endpoint failed, trying public endpoint:', transactionError.message);
          }
          // Don't set error yet - try fallback first
        }
        
        // If transaction wasn't loaded, try the public endpoint as fallback
        if (!transactionLoaded) {
          try {
            console.log('🔄 Trying public payment details endpoint...');
              const paymentDetails: any = await transactionApi.getPaymentDetailsBySessionId(sessionId);
              
              
              if (paymentDetails) {
                // Fetch real professional and booking details
                let professionalData: any = null;
                let bookingData: any = null;
                
                // Fetch professional details if professionalId is available
                if (paymentDetails.professionalId) {
                  try {
                    console.log('📞 Fetching professional details for ID:', paymentDetails.professionalId);
                    const profResponse = await professionalApi.getPublicProfileById(paymentDetails.professionalId);
                    professionalData = profResponse.data?.data || profResponse.data;
                    
                    // Flatten services from category groups to a single array for easier lookup
                    // Services come as { "Braids": [...], "Cornrows": [...] } format
                    const servicesArray: any[] = [];
                    if (professionalData?.services && typeof professionalData.services === 'object') {
                      Object.values(professionalData.services).forEach((categoryServices: any) => {
                        if (Array.isArray(categoryServices)) {
                          servicesArray.push(...categoryServices);
                        }
                      });
                    }
                    professionalData.servicesOffered = servicesArray;
                    
                    console.log('✅ Professional details fetched:', {
                      hasData: !!professionalData,
                      name: professionalData?.name,
                      businessName: professionalData?.businessName,
                      servicesCount: servicesArray.length,
                      servicesOffered: servicesArray.map((s: any) => ({ id: s._id, name: s.name, variationName: s.name }))
                    });
                  } catch (profError: any) {
                    console.error('⚠️ Failed to fetch professional details:', {
                      error: profError?.message,
                      response: profError?.response?.data,
                      status: profError?.response?.status
                    });
                  }
                }
                
                // Fetch booking details if bookingId is available
                if (paymentDetails.bookingId) {
                  try {
                    console.log('📞 Fetching booking details for ID:', paymentDetails.bookingId);
                    const bookingResponse = await bookingApi.getBookingById(paymentDetails.bookingId);
                    bookingData = bookingResponse.data.data.booking;
                    
                    // Fetch professional profile to get specialties and tagline
                    if (bookingData?.professional?._id) {
                      try {
                        const profResponse = await professionalApi.getPublicProfileById(bookingData.professional._id);
                        const profData = profResponse.data?.data || profResponse.data;
                        
                        // Enrich booking professional data with specialties and tagline
                        if (profData) {
                          bookingData.professional = {
                            ...bookingData.professional,
                            specialties: profData.specialties || profData.serviceSpecialties,
                            tagline: profData.tagline || profData.professionalTagline
                          };
                        }
                      } catch (profError) {
                        console.error('⚠️ Failed to fetch professional specialties:', profError);
                      }
                    }
                    
                    console.log('✅ Booking details fetched:', bookingData);
                  } catch (bookingError) {
                    console.error('⚠️ Failed to fetch booking details:', bookingError);
                  }
                } else if (paymentDetails.professionalId && paymentDetails.bookingStartTime) {
                  // If no bookingId, try to find the booking from client's appointments
                  // Match by professionalId and bookingStartTime
                  try {
                    console.log('📞 No bookingId, fetching from client appointments...', {
                      professionalId: paymentDetails.professionalId,
                      bookingStartTime: paymentDetails.bookingStartTime
                    });
                    const appointmentsResponse = await bookingApi.getMyBookings();
                    
                    // Extract bookings from response - handle different response structures
                    let rawBookings: any[] = [];
                    const responseData = appointmentsResponse?.data?.data || appointmentsResponse?.data;
                    
                    // Check if response has categorized bookings (upcoming, past, cancelled)
                    if (responseData?.upcoming || responseData?.past || responseData?.cancelled) {
                      rawBookings = [
                        ...(responseData.upcoming || []),
                        ...(responseData.past || []),
                        ...(responseData.cancelled || [])
                      ];
                    } else if (responseData?.data) {
                      // Check if it's an array in data.data
                      rawBookings = Array.isArray(responseData.data) ? responseData.data : [];
                    } else if (Array.isArray(responseData)) {
                      // Direct array
                      rawBookings = responseData;
                    } else if (Array.isArray(appointmentsResponse?.data)) {
                      rawBookings = appointmentsResponse.data;
                    }
                    
                    console.log('📋 Fetched appointments:', {
                      totalBookings: rawBookings.length,
                      sampleBooking: rawBookings[0] ? {
                        id: rawBookings[0]._id || rawBookings[0].id,
                        professionalId: rawBookings[0].professional?._id || rawBookings[0].professional,
                        bookingStartTime: rawBookings[0].bookingStartTime,
                        servicesCount: rawBookings[0].services?.length || 0
                      } : null
                    });
                    
                    // Find booking that matches checkoutSessionId first (most reliable), 
                    // then fall back to professionalId and bookingStartTime
                    const targetStartTime = new Date(paymentDetails.bookingStartTime).getTime();
                    console.log('🔍 Looking for booking with:', {
                      sessionId,
                      professionalId: paymentDetails.professionalId,
                      bookingStartTime: paymentDetails.bookingStartTime,
                      totalBookings: rawBookings.length,
                      bookingsWithSessionId: rawBookings.filter((b: any) => b.checkoutSessionId).length
                    });
                    
                    let matchingBooking = rawBookings.find((booking: any) => {
                      // First try to match by checkoutSessionId (most reliable)
                      return booking.checkoutSessionId === sessionId;
                    });
                    
                    if (matchingBooking) {
                      console.log('✅ Found booking by checkoutSessionId:', matchingBooking._id || matchingBooking.id);
                    } else {
                      console.log('⚠️ No booking found by checkoutSessionId, trying professionalId and time match...');
                      // If not found by checkoutSessionId, try matching by professionalId and bookingStartTime
                      matchingBooking = rawBookings.find((booking: any) => {
                        const bookingProId = booking.professional?._id || booking.professional || booking.stylist?.id;
                        const bookingTime = booking.bookingStartTime ? new Date(booking.bookingStartTime).getTime() : null;
                        
                        // Match within 5 minutes tolerance (in case of timezone differences)
                        const timeMatch = bookingTime && Math.abs(bookingTime - targetStartTime) < 5 * 60 * 1000;
                        const proMatch = bookingProId === paymentDetails.professionalId || 
                                        bookingProId?.toString() === paymentDetails.professionalId?.toString();
                        
                        return proMatch && timeMatch;
                      });
                      
                      if (matchingBooking) {
                        console.log('✅ Found booking by professionalId and time:', matchingBooking._id || matchingBooking.id);
                      }
                    }
                    
                    if (matchingBooking) {
                      bookingData = matchingBooking;
                      
                      // Fetch professional profile to get specialties and tagline
                      const profId = matchingBooking.professional?._id || matchingBooking.professional || matchingBooking.stylist?.id || paymentDetails.professionalId;
                      if (profId) {
                        try {
                          const profResponse = await professionalApi.getPublicProfileById(profId);
                          const profData = profResponse.data?.data || profResponse.data;
                          
                          // Enrich booking professional data with specialties and tagline
                          if (profData && bookingData.professional) {
                            bookingData.professional = {
                              ...bookingData.professional,
                              specialties: profData.specialties || profData.serviceSpecialties,
                              tagline: profData.tagline || profData.professionalTagline
                            };
                          }
                        } catch (profError) {
                          console.error('⚠️ Failed to fetch professional specialties:', profError);
                        }
                      }
                      
                      console.log('✅ Found booking from appointments:', {
                        bookingId: matchingBooking._id || matchingBooking.id,
                        hasServices: !!matchingBooking.services,
                        servicesCount: matchingBooking.services?.length || 0,
                        checkoutSessionId: matchingBooking.checkoutSessionId
                      });
                    } else {
                      console.log('⚠️ No matching booking found in appointments. Booking may not be created yet by webhook.');
                    }
                  } catch (appointmentsError) {
                    console.error('⚠️ Failed to fetch appointments:', appointmentsError);
                  }
                }
                
                // If still no booking data, try to create from serviceIds
                if (!bookingData && paymentDetails.serviceIds && paymentDetails.serviceIds.length > 0) {
                  // If no bookingId but we have serviceIds, try to get services from professional profile
                  try {
                    console.log('📞 No bookingId, but have serviceIds. Creating booking data from professional services...', {
                      serviceIds: paymentDetails.serviceIds,
                      hasProfessionalData: !!professionalData,
                      servicesOffered: professionalData?.servicesOffered?.length || 0
                    });
                    
                    // The professional profile should have servicesOffered, but we'll create a minimal booking structure
                    // with the service IDs we have
                    const services = paymentDetails.serviceIds.map((serviceId: string) => {
                      // Try to find the service in professionalData.servicesOffered if available
                      const service = professionalData?.servicesOffered?.find((s: any) => {
                        const matches = s._id === serviceId || s._id?.toString() === serviceId?.toString();
                        return matches;
                      });
                      
                      console.log(`🔍 Looking for service ${serviceId}:`, {
                        found: !!service,
                        serviceName: service?.name,
                        serviceVariation: service?.variationName
                      });
                      
                      return {
                        service: service ? {
                          _id: service._id,
                          name: service.name,
                          variationName: service.variationName || service.name,
                          price: service.price,
                          duration: service.duration
                        } : {
                          _id: serviceId,
                          name: 'Service',
                          variationName: 'Service'
                        }
                      };
                    });
                    
                    bookingData = {
                      _id: 'pending_booking',
                      services: services,
                      status: 'confirmed',
                      bookingStartTime: paymentDetails.bookingStartTime,
                      bookingEndTime: paymentDetails.bookingEndTime,
                      locationType: paymentDetails.locationType || 'salon'
                    };
                    console.log('✅ Created booking data from service IDs:', {
                      servicesCount: services.length,
                      services: services.map((s: any) => ({
                        id: s.service._id,
                        name: s.service.name,
                        variationName: s.service.variationName
                      }))
                    });
                  } catch (serviceError) {
                    console.error('⚠️ Failed to create booking data from services:', serviceError);
                  }
                }
                
                // Use booking times if available, otherwise use paymentDetails times
                const bookingStartTime = bookingData?.bookingStartTime || paymentDetails.bookingStartTime || new Date().toISOString();
                const bookingEndTime = bookingData?.bookingEndTime || paymentDetails.bookingEndTime || new Date().toISOString();
                
                // Extract professional name from booking stylist if available (this is the most reliable source)
                const professionalNameFromBooking = bookingData?.stylist?.name || bookingData?.stylist?.business || 
                  bookingData?.professional?.businessName || 
                  (bookingData?.professional?.firstName && bookingData?.professional?.lastName 
                    ? `${bookingData.professional.firstName} ${bookingData.professional.lastName}`.trim()
                    : null);
                const professionalIdFromBooking = bookingData?.stylist?.id || bookingData?.professional?._id || bookingData?.professional;
                const professionalTimezoneFromBooking = bookingData?.stylist?.timezone || bookingData?.professional?.timezone;
                
                // Determine professional name - prioritize booking stylist, then professionalData, then fallback
                let professionalFullName = 'Professional Name';
                let professionalFirstName = 'Professional';
                let professionalLastName = 'Name';
                
                console.log('🔍 Extracting professional name:', {
                  hasBooking: !!bookingData,
                  stylistName: bookingData?.stylist?.name,
                  stylistBusiness: bookingData?.stylist?.business,
                  professionalBusinessName: bookingData?.professional?.businessName,
                  professionalFirstName: bookingData?.professional?.firstName,
                  professionalLastName: bookingData?.professional?.lastName,
                  professionalNameFromBooking,
                  hasProfessionalData: !!professionalData,
                  professionalDataName: professionalData?.name,
                  professionalDataBusinessName: professionalData?.businessName,
                  professionalDataUserId: professionalData?.userId ? {
                    firstName: professionalData.userId.firstName,
                    lastName: professionalData.userId.lastName,
                    businessName: professionalData.userId.businessName
                  } : null
                });
                
                if (professionalNameFromBooking && professionalNameFromBooking !== 'undefined' && professionalNameFromBooking !== 'null' && professionalNameFromBooking.trim() !== '') {
                  // Use name from booking (most reliable)
                  professionalFullName = professionalNameFromBooking.trim();
                  const nameParts = professionalNameFromBooking.split(' ').filter((p: string) => p && p !== 'undefined' && p !== 'null' && p.trim() !== '');
                  professionalFirstName = nameParts[0] || 'Professional';
                  professionalLastName = nameParts.slice(1).join(' ') || 'Name';
                  console.log('✅ Using professional name from booking:', professionalFullName);
                } else if (professionalData) {
                  // Use from professionalData - check all possible fields
                  let profName: string | null = null;
                  
                  // Try name field first
                  if (professionalData.name && professionalData.name !== 'undefined' && professionalData.name !== 'null' && professionalData.name.trim() !== '') {
                    profName = professionalData.name.trim();
                  }
                  // Then try businessName
                  else if (professionalData.businessName && professionalData.businessName !== 'undefined' && professionalData.businessName !== 'null' && professionalData.businessName.trim() !== '') {
                    profName = professionalData.businessName.trim();
                  }
                  // Then try userId fields
                  else if (professionalData.userId) {
                    if (professionalData.userId.businessName && professionalData.userId.businessName.trim() !== '') {
                      profName = professionalData.userId.businessName.trim();
                    } else if (professionalData.userId.firstName && professionalData.userId.lastName) {
                      profName = `${professionalData.userId.firstName} ${professionalData.userId.lastName}`.trim();
                    } else if (professionalData.userId.firstName) {
                      profName = professionalData.userId.firstName.trim();
                    }
                  }
                  
                  if (profName && profName !== 'undefined' && profName !== 'null' && profName.trim() !== '') {
                    professionalFullName = profName;
                    const nameParts = profName.split(' ').filter((p: string) => p && p !== 'undefined' && p !== 'null' && p.trim() !== '');
                    professionalFirstName = nameParts[0] || professionalData.userId?.firstName || 'Professional';
                    professionalLastName = nameParts.slice(1).join(' ') || professionalData.userId?.lastName || 'Name';
                    console.log('✅ Using professional name from professionalData:', professionalFullName);
                  } else {
                    console.log('⚠️ No valid professional name found in professionalData');
                  }
                } else {
                  console.log('⚠️ No professionalData available');
                }
                
                console.log('📝 Setting transaction with:', {
                  professionalName: professionalFullName,
                  professionalFirstName,
                  professionalLastName,
                  hasBooking: !!bookingData,
                  bookingServices: bookingData?.services?.length || 0,
                  professionalNameFromBooking,
                  professionalNameFromData: professionalData?.name
                });
                
                // Create transaction structure from real booking data and payment details
                // If we have real booking data, use it; otherwise create minimal structure from payment details
                const transactionData = {
                  _id: bookingData?._id || `payment_${sessionId.slice(-8)}`,
                  transactionId: `TXN_${sessionId.slice(-8).toUpperCase()}`,
                  booking: bookingData ? {
                    ...bookingData,
                    bookingStartTime: bookingStartTime,
                    bookingEndTime: bookingEndTime,
                    status: bookingData.status || 'confirmed',
                    // Ensure services are included
                    services: bookingData.services || []
                  } : {
                    _id: paymentDetails.bookingId || 'pending_booking',
                    bookingStartTime: bookingStartTime,
                    bookingEndTime: bookingEndTime,
                    status: 'confirmed',
                    locationType: paymentDetails.locationType || 'salon',
                    // Include services from payment details if available
                    services: paymentDetails.serviceIds?.map((serviceId: string) => {
                      const service = professionalData?.servicesOffered?.find((s: any) => {
                        return s._id === serviceId || s._id?.toString() === serviceId?.toString();
                      });
                      return {
                        service: service ? {
                          _id: service._id,
                          name: service.name,
                          variationName: service.variationName || service.name,
                          price: service.price,
                          duration: service.duration
                        } : {
                          _id: serviceId,
                          name: 'Service',
                          variationName: 'Service'
                        }
                      };
                    }) || []
                  },
                  client: {
                    _id: bookingData?.client?._id || bookingData?.client || 'client',
                    firstName: bookingData?.client?.firstName || 'Client',
                    lastName: bookingData?.client?.lastName || 'Name',
                    email: paymentDetails.customerEmail || bookingData?.client?.email || 'client@example.com',
                    fullName: bookingData?.client?.fullName || `${bookingData?.client?.firstName || 'Client'} ${bookingData?.client?.lastName || 'Name'}`.trim() || 'Client Name'
                  },
                  professional: {
                    _id: professionalIdFromBooking || professionalData?._id || paymentDetails.professionalId || 'professional',
                    firstName: professionalFirstName,
                    lastName: professionalLastName,
                    email: professionalData?.email || professionalData?.userId?.email || 'professional@example.com',
                    fullName: professionalFullName,
                    timezone: professionalTimezoneFromBooking || professionalData?.timezone || 'America/Toronto'
                  },
                  amounts: {
                    total: Math.round(paymentDetails.amountTotal * 100), // Convert to cents
                    serviceAmount: Math.round(paymentDetails.serviceTotal * 100),
                    productAmount: Math.round(paymentDetails.productTotal * 100),
                    travelFee: Math.round(paymentDetails.travelFee * 100),
                    commission: Math.round((paymentDetails.amountTotal - paymentDetails.professionalAmount) * 100), // Calculate commission
                    stripeFee: Math.round(paymentDetails.stripeFee * 100),
                    tax: Math.round(paymentDetails.taxes * 100),
                    professionalAmount: Math.round(paymentDetails.professionalAmount * 100),
                    refundAmount: 0
                  },
                  formattedAmounts: {
                    total: paymentDetails.amountTotal.toFixed(2),
                    serviceAmount: paymentDetails.serviceTotal.toFixed(2),
                    productAmount: paymentDetails.productTotal.toFixed(2),
                    travelFee: paymentDetails.travelFee.toFixed(2),
                    commission: (paymentDetails.amountTotal - paymentDetails.professionalAmount).toFixed(2),
                    stripeFee: paymentDetails.stripeFee.toFixed(2),
                    tax: paymentDetails.taxes.toFixed(2),
                    professionalAmount: paymentDetails.professionalAmount.toFixed(2),
                    refundAmount: '0.00'
                  },
                  stripe: {
                    checkoutSessionId: paymentDetails.sessionId
                  },
                  metadata: {
                    isDepositOnly: paymentDetails.isDepositPayment,
                    currency: paymentDetails.currency,
                    professionalPlan: 'free' as const,
                    commissionRate: 0.10,
                    context: paymentDetails.isDepositPayment ? 'deposit_payment' : 'booking_payment',
                    loyaltyDiscount: paymentDetails.loyaltyDiscount?.toString() || '0',
                    referralDiscount: paymentDetails.referralDiscount?.toString() || '0',
                    walletCredit: paymentDetails.walletCredit?.toString() || '0'
                  },
                  status: paymentDetails.paymentStatus === 'paid' ? 'completed' : 'pending',
                  paymentMethod: 'card',
                  type: paymentDetails.isDepositPayment ? 'deposit' : 'full_payment',
                  timestamps: {
                    initiated: new Date().toISOString(),
                    completed: paymentDetails.paymentStatus === 'paid' ? new Date().toISOString() : undefined
                  },
                  createdAt: paymentDetails.createdAt,
                  updatedAt: new Date().toISOString()
                } as any;
                
                // Set booking data if we fetched it or created it
                if (bookingData) {
                  setBookingData(bookingData);
                  console.log('✅ Booking data set:', {
                    hasServices: !!bookingData.services,
                    servicesCount: bookingData.services?.length || 0,
                    firstService: bookingData.services?.[0]?.service?.variationName || bookingData.services?.[0]?.service?.name
                  });
                } else if (paymentDetails.bookingStartTime && paymentDetails.bookingEndTime) {
                  // Create minimal booking data from payment details with services from professional profile
                  const services = paymentDetails.serviceIds?.map((serviceId: string) => {
                    // Try to find the service in professionalData.servicesOffered if available
                    const service = professionalData?.servicesOffered?.find((s: any) => {
                      return s._id === serviceId || s._id?.toString() === serviceId?.toString();
                    });
                    return {
                      service: service ? {
                        _id: service._id,
                        name: service.name,
                        variationName: service.variationName || service.name,
                        price: service.price,
                        duration: service.duration
                      } : {
                        _id: serviceId,
                        name: 'Service',
                        variationName: 'Service'
                      }
                    };
                  }) || [];
                  
                  const minimalBookingData = {
                    _id: paymentDetails.bookingId || 'mock_booking',
                    bookingStartTime: paymentDetails.bookingStartTime,
                    bookingEndTime: paymentDetails.bookingEndTime,
                    status: 'confirmed',
                    locationType: paymentDetails.locationType || 'salon',
                    services: services
                  };
                  
                  setBookingData(minimalBookingData as any);
                  console.log('✅ Booking data set from payment details with services:', {
                    servicesCount: services.length,
                    services: services.map((s: any) => s.service?.variationName || s.service?.name)
                  });
                }
                
                // Log the transaction before setting it
                console.log('📝 Setting transaction with:', {
                  professionalName: transactionData.professional?.fullName,
                  hasBooking: !!transactionData.booking,
                  bookingServices: transactionData.booking?.services?.length || 0,
                  isRealBooking: !!bookingData && bookingData._id !== 'pending_booking' && bookingData._id !== 'mock_booking'
                });
                
                setTransaction(transactionData);
                console.log('✅ Transaction set from payment details and booking data');
              } else {
                throw new Error('Payment details not found for this session');
              }
            } catch (publicError: any) {
              console.error('❌ Public endpoint also failed:', publicError);
              const errorMessage = publicError?.response?.data?.message || 
                                 publicError?.message || 
                                 'Unable to load payment details. Please contact support if this issue persists.';
              throw new Error(errorMessage);
          }
        }

        // Note: We're now using API data instead of localStorage for booking details
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load payment details');
      } finally {
        setLoading(false);
        // Invalidate wallet balance query to refresh it after payment
        queryClient.invalidateQueries({ queryKey: ['referralLink'] });
      }
    };

    loadData();
  }, []);

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleViewBookings = () => {
    navigate('/my-appointments');
  };

  const formatAddress = (address: string | { address?: string; city?: string; province?: string; postalCode?: string } | undefined) => {
    if (!address) return t('paymentSuccess.notSpecified');
    if (typeof address === 'string') return address;
    if (typeof address === 'object') {
      const parts = [];
      if (address.address) parts.push(address.address);
      if (address.city) parts.push(address.city);
      if (address.province) parts.push(address.province);
      if (address.postalCode) parts.push(address.postalCode);
      return parts.join(', ');
    }
    return t('paymentSuccess.notSpecified');
  };

  const generateBookingReference = (bookingId: string | undefined): string => {
    if (!bookingId) return 'N/A';
    return bookingId.toString().slice(-8).toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader size="lg" text={t('paymentSuccess.loadingPaymentDetails')} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('paymentSuccess.errorLoadingPayment')}</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleBackToHome}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t('paymentSuccess.backToHome')}
          </button>
        </div>
      </div>
    );
  }

  // Debug: Check what data we have
  
  // Debug service details specifically
  if (bookingData?.services) {
  }

  // Show simplified success page if no booking data is available
  if (!bookingData) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleBackToHome}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>{t('paymentSuccess.backToHome')}</span>
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <span className="text-lg font-semibold text-green-600">{t('paymentSuccess.paymentSuccessful')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Success Header */}
            <div className="bg-green-500 p-6 text-white text-center">
              <CheckCircle className="h-16 w-16 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">{t('paymentSuccess.paymentSuccessful')}</h1>
              <p className="text-green-100">{t('paymentSuccess.paymentProcessed')}</p>
            </div>

            {/* Basic Booking Info from Transaction */}
            {transaction && (
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('paymentSuccess.bookingInformation')}</h2>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">{t('paymentSuccess.professional')}</p>
                      <p className="text-gray-900">
                        {(() => {
                          // First try transaction.professional
                          const fullName = transaction.professional?.fullName;
                          const firstName = transaction.professional?.firstName;
                          const lastName = transaction.professional?.lastName;
                          
                          // Then try bookingData.stylist (most reliable source from appointments API)
                          const stylistName = (bookingData as any)?.stylist?.name || (bookingData as any)?.stylist?.business;
                          const stylistFirstName = (bookingData as any)?.stylist?.name?.split(' ')[0];
                          const stylistLastName = (bookingData as any)?.stylist?.name?.split(' ').slice(1).join(' ');
                          
                          // Debug logging
                          console.log('🔍 Professional name extraction:', {
                            transactionFullName: fullName,
                            transactionFirstName: firstName,
                            transactionLastName: lastName,
                            stylistName,
                            stylistBusiness: (bookingData as any)?.stylist?.business,
                            hasBookingData: !!bookingData,
                            hasStylist: !!(bookingData as any)?.stylist
                          });
                          
                          // Priority: stylist name > transaction fullName > transaction firstName+lastName > fallback
                          if (stylistName && stylistName !== 'undefined' && stylistName !== 'null' && stylistName.trim() !== '') {
                            console.log('✅ Using stylist name:', stylistName);
                            return stylistName;
                          }
                          
                          if (fullName && fullName !== 'undefined' && fullName !== 'null' && fullName !== 'Professional Name' && fullName.trim() !== '') {
                            console.log('✅ Using transaction fullName:', fullName);
                            return fullName;
                          }
                          
                          if (firstName && lastName && firstName !== 'undefined' && lastName !== 'undefined' && firstName.trim() !== '' && lastName.trim() !== '') {
                            const combined = `${firstName} ${lastName}`.trim();
                            console.log('✅ Using transaction firstName+lastName:', combined);
                            return combined;
                          }
                          
                          if (stylistFirstName && stylistLastName && stylistFirstName.trim() !== '' && stylistLastName.trim() !== '') {
                            const combined = `${stylistFirstName} ${stylistLastName}`.trim();
                            console.log('✅ Using stylist firstName+lastName:', combined);
                            return combined;
                          }
                          
                          if (firstName && firstName !== 'undefined' && firstName.trim() !== '') {
                            console.log('✅ Using transaction firstName:', firstName);
                            return firstName;
                          }
                          
                          if (stylistFirstName && stylistFirstName.trim() !== '') {
                            console.log('✅ Using stylist firstName:', stylistFirstName);
                            return stylistFirstName;
                          }
                          
                          console.log('⚠️ No professional name found, using fallback');
                          return 'Professional';
                        })()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">{t('paymentSuccess.dateTime')}</p>
                      <p className="text-gray-900">
                        {formatDateInTimezone(new Date(transaction.booking?.bookingStartTime), getBrowserTimezone(), { 
                          weekday: 'long', 
                          month: 'long', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })} at {formatTimeInTimezone(new Date(transaction.booking?.bookingStartTime), getBrowserTimezone(), { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <DollarSign className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">{t('paymentSuccess.paymentMethod')}</p>
                      <p className="text-gray-900 capitalize">
                        {transaction.paymentMethod === 'card' ? t('paymentSuccess.creditDebitCard') : 
                         transaction.paymentMethod === 'interac' ? t('paymentSuccess.interacETransfer') : 
                         transaction.paymentMethod}
                      </p>
                    </div>
                  </div>

                  {/* Location/Address */}
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">{t('paymentSuccess.location')}</p>
                      {(() => {
                        // Type assertion for metadata with additional properties
                        const metadata: Record<string, any> = transaction.metadata as any;
                        const bookingDataTyped = bookingData as BookingData | null;
                        const locationType = metadata?.locationType || bookingDataTyped?.locationType;
                        
                        // Parse addresses from metadata (may be JSON strings)
                        let clientAddress = bookingDataTyped?.clientAddress;
                        if (!clientAddress && metadata?.clientAddress) {
                          try {
                            clientAddress = JSON.parse(metadata.clientAddress);
                          } catch {
                            clientAddress = metadata.clientAddress;
                          }
                        }
                        
                        let professionalAddress = bookingDataTyped?.professionalAddress;
                        if (!professionalAddress && metadata?.professionalAddress) {
                          try {
                            professionalAddress = JSON.parse(metadata.professionalAddress);
                          } catch {
                            professionalAddress = metadata.professionalAddress;
                          }
                        }
                        
                        let locationText = t('paymentSuccess.notSpecified');
                        if (locationType === 'home') locationText = t('paymentSuccess.clientHome');
                        else if (locationType === 'professional_home') locationText = t('paymentSuccess.professionalHome');
                        else if (locationType === 'salon') locationText = t('paymentSuccess.salonStudio');
                        else if (locationType) locationText = String(locationType);
                        
                        return (
                          <>
                            <p className="text-gray-900 capitalize">{locationText}</p>
                            {locationType === 'home' && (
                              clientAddress && clientAddress !== '' ? (
                                <p className="text-sm text-gray-600 mt-1">
                                  {formatAddress(clientAddress as any)}
                                </p>
                              ) : (
                                <p className="text-sm text-gray-500 italic mt-1">{t('paymentSuccess.addressNotProvided')}</p>
                              )
                            )}
                            {locationType === 'professional_home' && (
                              <>
                                {(() => {
                                  // First priority: Use professionalAddress (home address) if available
                                  const profAddress = professionalAddress as any;
                                  if (profAddress && profAddress !== '' && 
                                      (typeof profAddress === 'object' 
                                        ? profAddress.address?.trim() 
                                        : String(profAddress).trim())) {
                                    return (
                                      <p className="text-sm text-gray-600 mt-1">
                                        {formatAddress(profAddress)}
                                      </p>
                                    );
                                  }
                                  
                                  // Second priority: Use salonAddress (business address) as fallback
                                  const bookingDataSalonAddress = (bookingData as any)?.salonAddress;
                                  if (bookingDataSalonAddress && bookingDataSalonAddress.address && 
                                      bookingDataSalonAddress.address.trim() !== '') {
                                    return (
                                      <p className="text-sm text-gray-600 mt-1">
                                        {formatAddress(bookingDataSalonAddress)}
                                      </p>
                                    );
                                  }
                                  
                                  // Fallback message
                                  return (
                                    <p className="text-sm text-gray-500 italic mt-1">{t('paymentSuccess.addressNotProvided')}</p>
                                  );
                                })()}
                              </>
                            )}
                            {locationType === 'salon' && (
                              <>
                                {(() => {
                                  // First check bookingData for salonAddress
                                  const bookingDataTyped = bookingData as BookingData | null;
                                  console.log('🔍 PaymentSuccess - Rendering salon location:', {
                                    hasBookingData: !!bookingDataTyped,
                                    salonAddress: bookingDataTyped?.salonAddress,
                                    locationType: locationType
                                  });
                                  
                                  if (bookingDataTyped?.salonAddress && bookingDataTyped.salonAddress.address && 
                                      bookingDataTyped.salonAddress.address.trim() !== '') {
                                    console.log('✅ PaymentSuccess - Using salon address:', bookingDataTyped.salonAddress);
                                    return (
                                      <p className="text-sm text-gray-600 mt-1">
                                        {formatAddress(bookingDataTyped.salonAddress)}
                                      </p>
                                    );
                                  }
                                  
                                  // Fallback to business name
                                  console.log('⚠️ PaymentSuccess - No salon address, using business name');
                                  return (
                                    <p className="text-sm text-gray-600 mt-1">
                                      {metadata?.professionalBusinessName || 
                                       bookingDataTyped?.professional?.businessName ||
                                       (transaction.professional as any)?.businessName ||
                                       'Professional Location'}
                                    </p>
                                  );
                                })()}
                              </>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* Service Details from Transaction */}
                {transaction.amounts && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('paymentSuccess.serviceDetails')}</h3>
                    
                    {/* Service Information */}
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3 mb-2">
                        <Scissors className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">{t('paymentSuccess.service')}</p>
                          <p className="text-gray-900 font-medium">
                            {(bookingData as any)?.services?.[0]?.service?.variationName || 
                             (bookingData as any)?.services?.[0]?.service?.name || 
                             (transaction.metadata?.context === 'deposit_payment' ? t('paymentSuccess.professionalServiceDeposit') : t('paymentSuccess.professionalService'))}
                          </p>
                          {(bookingData as any)?.services?.[0]?.service?.duration && (
                            <p className="text-xs text-gray-500">
                              {t('paymentSuccess.duration').replace('{minutes}', String((bookingData as any).services[0].service.duration))}
                            </p>
                          )}
                          <p className="text-xs text-gray-500">
                            {(bookingData as any)?.services?.[0]?.service?._id ? 
                              t('paymentSuccess.serviceId').replace('{id}', (bookingData as any).services[0].service._id) : 
                              t('paymentSuccess.serviceDetailsAvailable')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {(() => {
                          const first = (bookingData as any)?.services?.[0];
                          const svc: any = first?.service || {};
                          const discounted = calculateDiscountedPrice(svc);
                          const showOriginal = isPromotionActive(svc) && typeof svc.price === 'number' && svc.price > discounted;
                          // If we have multiple services, compute total discounted
                          const totalDiscounted = Array.isArray((bookingData as any)?.services)
                            ? (bookingData as any).services.reduce((sum: number, s: any) => sum + calculateDiscountedPrice(s.service), 0)
                            : discounted || 0;
                          return (
                            <>
                              {showOriginal && (
                                <p className="text-sm text-gray-500 line-through">${(svc.price ?? 0).toFixed ? svc.price.toFixed(2) : (svc.price || 0)}</p>
                              )}
                              <p className="font-medium text-gray-900">${totalDiscounted.toFixed ? totalDiscounted.toFixed(2) : totalDiscounted}</p>
                              <p className="text-xs text-gray-500">Service amount</p>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {/* All Services from Booking Data */}
                    {(bookingData as any)?.services && (bookingData as any).services.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">{t('paymentSuccess.bookedServices')}</h4>
                        <div className="space-y-2">
                          {(bookingData as any).services.map((serviceItem: any, index: number) => (
                            <div key={index} className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded-lg">
                              <div>
                                <p className="text-gray-900 font-medium">
                                  {serviceItem.service?.variationName || serviceItem.service?.name || 'Service'}
                                </p>
                                {serviceItem.service?.duration && (
                                  <p className="text-sm text-gray-500">{t('paymentSuccess.duration').replace('{minutes}', String(serviceItem.service.duration))}</p>
                                )}
                                {/* Removed fallback; rely on promo fields populated from backend */}
                          {/* Promotion details if active and not expired */}
                          {(() => {
                            const svc: any = serviceItem.service || {};
                            const activePromo = svc.isOnPromotion && svc.promoDiscountType && svc.promoDiscountValue && (!svc.promoEndDate || new Date(svc.promoEndDate) >= new Date());
                            if (!activePromo) return null;
                            return (
                              <div className="flex items-center gap-2 text-xs mt-1">
                                <span className="text-gray-500 line-through">${svc.price}</span>
                                <span className="text-green-600 font-medium">
                                  {svc.promoDiscountType === 'percentage' ? `${svc.promoDiscountValue}% off` : `$${svc.promoDiscountValue} off`}
                                </span>
                                {svc.promoDescription && (
                                  <span className="text-gray-500">• {svc.promoDescription}</span>
                                )}
                                {svc.promoEndDate && new Date(svc.promoEndDate) >= new Date() && (
                                  <span className="text-gray-400">(ends {new Date(svc.promoEndDate).toLocaleDateString()})</span>
                                )}
                              </div>
                            );
                          })()}
                          
                                {serviceItem.service?._id && (
                                  <p className="text-xs text-gray-400">{t('paymentSuccess.serviceId').replace('{id}', serviceItem.service._id)}</p>
                                )}
                              </div>
                              <div className="text-right">
                                {(() => {
                                  const svc: any = serviceItem.service || {};
                                  const discounted = calculateDiscountedPrice(svc);
                                  const showOriginal = isPromotionActive(svc) && typeof svc.price === 'number' && svc.price > discounted;
                                  return (
                                    <>
                                      {showOriginal && (
                                        <p className="text-sm text-gray-500 line-through">${(svc.price ?? 0).toFixed ? svc.price.toFixed(2) : (svc.price || 0)}</p>
                                      )}
                                      <p className="font-medium text-gray-900">${discounted.toFixed ? discounted.toFixed(2) : discounted}</p>
                                    </>
                                  );
                                })()}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Financial Breakdown */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <p className="text-gray-900 font-medium">{t('paymentSuccess.serviceAmount')}</p>
                          <p className="text-sm text-gray-500">{t('paymentSuccess.professionalService')}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">${transaction.formattedAmounts?.serviceAmount || '0.00'}</p>
                        </div>
                      </div>
                      
                      {transaction.amounts.productAmount > 0 && (
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <div>
                            <p className="text-gray-900 font-medium">{t('paymentSuccess.productAmount')}</p>
                            <p className="text-sm text-gray-500">{t('paymentSuccess.additionalProducts')}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900">${transaction.formattedAmounts?.productAmount || '0.00'}</p>
                          </div>
                        </div>
                      )}

                      {transaction.amounts.travelFee > 0 && (
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <div>
                            <p className="text-gray-900 font-medium">{t('paymentSuccess.travelFee')}</p>
                            <p className="text-sm text-gray-500">{t('paymentSuccess.travelToLocation')}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900">${transaction.formattedAmounts?.travelFee || '0.00'}</p>
                          </div>
                        </div>
                      )}

                      {/* Discounts Section */}
                      {(() => {
                        const metadata: any = transaction.metadata || {};
                        const loyaltyDiscount = parseFloat(metadata.loyaltyDiscount || '0');
                        const referralDiscount = parseFloat(metadata.referralDiscount || '0');
                        const walletCredit = parseFloat(metadata.walletCredit || '0');
                        
                        if (loyaltyDiscount > 0 || referralDiscount > 0 || walletCredit > 0) {
                          return (
                            <>
                              {loyaltyDiscount > 0 && (
                                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                  <div>
                                    <p className="text-gray-900 font-medium">{t('paymentSuccess.rewardsDiscount')}</p>
                                    <p className="text-sm text-gray-500">{t('paymentSuccess.loyaltyRewardApplied')}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-medium text-green-600">-${loyaltyDiscount.toFixed(2)}</p>
                                  </div>
                                </div>
                              )}
                              {referralDiscount > 0 && (
                                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                  <div>
                                    <p className="text-gray-900 font-medium">{t('paymentSuccess.referralDiscount')}</p>
                                    <p className="text-sm text-gray-500">{t('paymentSuccess.referralRewardApplied')}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-medium text-green-600">-${referralDiscount.toFixed(2)}</p>
                                  </div>
                                </div>
                              )}
                              {walletCredit > 0 && (
                                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                  <div>
                                    <p className="text-gray-900 font-medium">{t('paymentSuccess.walletCredit')}</p>
                                    <p className="text-sm text-gray-500">{t('paymentSuccess.walletCreditApplied')}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-medium text-green-600">-${walletCredit.toFixed(2)}</p>
                                  </div>
                                </div>
                              )}
                            </>
                          );
                        }
                        return null;
                      })()}

                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <p className="text-gray-900 font-medium">{t('paymentSuccess.tax')}</p>
                          <p className="text-sm text-gray-500">{t('paymentSuccess.applicableTaxes')}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">${transaction.formattedAmounts?.tax || '0.00'}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <p className="text-gray-900 font-medium">{t('paymentSuccess.processingFee')}</p>
                          <p className="text-sm text-gray-500">{t('paymentSuccess.paymentProcessing')}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">${transaction.formattedAmounts?.stripeFee || '0.00'}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <div>
                          <p className="text-gray-900 font-semibold">{t('paymentSuccess.total')}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900 text-lg">${transaction.formattedAmounts?.total || '0.00'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Transaction Summary */}
            {transaction && (() => {
              return (
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('paymentSuccess.paymentSummary')}</h2>
                  {(() => {
                    const discountedServiceTotal = Array.isArray((bookingData as any)?.services)
                      ? (bookingData as any).services.reduce((sum: number, s: any) => sum + calculateDiscountedPrice(s.service), 0)
                      : undefined;
                    return <TransactionSummary transaction={transaction} discountedServiceTotal={discountedServiceTotal} />;
                  })()}
                
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={handleBackToHome}
                      className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      {t('paymentSuccess.backToHome')}
                    </button>
                    <button
                      onClick={handleViewBookings}
                      className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                      {t('paymentSuccess.viewMyBookings')}
                    </button>
                  </div>
                </div>
              </div>
              );
            })()}
          </div>
        </div>
      </div>
    );
  }

  // Calculate totals from transaction if available, otherwise from booking
  const serviceTotal = transaction?.formattedAmounts?.serviceAmount 
    ? parseFloat(transaction.formattedAmounts.serviceAmount)
    : bookingData?.services?.reduce((sum: number, s: any) => {
        const svc: any = s.service || {};
        return sum + (s.priceAtBooking || calculateDiscountedPrice(svc));
      }, 0) || 0;

  const productTotal = transaction?.formattedAmounts?.productAmount
    ? parseFloat(transaction.formattedAmounts.productAmount)
    : bookingData?.products?.reduce((sum: number, p: any) => {
        return sum + (p.priceAtBooking || p.product?.price || 0);
      }, 0) || 0;

  const travelFee = transaction?.formattedAmounts?.travelFee 
    ? parseFloat(transaction.formattedAmounts.travelFee)
    : 0;

  const taxAmount = transaction?.formattedAmounts?.tax 
    ? parseFloat(transaction.formattedAmounts.tax)
    : bookingData?.taxAmount || 0;

  const stripeFee = transaction?.formattedAmounts?.stripeFee 
    ? parseFloat(transaction.formattedAmounts.stripeFee)
    : bookingData?.stripeFee || 0;

  // Get discounts from transaction metadata
  const metadata: any = transaction?.metadata || {};
  const loyaltyDiscount = parseFloat(metadata.loyaltyDiscount || '0');
  const referralDiscount = parseFloat(metadata.referralDiscount || '0');
  const walletCredit = parseFloat(metadata.walletCredit || '0');
  const totalDiscounts = loyaltyDiscount + referralDiscount + walletCredit;

  const baseTotal = serviceTotal + productTotal + travelFee;
  const subtotal = transaction?.formattedAmounts?.serviceAmount 
    ? parseFloat(transaction.formattedAmounts.serviceAmount) + (parseFloat(transaction.formattedAmounts.productAmount || '0')) + travelFee
    : baseTotal;

  const finalTotal = transaction?.formattedAmounts?.total 
    ? parseFloat(transaction.formattedAmounts.total)
    : subtotal + taxAmount + stripeFee - totalDiscounts;

  const depositAmount = transaction?.amounts?.depositBase 
    ? transaction.amounts.depositBase / 100
    : bookingData?.depositAmount || 0;

  const remainingAmount = transaction?.amounts?.remainingAmount 
    ? (transaction.amounts.remainingAmount / 100)
    : bookingData?.remainingAmount || 0;

  const isDepositOnly = transaction?.metadata?.isDepositOnly || bookingData?.isDepositOnly || false;

  const bookingReference = generateBookingReference(bookingData?._id);

  // Get professional name
  const getProfessionalName = () => {
    if (bookingData?.professional?.businessName) {
      return bookingData.professional.businessName;
    }
    if (bookingData?.professional?.firstName && bookingData?.professional?.lastName) {
      return `${bookingData.professional.firstName} ${bookingData.professional.lastName}`;
    }
    if (transaction?.professional?.fullName) {
      return transaction.professional.fullName;
    }
    if (transaction?.professional?.firstName && transaction?.professional?.lastName) {
      return `${transaction.professional.firstName} ${transaction.professional.lastName}`;
    }
    return 'Professional';
  };

  // Format date and time
  const formattedDateFull = bookingData ? formatDateInTimezone(bookingData.bookingStartTime, undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }) : '';
  
  // Split date into day and date parts
  const dateParts = formattedDateFull ? formattedDateFull.split(', ') : [];
  const dayName = dateParts[0] || '';
  const datePart = dateParts.slice(1).join(', ') || '';

  const startTime = bookingData ? formatTimeInTimezone(bookingData.bookingStartTime, undefined, {
    hour: '2-digit',
    minute: '2-digit'
  }) : '';
  
  const endTime = bookingData ? formatTimeInTimezone(bookingData.bookingEndTime, undefined, {
    hour: '2-digit',
    minute: '2-digit'
  }) : '';

  // Calculate duration in hours
  const durationHours = bookingData && bookingData.bookingStartTime && bookingData.bookingEndTime
    ? Math.round((new Date(bookingData.bookingEndTime).getTime() - new Date(bookingData.bookingStartTime).getTime()) / (1000 * 60 * 60) * 10) / 10
    : 0;

  // Get client location address
  const getClientLocationAddress = () => {
    if (bookingData?.locationType === 'home' && bookingData?.clientAddress) {
      return formatAddress(bookingData.clientAddress);
    } else if (bookingData?.locationType === 'professional_home' && bookingData?.professionalAddress) {
      return formatAddress(bookingData.professionalAddress);
    } else if (bookingData?.locationType === 'salon' && bookingData?.salonAddress) {
      return formatAddress(bookingData.salonAddress);
    }
    return t('paymentSuccess.notSpecified');
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12 lg:py-16">
        {/* Header Banner with Credit Cards */}
        <div className="rounded-2xl p-6 md:p-8 mb-8 relative overflow-hidden" style={{ background: 'rgba(255, 99, 233, 0.2)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
          <div className="flex items-center gap-6 relative z-10">
            {/* Credit Card Graphics - Left Side */}
            <div className="hidden md:flex items-center relative flex-shrink-0">
              <img src="/BookingDetailsIcon/11 2.png" alt="Payment Cards" className="h-16 w-auto object-contain" />
      </div>

            {/* Text Content - Right Side */}
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">{t('paymentSuccess.paymentConfirmed')}</h1>
              <p className="text-pink-500 text-sm md:text-base">
                    {t('paymentSuccess.bookingCreated')}
                  </p>
                </div>
              </div>
            </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}>
          {/* Professional Details Section */}
          {bookingData?.professional && (
            <div className="px-6 py-6 relative">
              <div className="absolute bottom-0 left-6 right-6 h-px" style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}></div>
              <div className="flex items-center gap-4">
                {bookingData.professional.avatar && (
                  <img 
                    src={bookingData.professional.avatar} 
                    alt={getProfessionalName()}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-800 truncate">
                    {bookingData.professional.businessName || getProfessionalName()}
                  </h3>
                  {(() => {
                    // Show first specialty if available, otherwise fallback to first tagline (matching ServiceCard logic)
                    const specialties = bookingData.professional.specialties;
                    const tagline = bookingData.professional.tagline;
                    
                    console.log('🔍 Professional display data:', {
                      hasSpecialties: !!specialties,
                      specialtiesLength: Array.isArray(specialties) ? specialties.length : 0,
                      specialties,
                      hasTagline: !!tagline,
                      taglineType: typeof tagline,
                      tagline
                    });
                    
                    const displayText = (specialties && Array.isArray(specialties) && specialties.length > 0)
                      ? specialties[0]
                      : (tagline && Array.isArray(tagline) && tagline.length > 0)
                        ? tagline[0]
                        : (typeof tagline === 'string' && tagline.trim())
                          ? tagline
                          : null;
                    
                    return displayText ? (
                      <p className="text-sm text-gray-500 line-clamp-1 mt-1">
                        {displayText}
                      </p>
                    ) : null;
                  })()}
                  </div>
                </div>
            </div>
          )}

          {/* Booking Details Header */}
          <div className="px-6 py-6 relative">
            <div className="absolute bottom-0 left-6 right-6 h-px" style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}></div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">{t('paymentSuccess.bookingDetails')}</h2>
            <p className="text-sm text-gray-500">{t('paymentSuccess.completeBookingDetails')}</p>
          </div>

          {/* Four Info Sections - Horizontal Layout */}
          <div className="px-6 py-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            <div className="absolute bottom-0 left-6 right-6 h-px" style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}></div>
            {/* Date */}
            <div className="flex flex-col items-center text-center">
              <img src="/BookingDetailsIcon/Rectangle 1539.png" alt="Date" className="w-8 h-8 mb-2 object-contain" />
              {dayName && datePart ? (
                <div className="text-sm font-medium" style={{ color: '#FF63E9' }}>
                  <div>{dayName}</div>
                  <div>{datePart}</div>
                </div>
              ) : (
                <p className="text-sm font-medium" style={{ color: '#FF63E9' }}>{t('paymentSuccess.notSpecified')}</p>
              )}
            </div>

            {/* Time */}
            <div className="flex flex-col items-center text-center">
              <img src="/BookingDetailsIcon/Rectangle 1540.png" alt="Time" className="w-8 h-8 mb-2 object-contain" />
              <p className="text-sm font-medium" style={{ color: '#FF63E9' }}>
                {startTime && endTime ? `${startTime} - ${endTime}` : t('paymentSuccess.notSpecified')}
                {startTime && endTime && (
                  <span className="block text-xs mt-1">({durationHours} {durationHours !== 1 ? t('paymentSuccess.hoursPlural') : t('paymentSuccess.hours')})</span>
                )}
              </p>
            </div>

            {/* Client Location */}
            <div className="flex flex-col items-center text-center">
              <img src="/BookingDetailsIcon/Rectangle 1541.png" alt={t('paymentSuccess.clientLocation')} className="w-8 h-8 mb-2 object-contain" />
              <p className="text-sm font-medium" style={{ color: '#FF63E9' }}>
                {t('paymentSuccess.clientLocation')}
                <span className="block text-xs mt-1">{getClientLocationAddress()}</span>
              </p>
                </div>

            {/* Booking ID */}
            <div className="flex flex-col items-center text-center">
              <img src="/BookingDetailsIcon/Rectangle 1541 (1).png" alt={t('paymentSuccess.bookingId')} className="w-8 h-8 mb-2 object-contain" />
              <p className="text-sm font-medium" style={{ color: '#FF63E9' }}>
                {t('paymentSuccess.bookingId')}
                <span className="block text-xs mt-1 font-mono">{bookingReference}</span>
              </p>
            </div>
                </div>

          {/* Services Booked Section */}
          <div className="px-6 py-6 relative">
            <div className="absolute bottom-0 left-6 right-6 h-px" style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}></div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('paymentSuccess.servicesBooked')}</h3>
            <div className="space-y-3">
              {bookingData?.services && bookingData.services.length > 0 ? (
                bookingData.services.map((serviceItem: any, index: number) => {
                            const svc: any = serviceItem.service || {};
                  const price = serviceItem.priceAtBooking || calculateDiscountedPrice(svc);
                            return (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-gray-800">{svc.variationName || svc.name || 'Service'}</span>
                      <span className="text-gray-800 font-medium">${price.toFixed ? price.toFixed(2) : price}</span>
                              </div>
                            );
                })
              ) : (
                <p className="text-gray-500 text-sm">{t('paymentSuccess.noServicesBooked')}</p>
                          )}
                        </div>
            </div>

          {/* Products Purchased Section */}
          {bookingData?.products && bookingData.products.length > 0 && (
            <div className="px-6 py-6" style={{ borderBottom: '1px solid rgba(0, 0, 0, 0.3)' }}>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('paymentSuccess.productsPurchased')}</h3>
              <div className="space-y-3">
                {bookingData.products.map((productItem: any, index: number) => {
                  const product = productItem.product || {};
                  const price = productItem.priceAtBooking || product.price || 0;
                  const quantity = productItem.quantity || 1;
                            return (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-gray-800">
                        {product.name || 'Product'} {quantity > 1 ? `(x${quantity})` : ''}
                      </span>
                      <span className="text-gray-800 font-medium">${(price * quantity).toFixed(2)}</span>
                    </div>
                  );
                })}
                        </div>
                    </div>
                  )}

                {/* Special Instructions */}
          {bookingData?.specialInstructions && bookingData.specialInstructions.trim() && (
            <div className="px-6 py-6" style={{ borderBottom: '1px solid rgba(0, 0, 0, 0.3)' }}>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('paymentSuccess.specialInstructions')}</h3>
                    <p className="text-sm text-gray-600">{bookingData.specialInstructions}</p>
                  </div>
                )}

          {/* Payment Details Section */}
          <div className="px-6 py-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('paymentSuccess.paymentDetails')}</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t('paymentSuccess.serviceTotal')}</span>
                <span className="text-gray-800 font-medium">${serviceTotal.toFixed(2)}</span>
              </div>
              
              {productTotal > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('paymentSuccess.productTotal')}</span>
                  <span className="text-gray-800 font-medium">${productTotal.toFixed(2)}</span>
            </div>
              )}

              {travelFee > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('paymentSuccess.travelFeeLabel')}</span>
                  <span className="text-gray-800 font-medium">${travelFee.toFixed(2)}</span>
          </div>
              )}

              {/* Discounts Section */}
              {totalDiscounts > 0 && (
                <>
                  {loyaltyDiscount > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">{t('paymentSuccess.rewardsDiscount')}</span>
                      <span className="text-green-600 font-medium">-${loyaltyDiscount.toFixed(2)}</span>
                </div>
                  )}
                  {referralDiscount > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">{t('paymentSuccess.referralDiscount')}</span>
                      <span className="text-green-600 font-medium">-${referralDiscount.toFixed(2)}</span>
              </div>
                  )}
                  {walletCredit > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">{t('paymentSuccess.walletCredit')}</span>
                      <span className="text-green-600 font-medium">-${walletCredit.toFixed(2)}</span>
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-between items-center pt-2 mt-2" style={{ borderTop: '1px solid rgba(0, 0, 0, 0.3)', paddingTop: '0.5rem' }}>
                <span className="text-gray-800 font-semibold">{t('paymentSuccess.baseTotal')}</span>
                <span className="text-gray-800 font-semibold">${baseTotal.toFixed(2)}</span>
                </div>

              {taxAmount > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('paymentSuccess.tax')}</span>
                  <span className="text-gray-800 font-medium">${taxAmount.toFixed(2)}</span>
                </div>
              )}

              {stripeFee > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('paymentSuccess.processingFee')}</span>
                  <span className="text-gray-800 font-medium">${stripeFee.toFixed(2)}</span>
                  </div>
                )}

              <div className="flex justify-between items-center pt-2" style={{ borderTop: '1px solid rgba(0, 0, 0, 0.3)' }}>
                <span className="text-gray-800 font-semibold text-lg">{t('paymentSuccess.total')}</span>
                <span className="text-gray-800 font-semibold text-lg">${finalTotal.toFixed(2)}</span>
              </div>

              {/* Deposit Information */}
              {isDepositOnly && depositAmount > 0 && (
                <>
                  <div className="flex justify-between items-center pt-2" style={{ borderTop: '1px solid rgba(0, 0, 0, 0.3)' }}>
                    <span className="text-blue-600 font-semibold">{t('paymentSuccess.depositPaid')}</span>
                    <span className="text-blue-600 font-semibold">${depositAmount.toFixed(2)}</span>
            </div>
                  {remainingAmount > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">{t('paymentSuccess.remainingAmount')}</span>
                      <span className="text-gray-800 font-medium">${remainingAmount.toFixed(2)}</span>
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-between items-center pt-2" style={{ borderTop: '1px solid rgba(0, 0, 0, 0.3)' }}>
                <span className="text-gray-600">{t('paymentSuccess.paymentMethodLabel')}</span>
                <span className="text-gray-800 font-medium capitalize">
                  {bookingData?.paymentMethod === 'card' ? t('paymentSuccess.creditDebitCard') :
                   bookingData?.paymentMethod === 'interac' ? t('paymentSuccess.interacETransfer') :
                   transaction?.paymentMethod === 'card' ? t('paymentSuccess.creditDebitCard') :
                   bookingData?.paymentMethod || transaction?.paymentMethod || t('paymentSuccess.creditDebitCard')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* View Appointments Button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleViewBookings}
            className="px-6 py-3 bg-pink-500 text-white rounded-lg font-medium hover:bg-pink-600 transition-colors flex items-center gap-2"
            style={{ backgroundColor: '#FF63E9' }}
          >
            <Calendar className="w-5 h-5" />
            {t('paymentSuccess.viewMyAppointments')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;

