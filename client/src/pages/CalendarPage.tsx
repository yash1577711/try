import { useState, useRef, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { useLocation } from "wouter";
// @ts-ignore
import professionalCalendarApi from "@/api/professionalCalendarApi";
// @ts-ignore
import calendarApi from "@/api/calendarApi";
// @ts-ignore
import professionalApi from "@/api/professionalApi";
// @ts-ignore
import bookingApi from "@/api/bookingApi";
// @ts-ignore
import chatApi from "@/api/chatApi";
import Calendar from '@/components/Calendar';
import WeeklyCalendar from '@/components/WeeklyCalendar';
import DailyCalendar from '@/components/DailyCalendar';
import AddEventModal from '@/components/calendar/AddEventModal';
import EditEventModal from '@/components/calendar/EditEventModal';
import { Calendar as CalendarIcon, Clock, MapPin, User, MoreVertical, X, RotateCcw, Camera, Upload, Check, CreditCard, Home, MessageCircle, Edit, Trash2, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { formatDateInTimezone, formatTimeInTimezone, formatDateTimeInTimezone, getBrowserTimezone } from "@/utils/timeUtils";
import { useLanguage } from "@/contexts/LanguageContext";
import { translateServiceName, translateVariation, translateServiceDisplayName } from "@/utils/serviceTranslations";
import Loader from "@/components/Loader";
import { colors } from '@/lib/colors';

export type EventType = 'appointment' | 'blocked' | 'note';

export interface Event {
  id: string;
  date: Date;
  type: EventType;
  // Appointment specific
  time?: string;
  client?: string;
  service?: string;
  // Blocked specific
  startTime?: string;
  endTime?: string;
  title?: string;
  // Note specific
  note?: string;
  // Original time data for editing
  originalStartTime?: string;
  originalEndTime?: string;
  // Existing appointment fields
  price?: number;
  duration?: number;
  status?: string;
  clientImage?: string;
  clientName?: string;
  clientAddress?: string;
  locationType?: string;
  location?: string;
  specialInstructions?: string;
  paymentStatus?: string;
  travelFee?: any;
  bookingId?: string;
  rescheduleProposalId?: string; // Add reschedule proposal ID
  rescheduledAt?: string; // Add rescheduled timestamp
  completedWorkPhotos?: Array<{
    url: string;
    objectKey: string;
    uploadedAt: string;
  }>;
  color?: string;
  bookingData?: any; // Full booking data from backend
}

// Helper to format date for API calls (using local date components to avoid timezone issues)
const formatDateForAPI = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// --- TIME SELECT COMPONENT (same as AvailabilityTab) ---
const generateTimeOptions = () => {
  const options = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute of [0, 30]) {
      const hour24 = hour.toString().padStart(2, '0');
      const minStr = minute.toString().padStart(2, '0');
      const value = `${hour24}:${minStr}`;
      let displayHour = hour % 12;
      if (displayHour === 0) displayHour = 12;
      const period = hour >= 12 ? 'PM' : 'AM';
      const label = `${displayHour}:${minStr} ${period}`;
      options.push({ value, label });
    }
  }
  return options;
};

const timeOptions = generateTimeOptions();

const TimeSelect = ({ value, onChange, placeholder }: { value: string, onChange: (value: string) => void, placeholder?: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const selectedOption = timeOptions.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) { 
        setIsOpen(false); 
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  return (
    <div className="relative w-full" ref={selectRef}>
      <button 
        type="button" 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full h-10 flex items-center justify-between text-left px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none text-sm bg-white"
        onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 1px ${colors.pink}`}
        onBlur={(e) => e.currentTarget.style.boxShadow = ''}
      >
        <span className={selectedOption ? 'text-gray-800' : 'text-gray-500'}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute z-10 top-full mt-1 w-full max-h-48 overflow-y-auto bg-white rounded-md shadow-lg border border-gray-200">
          <ul className="py-1">
            {timeOptions.map(option => (
              <li 
                key={option.value} 
                onClick={() => { onChange(option.value); setIsOpen(false); }} 
                className="px-3 py-1.5 text-sm text-gray-700 cursor-pointer transition-colors"
                style={{ color: 'inherit' } as any }
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)'; e.currentTarget.style.color = colors.pink; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ''; e.currentTarget.style.color = ''; }}
              >
                {option.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

// Component to display reschedule proposal details
function RescheduleProposalDetails({ proposalId }: { proposalId: string }) {
  const { t } = useLanguage();
  const { data: proposalData, isLoading } = useQuery({
    queryKey: ['rescheduleProposal', proposalId],
    // @ts-ignore
    queryFn: () => bookingApi.getRescheduleProposalDetails(proposalId),
    enabled: !!proposalId,
  });

  if (isLoading) {
    return (
      <div className="flex items-start space-x-3">
        <div className="p-2 bg-yellow-50 rounded-lg">
          <RotateCcw className="h-5 w-5 text-yellow-600" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-500 font-medium">{t('calendar.rescheduleProposal') || 'Reschedule Proposal'}</p>
          <div className="mt-1">
            <Loader size="sm" showText={false} />
          </div>
        </div>
      </div>
    );
  }

  const proposal = proposalData?.data?.data?.proposal;
  if (!proposal || !proposal.proposedTimes || proposal.proposedTimes.length === 0) {
    return null;
  }

  return (
    <div className="flex items-start space-x-3">
      <div className="p-2 bg-yellow-50 rounded-lg">
        <RotateCcw className="h-5 w-5 text-yellow-600" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-gray-500 font-medium mb-2">{t('calendar.proposedRescheduleTimes')}</p>
        <div className="space-y-2">
          {proposal.proposedTimes.map((time: any, index: number) => {
            const formattedTime = new Date(time.startTime).toLocaleString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            });
            return (
              <div key={index} className={`p-2 rounded-lg border ${time.isSelected
                ? 'bg-green-50 border-green-200'
                : 'bg-gray-50 border-gray-200'
                }`}>
                <p className="text-sm font-medium text-gray-900">
                  {t('calendar.option').replace('{number}', (index + 1).toString())}: {formattedTime}
                  {time.isSelected && <span className="ml-2 text-green-600">{t('calendar.selected')}</span>}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ProCalendar() {
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const { user } = useSelector((state: any) => state.auth);
  const [, navigate] = useLocation();

  // --- UI STATE MANAGEMENT ---
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStartingChat, setIsStartingChat] = useState<Record<string, boolean>>({});

  // Modal states
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [noShowModalOpen, setNoShowModalOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [editEventModalOpen, setEditEventModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isAppointmentDetailsModalOpen, setIsAppointmentDetailsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Event | null>(null);
  const [isDatePickerModalOpen, setIsDatePickerModalOpen] = useState(false);
  const [datePickerCurrentMonth, setDatePickerCurrentMonth] = useState(new Date());

  // Form/Input states
  const [rescheduleOptions, setRescheduleOptions] = useState([{ date: '', time: '' }, { date: '', time: '' }, { date: '', time: '' }]);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelNotes, setCancelNotes] = useState('');
  const [noShowReason, setNoShowReason] = useState('');
  const [noShowNotes, setNoShowNotes] = useState('');
  const [cancellationEligibility, setCancellationEligibility] = useState<Record<string, boolean>>({});
  const [cameraStream, setCameraStream] = useState(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Fetch professional availability to get start/end times
  const { data: profileData } = useQuery({
    queryKey: ['professionalProfile'],
    queryFn: () => professionalApi.getMyCompleteProfile(),
    select: (response) => response.data.data,
  });

  // Calculate earliest start time and latest end time from availability
  const availabilityTimeRange = useMemo(() => {
    if (!profileData?.availability || !Array.isArray(profileData.availability)) {
      return { startHour: 6, endHour: 22 }; // Default range
    }

    let minHour = 23; // Start high
    let maxHour = 0; // Start low

    profileData.availability.forEach((day: any) => {
      if (day.isAvailable && day.timeSlots && Array.isArray(day.timeSlots)) {
        day.timeSlots.forEach((slot: any) => {
          if (slot.startTime) {
            const [hour] = slot.startTime.split(':').map(Number);
            minHour = Math.min(minHour, hour);
          }
          if (slot.endTime) {
            const [hour] = slot.endTime.split(':').map(Number);
            maxHour = Math.max(maxHour, hour);
          }
        });
      }
    });

    // If no availability found, use defaults
    if (minHour === 23) minHour = 6;
    if (maxHour === 0) maxHour = 22;

    return { startHour: minHour, endHour: maxHour };
  }, [profileData?.availability]);

  // --- DATA FETCHING WITH REACT QUERY ---
  const {
    data: apiResponse,
    isLoading,
    error
  } = useQuery({
    queryKey: ['professionalAppointments', selectedDate.getFullYear(), selectedDate.getMonth()],
    queryFn: () => {
      // Fetch a wider date range to include all bookings (past and future)
      const startDate = new Date(2024, 0, 1); // January 1, 2024
      const endDate = new Date(2026, 11, 31); // December 31, 2026
      return professionalCalendarApi.getProfessionalAppointments({
        startDate: formatDateForAPI(startDate),
        endDate: formatDateForAPI(endDate),
      });
    },
    placeholderData: (previousData) => previousData,
    retry: 3,
    retryDelay: 1000,
  });

  // Fetch calendar events (appointments, blocks, notes)
  const {
    data: calendarEventsResponse,
    isLoading: calendarLoading,
    error: calendarError
  } = useQuery({
    queryKey: ['calendarEvents'],
    queryFn: () => {
      // Fetch events for a wide date range that includes September 2025
      const startDate = new Date(2024, 0, 1); // January 1, 2024
      const endDate = new Date(2026, 11, 31); // December 31, 2026
      return calendarApi.getEvents({
        startDate: formatDateForAPI(startDate),
        endDate: formatDateForAPI(endDate),
      });
    },
    placeholderData: (previousData) => previousData,
  });

  // Process real appointments from backend
  const appointments = apiResponse?.data?.data || [];
  const calendarEvents = calendarEventsResponse?.data?.data || [];


  // Ensure appointments is an array before mapping
  const appointmentsArray = Array.isArray(appointments) ? appointments : [];
  const calendarEventsArray = Array.isArray(calendarEvents) ? calendarEvents : [];

  // Map backend booking data to frontend Event interface with useMemo
  const mappedAppointments: Event[] = useMemo(() => {
    const browserTimezone = getBrowserTimezone();
    return appointmentsArray.map((booking: any) => ({
      id: booking._id,
      bookingId: booking._id,
      date: new Date(booking.bookingStartTime),
      type: 'appointment' as EventType,
      time: formatTimeInTimezone(new Date(booking.bookingStartTime), browserTimezone, {
        hour: '2-digit',
        minute: '2-digit'
      }),
      client: `${booking.client?.firstName || ''} ${booking.client?.lastName || ''}`.trim(),
      service: (() => {
        const service = booking.services?.[0]?.service;
        if (!service) return t('calendar.service');
        const mainName = service.serviceDefinition?.name || service.name;
        const variation = service.variationName;
        if (mainName) {
          return translateServiceDisplayName(mainName, variation, language);
        }
        return t('calendar.service');
      })(),
      price: (() => {
        // Calculate the full service value (Service + Products + Travel)
        // This represents what the professional earned before platform fees/commissions
        // and ignores how the client paid (wallet, referral, etc.)

        // Option 1: Use transactionDetails if available (most accurate for historical bookings)
        if (booking.transactionDetails?.baseTotal) {
          return booking.transactionDetails.baseTotal;
        }

        // Option 2: Calculate from components
        let total = 0;

        // Add services
        if (booking.services && Array.isArray(booking.services)) {
          total += booking.services.reduce((sum: number, s: any) => sum + (s.priceAtBooking || 0), 0);
        }

        // Add products
        if (booking.products && Array.isArray(booking.products)) {
          total += booking.products.reduce((sum: number, p: any) => sum + ((p.priceAtBooking || 0) * (p.quantity || 1)), 0);
        }

        // Add travel fee
        if (booking.travelFee?.totalTravelFee) {
          total += booking.travelFee.totalTravelFee;
        } else if (booking.transactionDetails?.travelFeeTotal) {
          total += booking.transactionDetails.travelFeeTotal;
        }

        // Fallback to totalPrice if calculation yields 0 (shouldn't happen for valid bookings)
        return total > 0 ? total : booking.totalPrice;
      })(),
      duration: Math.round((new Date(booking.bookingEndTime).getTime() - new Date(booking.bookingStartTime).getTime()) / (1000 * 60)), // duration in minutes
      status: booking.status,
      clientImage: booking.client?.avatar || `https://ui-avatars.com/api/?name=${booking.client?.firstName}+${booking.client?.lastName}`,
      clientName: `${booking.client?.firstName || ''} ${booking.client?.lastName || ''}`.trim(),
      clientAddress: booking.clientAddress,
      locationType: booking.locationType,
      location: booking.locationType === 'home' ? booking.clientAddress :
        booking.locationType === 'professional_home' ? booking.professionalAddress : t('calendar.salon'),
      specialInstructions: booking.specialInstructions,
      paymentStatus: booking.paymentStatus,
      travelFee: booking.travelFee,
      completedWorkPhotos: booking.completedWorkPhotos || [],
      rescheduleProposalId: booking.rescheduleProposalId, // Add reschedule proposal ID
      rescheduledAt: booking.rescheduledAt, // Add rescheduled timestamp
      color: '#ec4899', // Pink color for appointments
      // Store full booking data for payment breakdown access
      bookingData: booking
    }));
  }, [appointmentsArray]);

  // Process events with useMemo to prevent infinite re-renders
  const allEvents = useMemo(() => {
    const browserTimezone = getBrowserTimezone();
    // Map calendar events to frontend Event interface
    const mappedCalendarEvents: Event[] = calendarEventsArray.map((event: any) => {
      // For notes, use createdAt date if no startTime
      const eventDate = event.startTime ? new Date(event.startTime) : new Date(event.createdAt);

      return {
        id: event._id,
        date: eventDate,
        type: event.type as EventType,
        time: event.startTime ? formatTimeInTimezone(new Date(event.startTime), browserTimezone, {
          hour: '2-digit',
          minute: '2-digit'
        }) : undefined,
        startTime: event.startTime ? formatTimeInTimezone(new Date(event.startTime), browserTimezone, {
          hour: '2-digit',
          minute: '2-digit'
        }) : undefined,
        endTime: event.endTime ? formatTimeInTimezone(new Date(event.endTime), browserTimezone, {
          hour: '2-digit',
          minute: '2-digit'
        }) : undefined,
        // Store original time data for editing
        originalStartTime: event.startTime,
        originalEndTime: event.endTime,
        client: event.clientName,
        service: event.service,
        title: event.title,
        note: event.note,
        notes: event.notes,
        isAllDay: event.isAllDay,
        color: event.color
      };
    });

    // Combine all events
    return [...mappedAppointments, ...mappedCalendarEvents];
  }, [mappedAppointments, calendarEventsArray]);

  // Use allEvents directly instead of useState and useEffect
  const events = allEvents;

  // Check cancellation eligibility for appointments when they load
  useEffect(() => {
    if (events && events.length > 0) {
      events.forEach(event => {
        if (event.type === 'appointment' && event.bookingId && (event.status === 'confirmed' || event.status === 'pending')) {
          checkCancellationEligibility(event);
        }
      });
    }
  }, [events]);



  // --- MUTATIONS ---
  const updateStatusMutation = useMutation({
    mutationFn: ({ appointmentId, data }: { appointmentId: string; data: any }) => professionalCalendarApi.updateAppointmentStatus(appointmentId, data),
    onSuccess: (data: any, variables: { appointmentId: string; data: any }) => {
      queryClient.invalidateQueries({ queryKey: ['professionalAppointments'] });
      queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
      toast({ title: t('common.success'), description: t('calendar.appointmentMarkedAs').replace('{status}', variables.data.status) });
      setCancelModalOpen(false);
      setNoShowModalOpen(false);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const rescheduleMutation = useMutation({
    mutationFn: ({ appointmentId, options }: { appointmentId: string; options: any }) => professionalApi.createRescheduleProposal({
      bookingId: appointmentId,
      proposedTimes: options,
      reason: t('calendar.professionalRequestedReschedule'),
      clientTimezone: getBrowserTimezone() // Pass browser timezone for notifications
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalAppointments'] });
      queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
      toast({ title: t('calendar.requestSent'), description: t('calendar.rescheduleOptionsSent') });
      setRescheduleModalOpen(false);
    },
    onError: (err: any) => {
      // Extract the specific error message from the backend response
      const errorMessage = err.response?.data?.message || err.message || "Failed to send reschedule options. Please try again.";
      toast({ title: t('common.error'), description: errorMessage, variant: "destructive" });
    },
  });

  const photoUploadMutation = useMutation({
    mutationFn: ({ appointmentId, formData }: { appointmentId: string; formData: FormData }) => professionalCalendarApi.addServicePhoto(appointmentId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionalAppointments'] });
      queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
      toast({ title: t('common.success'), description: t('calendar.photoUploadedSuccessfully') });
      setPhotoModalOpen(false);
      setCapturedPhoto(null);
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const deleteEventMutation = useMutation({
    mutationFn: (eventId: string) => calendarApi.deleteEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
      queryClient.invalidateQueries({ queryKey: ['professionalAppointments'] });
      toast({ title: t('common.success'), description: t('calendar.eventDeletedSuccessfully') });
    },
    onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  // --- EVENT HANDLERS ---
  const handleSaveEvent = (newEvent: Omit<Event, 'id'>) => {
    // This function is now handled by the AddEventModal directly via API
    // The modal will handle the API call and refresh the data
    console.log('Event saved via API in AddEventModal');
  };

  const openCancelModal = (id: string) => { setSelectedAppointmentId(id); setCancelModalOpen(true); };
  const openNoShowModal = (id: string) => { setSelectedAppointmentId(id); setNoShowModalOpen(true); };
  const openRescheduleModal = (id: string) => { setSelectedAppointmentId(id); setRescheduleModalOpen(true); };
  const openPhotoModal = (id: string) => { setSelectedAppointmentId(id); setPhotoModalOpen(true); };

  const openEditEventModal = (event: Event) => {
    setSelectedEvent(event);
    setEditEventModalOpen(true);
  };

  const handleDeleteEvent = (eventId: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      deleteEventMutation.mutate(eventId);
    }
  };

  const handleEventUpdated = (updatedEvent: Event) => {
    // Event is already updated via the mutation, just close the modal
    setEditEventModalOpen(false);
    setSelectedEvent(null);
  };

  // Check if an appointment can be cancelled
  const canCancelAppointment = (appointment: any) => {
    if (!appointment || !appointment.bookingId) return false;

    // Check if we have eligibility data for this appointment
    if (cancellationEligibility[appointment.bookingId] !== undefined) {
      return cancellationEligibility[appointment.bookingId];
    }

    // If no eligibility data, assume it can be cancelled (will be checked on server)
    return true;
  };

  // Check cancellation eligibility for appointments
  const checkCancellationEligibility = async (appointment: any) => {
    if (!appointment?.bookingId) return;

    try {
      const response = await professionalApi.checkCancellationEligibility(appointment.bookingId);
      setCancellationEligibility(prev => ({
        ...prev,
        [appointment.bookingId]: response.data.canCancel
      }));
    } catch (error: any) {
      console.error('Error checking cancellation eligibility:', error);
      // If check fails, assume it can be cancelled (server will handle the actual validation)
      setCancellationEligibility(prev => ({
        ...prev,
        [appointment.bookingId]: true
      }));
    }
  };

  const confirmCancellation = () => {
    if (!cancelReason) {
      toast({ title: t('common.error'), description: t('calendar.provideCancellationReason'), variant: "destructive" });
      return;
    }
    if (selectedAppointmentId) {
      // Use the proper professional cancellation API that includes notifications
      professionalApi.cancelBookingByProfessional(selectedAppointmentId, {
        reason: cancelReason,
        notes: cancelNotes
      }).then(() => {
        queryClient.invalidateQueries({ queryKey: ['professionalAppointments'] });
        queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
        // Invalidate availability queries to free up the time slot immediately
        queryClient.invalidateQueries({ queryKey: ['professionalAvailability'] });
        queryClient.invalidateQueries({ queryKey: ['bookingData'] });
        toast({ title: t('common.success'), description: t('calendar.appointmentCancelledClientNotified') });
        setCancelModalOpen(false);
        setCancelReason('');
        setCancelNotes('');
      }).catch((error: any) => {
        console.error('Cancellation error:', error);
        console.error('Error response:', error.response?.data);
        console.error('Error status:', error.response?.status);

        // Handle different error scenarios
        if (error.response?.status === 400) {
          const errorMessage = error.response?.data?.message;
          console.log('Error message:', errorMessage);

          if (errorMessage?.includes('already cancelled') || errorMessage?.includes('already completed')) {
            toast({
              title: t('calendar.cannotCancel'),
              description: "This appointment cannot be cancelled. It may already be cancelled or completed.",
              variant: "destructive"
            });
          } else if (errorMessage?.includes('cancellation window') || errorMessage?.includes('no longer cancel')) {
            toast({
              title: t('calendar.cannotCancel'),
              description: errorMessage || "The cancellation window has passed. Please contact TressMee support.",
              variant: "destructive"
            });
          } else if (errorMessage?.includes('There was an issue with your request')) {
            // Handle generic error message from backend
            toast({
              title: t('calendar.cannotCancel'),
              description: "This appointment cannot be cancelled. The cancellation window may have passed or the appointment is no longer available for cancellation.",
              variant: "destructive"
            });
          } else if (errorMessage?.includes('Invalid request')) {
            // Handle the specific "Invalid request" error
            toast({
              title: t('calendar.cannotCancel'),
              description: "This appointment cannot be cancelled. The cancellation window may have passed or the appointment is no longer available for cancellation.",
              variant: "destructive"
            });
          } else {
            toast({
              title: t('calendar.cannotCancel'),
              description: errorMessage || "This appointment cannot be cancelled at this time.",
              variant: "destructive"
            });
          }
        } else if (error.response?.status === 403) {
          toast({
            title: t('calendar.accessDenied'),
            description: "You are not authorized to cancel this appointment.",
            variant: "destructive"
          });
        } else {
          toast({
            title: t('common.error'),
            description: error.response?.data?.message || "Failed to cancel appointment. Please try again.",
            variant: "destructive"
          });
        }
      });
    }
  };

  const confirmNoShow = () => {
    if (!noShowReason) {
      toast({ title: t('common.error'), description: t('calendar.provideNoShowReason'), variant: "destructive" });
      return;
    }
    if (selectedAppointmentId) {
      updateStatusMutation.mutate({
        appointmentId: selectedAppointmentId,
        data: { status: 'no_show', reason: noShowReason, notes: noShowNotes }
      });
    }
  };

  const sendRescheduleRequest = () => {
    const completeOptions = rescheduleOptions.filter(opt => opt.date && opt.time);
    if (completeOptions.length !== 3) {
      toast({ title: t('common.error'), description: t('calendar.provideThreeRescheduleOptions'), variant: "destructive" });
      return;
    }
    if (selectedAppointmentId) {
      // Find the selected appointment to get its duration
      const selectedAppointment = events.find(e => e.id === selectedAppointmentId || e.bookingId === selectedAppointmentId);
      if (!selectedAppointment) {
        toast({ title: t('common.error'), description: "Appointment not found.", variant: "destructive" });
        return;
      }

      // Get the actual booking duration from the appointment
      // Duration is stored in minutes, convert to milliseconds
      const bookingDurationMs = selectedAppointment.duration 
        ? selectedAppointment.duration * 60 * 1000 
        : (selectedAppointment.bookingData?.bookingEndTime && selectedAppointment.bookingData?.bookingStartTime)
          ? new Date(selectedAppointment.bookingData.bookingEndTime).getTime() - new Date(selectedAppointment.bookingData.bookingStartTime).getTime()
          : 60 * 60 * 1000; // Fallback to 1 hour if duration not available

      // Validate all options before sending
      const now = new Date();
      const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
      const validationErrors: string[] = [];

      // Convert frontend format to backend format (UTC ISO strings)
      // User selected dates and times in their browser timezone
      const backendOptions = completeOptions.map((opt, index) => {
        // Combine date string (YYYY-MM-DD) and time string (HH:MM) into a local Date object
        // This creates a date in the user's browser timezone
        const [year, month, day] = opt.date.split('-').map(Number);
        const [hours, minutes] = opt.time.split(':').map(Number);
        
        // Create a Date object with local time (browser timezone)
        const localDateTime = new Date(year, month - 1, day, hours, minutes, 0, 0);
        
        // Convert to UTC ISO string for backend
        const startTime = localDateTime;
        const endTime = new Date(startTime.getTime() + bookingDurationMs); // Use actual booking duration

        // Validate: time must not be in the past
        if (startTime <= now) {
          validationErrors.push(`Option ${index + 1}: Time cannot be in the past.`);
        }

        // Validate: time must be at least 1 hour in the future
        if (startTime < oneHourFromNow) {
          validationErrors.push(`Option ${index + 1}: Time must be at least 1 hour in the future.`);
        }

        // Validate: start time must be before end time
        if (startTime >= endTime) {
          validationErrors.push(`Option ${index + 1}: Start time must be before end time.`);
        }

        console.log(`🕐 Option ${index + 1}:`, {
          localDate: opt.date,
          localTime: opt.time,
          localDateTime: localDateTime.toISOString(),
          startTimeUTC: startTime.toISOString(),
          endTimeUTC: endTime.toISOString(),
          durationMs: bookingDurationMs,
          durationMinutes: bookingDurationMs / (60 * 1000),
          isValid: startTime > oneHourFromNow && startTime < endTime
        });

        return {
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString()
        };
      });

      // Show validation errors if any
      if (validationErrors.length > 0) {
        toast({ 
          title: t('common.error'), 
          description: validationErrors.join(' '), 
          variant: "destructive" 
        });
        return;
      }

      console.log('🕐 Reschedule Request Debug:', {
        selectedAppointmentId,
        bookingDuration: selectedAppointment.duration,
        bookingDurationMs,
        bookingData: selectedAppointment.bookingData
      });

      console.log('📤 Sending reschedule proposal:', {
        bookingId: selectedAppointmentId,
        proposedTimes: backendOptions
      });

      rescheduleMutation.mutate({ appointmentId: selectedAppointmentId, options: backendOptions });
    }
  };

  const handleStartChat = async (event: Event) => {
    if (!event.bookingId || !event.bookingData) {
      toast({
        title: "Error",
        description: "Unable to start chat. Appointment data is missing.",
        variant: "destructive"
      });
      return;
    }

    const clientId = event.bookingData?.client?._id || event.bookingData?.client?.id;
    if (!clientId) {
      toast({
        title: "Error",
        description: "Unable to start chat. Client information is missing.",
        variant: "destructive"
      });
      return;
    }

    const clientName = event.clientName || event.client || t('calendar.theClient');
    setIsStartingChat(prev => ({ ...prev, [event.id]: true }));

    try {
      const response = await chatApi.startConversation(clientId);
      const conversation = response.data.data;

      // Navigate to the chat page
      navigate('/chat');

      toast({
        title: t('calendar.chatStarted'),
        description: t('calendar.canNowChatWith').replace('{name}', clientName)
      });
    } catch (error: any) {
      console.error('Error starting chat:', error);
      toast({
        title: t('common.error'),
        description: error.response?.data?.message || t('calendar.failedToStartChat'),
        variant: 'destructive'
      });
    } finally {
      setIsStartingChat(prev => ({ ...prev, [event.id]: false }));
    }
  };

  // --- FILTERING & DISPLAY LOGIC ---
  const getAppointmentsForDate = (date: Date) => {
    // Use timezone-safe date comparison
    const targetYear = date.getFullYear();
    const targetMonth = date.getMonth();
    const targetDay = date.getDate();

    return events.filter(event => {
      const eventYear = event.date.getFullYear();
      const eventMonth = event.date.getMonth();
      const eventDay = event.date.getDate();

      return eventYear === targetYear && eventMonth === targetMonth && eventDay === targetDay;
    });
  };

  const getFilteredAppointments = (dateAppointments: Event[]) => {
    if (statusFilter === 'all') {
      // For "all", exclude cancelled appointments from the main view
      return dateAppointments.filter(apt =>
        apt.type !== 'appointment' ||
        (apt.status !== 'cancelled_by_client' && apt.status !== 'cancelled_by_pro' && apt.status !== 'cancelled_by_professional')
      );
    }

    // Map frontend filter values to backend status values
    const statusMapping = {
      'confirmed': 'confirmed',
      'completed': 'completed',
      'cancelled': ['cancelled_by_client', 'cancelled_by_pro', 'cancelled_by_professional'],
      'no-show': 'no_show',
      'pending': 'pending',
      'reschedule_pending': 'reschedule_pending',
      'rescheduled': 'reschedule_pending' // Alias for rescheduled filter
    };

    const targetStatuses = statusMapping[statusFilter as keyof typeof statusMapping];
    if (Array.isArray(targetStatuses)) {
      return dateAppointments.filter(apt =>
        apt.type === 'appointment' && targetStatuses.includes(apt.status || '')
      );
    }

    // For rescheduled filter, show appointments with pending proposals OR already rescheduled
    if (statusFilter === 'rescheduled') {
      return dateAppointments.filter(apt =>
        apt.type === 'appointment' && (apt.status === 'reschedule_pending' || apt.rescheduledAt)
      );
    }

    // For completed filter, show only completed appointments
    if (statusFilter === 'completed') {
      return dateAppointments.filter(apt =>
        apt.type === 'appointment' && apt.status === 'completed'
      );
    }

    // For cancelled filter, show only cancelled appointments
    if (statusFilter === 'cancelled') {
      return dateAppointments.filter(apt =>
        apt.type === 'appointment' &&
        (apt.status === 'cancelled_by_client' || apt.status === 'cancelled_by_pro' || apt.status === 'cancelled_by_professional')
      );
    }

    return dateAppointments.filter(apt =>
      apt.type === 'appointment' && apt.status === targetStatuses
    );
  };

  // Filter events based on status filter for weekly calendar
  const filteredEvents = useMemo(() => {
    return getFilteredAppointments(events);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, statusFilter]);

  const selectedDateEvents = useMemo(() => {
    // Show all appointments for the entire month for all filters
    const selectedYear = selectedDate.getFullYear();
    const selectedMonth = selectedDate.getMonth();

    const dateAppointments = events.filter(event => {
      const eventYear = event.date.getFullYear();
      const eventMonth = event.date.getMonth();
      return eventYear === selectedYear && eventMonth === selectedMonth;
    });
    console.log('🔥 ALL APPOINTMENTS FOR MONTH:', selectedMonth + 1, selectedYear, dateAppointments.length);

    const filteredAppointments = getFilteredAppointments(dateAppointments);
    console.log('🔥 FILTERED APPOINTMENTS:', filteredAppointments);

    const sortedAppointments = filteredAppointments.sort((a: Event, b: Event) => {
      // Sort by date first, then by time
      const dateA = a.date.getTime();
      const dateB = b.date.getTime();
      if (dateA !== dateB) {
        return dateA - dateB;
      }
      const timeA = a.time || a.startTime || '00:00';
      const timeB = b.time || b.startTime || '00:00';
      return timeA.localeCompare(timeB);
    });
    console.log('🔥 FINAL SELECTED DATE EVENTS:', sortedAppointments);
    return sortedAppointments;
  }, [events, selectedDate, statusFilter]);

  // --- RENDER LOGIC ---
  if ((isLoading || calendarLoading) && !apiResponse && !calendarEventsResponse) {
    return <Loader fullScreen size="lg" text={t('calendar.loadingCalendarData')} />;
  }
  if (error || calendarError) {
    return (
      <div className="p-8 text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-red-800 font-semibold mb-2">{t('calendar.failedToLoadCalendarData')}</h3>
          <p className="text-red-600 mb-4">{error?.message || calendarError?.message}</p>
          <Button
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['professionalAppointments'] });
              queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
            }}
            className="bg-red-600 hover:bg-red-700"
          >
            {t('calendar.retry')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4 md:p-6 lg:p-8">
      {isModalOpen && <AddEventModal onClose={() => setIsModalOpen(false)} onSave={handleSaveEvent} selectedDate={selectedDate} />}
      {editEventModalOpen && selectedEvent && <EditEventModal event={selectedEvent} onClose={() => { setEditEventModalOpen(false); setSelectedEvent(null); }} onSave={handleEventUpdated} />}
      <div className="max-w-7xl mx-auto">
        {/* Header Section - Centered */}
        <div className="mb-4 sm:mb-6">
          <p className="text-xs sm:text-sm mb-1 text-center" style={{ color: colors.pink }}>{t('calendar.manageAppointmentsSchedule') || 'Manage your appointments and schedule'}</p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
            <div className="flex-1 hidden sm:block"></div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 flex-1 text-center">{t('calendar.myCalendar') || 'My Calendar'}</h1>
            <div className="flex items-center justify-center sm:justify-end flex-1 gap-1.5 sm:gap-2 md:gap-3 flex-shrink-0 w-full sm:w-auto">
              <Button
                onClick={() => {
                  setDatePickerCurrentMonth(new Date(selectedDate));
                  setIsDatePickerModalOpen(true);
                }}
                className="bg-white border rounded-lg font-semibold py-1.5 sm:py-2 px-2 sm:px-3 md:px-4 transition-colors flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap flex-shrink-0"
                style={{ 
                  borderColor: colors.pink,
                  color: colors.pink,
                  backgroundColor: 'white',
                  minWidth: 'fit-content'
                }}
              >
                <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                <span className="hidden sm:inline">{selectedDate.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
                <span className="sm:hidden">{selectedDate.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' })}</span>
              </Button>
            <Button
              onClick={() => setIsModalOpen(true)}
                className="text-white font-semibold py-1.5 sm:py-2 px-3 sm:px-4 md:px-5 rounded-lg transition-opacity flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap flex-shrink-0"
                style={{ backgroundColor: colors.pink, minWidth: 'fit-content' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#E452E1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.pink;
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 sm:w-5 sm:h-5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                <span className="hidden sm:inline">{t('calendar.addEvent') || 'Add Event'}</span>
                <span className="sm:hidden">Add</span>
              </Button>
          </div>
        </div>
              </div>

        {/* Filter Bar */}
        <div className="mb-6 pb-3 sm:pb-4 border-b border-gray-200 overflow-x-auto">
          <div className="flex gap-4 sm:gap-6 min-w-max">
            <button
                onClick={() => setStatusFilter('all')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                statusFilter === 'all' 
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('calendar.all') || 'All'}
            </button>
            <button
                onClick={() => setStatusFilter('pending')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                statusFilter === 'pending' 
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('calendar.pending') || 'Pending'}
            </button>
            <button
                onClick={() => setStatusFilter('confirmed')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                statusFilter === 'confirmed' 
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('calendar.confirmed') || 'Confirmed'}
            </button>
            <button
                onClick={() => setStatusFilter('rescheduled')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                statusFilter === 'rescheduled' 
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('calendar.rescheduled') || 'Rescheduled'}
            </button>
            <button
                onClick={() => setStatusFilter('completed')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                statusFilter === 'completed' 
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('calendar.completed') || 'Complete'}
            </button>
            <button
                onClick={() => setStatusFilter('cancelled')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                statusFilter === 'cancelled' 
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('calendar.cancelled') || 'Canceled'}
            </button>
            <button
                onClick={() => setStatusFilter('no-show')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                statusFilter === 'no-show' 
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('calendar.noShow') || 'No Show'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 items-start">
          {/* Mobile: Daily Calendar View */}
          <div className="bg-white p-2 sm:p-4 md:p-6 rounded-lg shadow-sm border overflow-hidden w-full sm:hidden" style={{ borderColor: '#FF63E9' }}>
            <DailyCalendar
              selectedDate={selectedDate}
              events={filteredEvents}
              availabilityTimeRange={availabilityTimeRange}
              onDateChange={(date) => setSelectedDate(date)}
              onEventClick={(event) => {
                // Handle calendar events (appointments/blocked without bookingId)
                if ((event.type === 'appointment' || event.type === 'blocked') && !event.bookingId) {
                  // Calendar event - open edit modal
                  openEditEventModal(event);
                } else if (event.type === 'appointment' && event.bookingId) {
                  // Real appointment - open details modal
                  setSelectedAppointment(event);
                  setSelectedAppointmentId(event.id);
                  setIsAppointmentDetailsModalOpen(true);
                } else if (event.type === 'blocked' && !event.bookingId) {
                  // Blocked time - open edit modal
                  openEditEventModal(event);
                }
              }}
            />
          </div>
          
          {/* Desktop: Weekly Calendar View */}
          <div className="bg-white p-2 sm:p-4 md:p-6 rounded-lg shadow-sm border overflow-hidden w-full hidden sm:block" style={{ borderColor: '#FF63E9' }}>
            <WeeklyCalendar
              selectedDate={selectedDate}
              events={filteredEvents}
              availabilityTimeRange={availabilityTimeRange}
              onDateChange={(date) => setSelectedDate(date)}
              onEventClick={(event) => {
                // Handle calendar events (appointments/blocked without bookingId)
                if ((event.type === 'appointment' || event.type === 'blocked') && !event.bookingId) {
                  // Calendar event - open edit modal
                  openEditEventModal(event);
                } else if (event.type === 'appointment' && event.bookingId) {
                  // Real appointment - open details modal
                  setSelectedAppointment(event);
                  setSelectedAppointmentId(event.id);
                  setIsAppointmentDetailsModalOpen(true);
                } else if (event.type === 'blocked' && !event.bookingId) {
                  // Blocked time - open edit modal
                  openEditEventModal(event);
                }
              }}
            />
          </div>
          </div>

        {/* Appointment Details Modal */}
        <Dialog open={isAppointmentDetailsModalOpen} onOpenChange={setIsAppointmentDetailsModalOpen}>
          <DialogContent className="w-[95vw] sm:w-full max-w-lg max-h-[90vh] overflow-y-auto p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl border-0 shadow-2xl bg-white">
            {selectedAppointment && selectedAppointment.type === 'appointment' && selectedAppointment.bookingId && (
              <>
                {/* Options Menu - positioned below close button */}
                <div className="absolute right-4 top-12 sm:top-14 z-10">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 sm:h-9 sm:w-9 p-0 hover:bg-gray-100 flex-shrink-0">
                        <MoreVertical className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 sm:w-48">
                      {selectedAppointment?.status === 'confirmed' && (
                                      <>
                          <DropdownMenuItem className="flex items-center gap-2 cursor-pointer" onClick={() => {
                            setIsAppointmentDetailsModalOpen(false);
                            openRescheduleModal(String(selectedAppointment.id));
                          }}>
                                          <RotateCcw className="h-4 w-4" />{t('calendar.reschedule')}
                                        </DropdownMenuItem>
                          {canCancelAppointment(selectedAppointment) ? (
                            <DropdownMenuItem className="flex items-center gap-2 cursor-pointer" onClick={() => {
                              setIsAppointmentDetailsModalOpen(false);
                              openCancelModal(String(selectedAppointment.id));
                            }}>
                                            <X className="h-4 w-4" />{t('calendar.cancelAppointment')}
                                          </DropdownMenuItem>
                                        ) : (
                                          <DropdownMenuItem className="flex items-center gap-2 cursor-not-allowed opacity-50" disabled>
                                            <X className="h-4 w-4" />{t('calendar.cancelAppointmentWindowPassed')}
                                          </DropdownMenuItem>
                                        )}
                          <DropdownMenuItem className="flex items-center gap-2 cursor-pointer" onClick={() => {
                            setIsAppointmentDetailsModalOpen(false);
                            openNoShowModal(String(selectedAppointment.id));
                          }}>
                                          <User className="h-4 w-4" />{t('calendar.markAsNoShowAction')}
                                        </DropdownMenuItem>
                                      </>
                                    )}
                      {selectedAppointment?.status === 'completed' && (
                        <DropdownMenuItem className="flex items-center gap-2 cursor-pointer" onClick={() => {
                          setIsAppointmentDetailsModalOpen(false);
                          openPhotoModal(String(selectedAppointment.id));
                        }}>
                                        <Camera className="h-4 w-4" />{t('calendar.uploadPhoto')}
                                      </DropdownMenuItem>
                                    )}
                      {selectedAppointment?.status === 'pending' && (
                        <>
                          {canCancelAppointment(selectedAppointment) ? (
                            <DropdownMenuItem className="flex items-center gap-2 cursor-pointer" onClick={() => {
                              setIsAppointmentDetailsModalOpen(false);
                              openCancelModal(String(selectedAppointment.id));
                            }}>
                                            <X className="h-4 w-4" />{t('calendar.cancelAppointment')}
                                          </DropdownMenuItem>
                                        ) : (
                                          <DropdownMenuItem className="flex items-center gap-2 cursor-not-allowed opacity-50" disabled>
                                            <X className="h-4 w-4" />{t('calendar.cancelAppointmentWindowPassed')}
                                          </DropdownMenuItem>
                                        )}
                                      </>
                                    )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
              </>
            )}
            {selectedAppointment && selectedAppointment.type === 'appointment' && selectedAppointment.bookingId ? (
              <div className="space-y-3 sm:space-y-4">
                {/* Header Section */}
                <div className="flex items-start justify-between gap-2 sm:gap-4 pr-12 sm:pr-14">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1 break-words">{selectedAppointment.service}</h2>
                    <p className="text-lg sm:text-xl font-bold" style={{ color: colors.pink }}>${selectedAppointment.price || 'N/A'} CAD</p>
                  </div>
                </div>

                {/* Horizontal Separator */}
                <div className="border-t border-gray-200"></div>

                {/* Client Section */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
                              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                    {selectedAppointment.clientImage ? (
                      <img 
                        src={selectedAppointment.clientImage} 
                        alt={selectedAppointment.client} 
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover flex-shrink-0" 
                        style={{ border: `1px solid ${colors.pink}` }}
                      />
                    ) : (
                      <div 
                        className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 text-sm sm:text-base"
                        style={{ border: `1px solid ${colors.pink}` }}
                      >
                        {selectedAppointment.clientName?.charAt(0) || selectedAppointment.client?.charAt(0) || 'N/A'}
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                      <p className="font-bold text-gray-900 text-sm sm:text-base truncate">{selectedAppointment.clientName || selectedAppointment.client || t('calendar.unknownClient')}</p>
                                  </div>
                                </div>
                  <Button
                    variant="outline"
                    size="default"
                    className="w-full sm:w-auto border rounded-lg font-semibold text-gray-900 hover:bg-gray-50 text-sm sm:text-base py-2 px-3 sm:px-4"
                    style={{ 
                      borderColor: '#000000',
                      borderWidth: '1px'
                    }}
                    onClick={() => handleStartChat(selectedAppointment)}
                    disabled={isStartingChat[selectedAppointment.id]}
                  >
                    {t('calendar.message')}
                  </Button>
                              </div>

                {/* Details Section */}
                <div className="space-y-3 sm:space-y-4">
                  {/* Date */}
                            <div className="flex items-start space-x-2 sm:space-x-3">
                    <CalendarIcon className="h-4 w-4 sm:h-5 sm:w-5 mt-0.5 flex-shrink-0" style={{ color: colors.pink }} />
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-gray-900 text-sm sm:text-base break-words">
                        {selectedAppointment.startTime ? 
                          formatDateInTimezone(new Date(selectedAppointment.startTime), getBrowserTimezone(), {
                            weekday: 'long',
                            month: 'long',
                                    day: 'numeric',
                            year: 'numeric'
                          }) :
                          formatDateInTimezone(selectedAppointment.date, getBrowserTimezone(), {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric'
                          })
                        }
                                </p>
                              </div>
                            </div>

                  {/* Time & Duration */}
                            <div className="flex items-start space-x-2 sm:space-x-3">
                    <Clock className="h-4 w-4 sm:h-5 sm:w-5 mt-0.5 flex-shrink-0" style={{ color: colors.pink }} />
                              <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900 text-sm sm:text-base break-words">
                        {(() => {
                          const duration = selectedAppointment.duration || 60;
                          const hours = Math.round(duration / 60);
                          const durationText = hours === 1 ? '1 hour' : `${hours} hours`;
                          
                          if (selectedAppointment.startTime && selectedAppointment.bookingData?.bookingEndTime) {
                            const startTime = formatTimeInTimezone(new Date(selectedAppointment.startTime), getBrowserTimezone(), {
                              hour: 'numeric',
                              minute: '2-digit'
                            });
                            const endTime = formatTimeInTimezone(new Date(selectedAppointment.bookingData.bookingEndTime), getBrowserTimezone(), {
                              hour: 'numeric',
                              minute: '2-digit'
                            });
                            return `${startTime} - ${endTime} (${durationText})`;
                          } else if (selectedAppointment.time) {
                            return `${selectedAppointment.time} • ${durationText}`;
                          } else {
                            return durationText;
                          }
                        })()}
                      </p>
                              </div>
                            </div>

                  {/* Location */}
                            <div className="flex items-start space-x-2 sm:space-x-3">
                    <MapPin className="h-4 w-4 sm:h-5 sm:w-5 mt-0.5 flex-shrink-0" style={{ color: colors.pink }} />
                    <div className="min-w-0 flex-1">
                      {selectedAppointment.locationType === 'home' ? (
                              <div>
                          <p className="font-semibold text-gray-900 text-sm sm:text-base break-words">{t('calendar.clientLocation')} - {selectedAppointment.clientAddress || 'N/A'}</p>
                                  </div>
                                ) : (
                        <p className="font-semibold text-gray-900 text-sm sm:text-base break-words">{selectedAppointment.location || 'N/A'}</p>
                                )}
                              </div>
                            </div>

                  {/* Special Instructions */}
                  {selectedAppointment.specialInstructions && (
                    <div className="flex items-start space-x-2 sm:space-x-3">
                      <div className="p-1.5 sm:p-2 bg-blue-50 rounded-lg flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                          <polyline points="14 2 14 8 20 8"></polyline>
                          <line x1="16" y1="13" x2="8" y2="13"></line>
                          <line x1="16" y1="17" x2="8" y2="17"></line>
                          <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm text-gray-500 font-medium mb-1 sm:mb-2">{t('calendar.specialInstructions')}</p>
                        <p className="text-xs sm:text-sm text-gray-700 break-words whitespace-pre-wrap">{selectedAppointment.specialInstructions}</p>
                      </div>
                    </div>
                  )}

                            {/* Rescheduled Indicator */}
                  {selectedAppointment.rescheduledAt && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 sm:p-3">
                                <div className="flex items-start gap-2">
                                  <RotateCcw className="h-4 w-4 text-orange-600 flex-shrink-0 mt-0.5" />
                                  <div className="text-xs sm:text-sm text-orange-800 min-w-0 flex-1">
                                    <p className="font-medium break-words">{t('calendar.thisAppointmentWasRescheduled')}</p>
                          <p className="text-xs mt-1 break-words">{t('calendar.rescheduledOn').replace('{date}', new Date(selectedAppointment.rescheduledAt).toLocaleDateString('en-US', {
                                      weekday: 'short',
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                      hour: 'numeric',
                                      minute: '2-digit'
                                    }))}</p>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Reschedule Proposal Details */}
                  {selectedAppointment.status === 'reschedule_pending' && selectedAppointment.rescheduleProposalId && (
                    <RescheduleProposalDetails proposalId={selectedAppointment.rescheduleProposalId} />
                            )}

                  {/* Payment Information */}
                            {(() => {
                    const booking = (selectedAppointment as any).bookingData;
                              const paymentBreakdown = booking?.payment?.breakdown || booking?.paymentBreakdown;
                              const paymentMethod = booking?.paymentMethod || booking?.payment?.method;
                    const isPaid = paymentBreakdown && (paymentBreakdown.totalPaidByClient || paymentBreakdown.totalPrice || selectedAppointment.price);

                                return (
                                  <div className="flex items-start space-x-2 sm:space-x-3">
                        <Home className="h-4 w-4 sm:h-5 sm:w-5 mt-0.5 flex-shrink-0" style={{ color: colors.pink }} />
                                    <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 text-sm sm:text-base break-words">
                            {t('calendar.paymentInformation')}: {isPaid ? 'Paid' : 'Pending'}
                          </p>
                          {/* Show detailed breakdown in expandable section if needed */}
                          {paymentBreakdown && (
                            <div className="mt-2 space-y-1 text-xs sm:text-sm text-gray-600">
                                        <div className="flex justify-between">
                                <span>{t('calendar.serviceTotal')}</span>
                                          <span className="font-medium">${(paymentBreakdown.serviceTotal || 0).toFixed(2)}</span>
                                        </div>
                                        {(paymentBreakdown.productTotal || 0) > 0 && (
                                          <div className="flex justify-between">
                                  <span>{t('calendar.products')}</span>
                                            <span className="font-medium">${(paymentBreakdown.productTotal || 0).toFixed(2)}</span>
                                          </div>
                                        )}
                                        {(paymentBreakdown.travelFee || 0) > 0 && (
                                          <div className="flex justify-between">
                                  <span>{t('calendar.travelFee')}</span>
                                            <span className="font-medium">${(paymentBreakdown.travelFee || 0).toFixed(2)}</span>
                                          </div>
                                        )}
                                        <div className="flex justify-between border-t pt-1 mt-1">
                                <span className="font-semibold">{t('calendar.totalPaid')}</span>
                                <span className="font-semibold text-green-600">${(paymentBreakdown.totalPaidByClient || paymentBreakdown.totalPrice || selectedAppointment.price || 0).toFixed(2)}</span>
                                        </div>
                                              </div>
                                            )}
                                    </div>
                                  </div>
                                );
                            })()}

                  {/* Products Ordered */}
                            {(() => {
                    const booking = (selectedAppointment as any).bookingData;
                    const products = booking?.products || (selectedAppointment as any).products || [];

                              if (products.length > 0) {
                                return (
                                  <div className="flex items-start space-x-2 sm:space-x-3">
                                    <div className="p-1.5 sm:p-2 bg-purple-50 rounded-lg flex-shrink-0">
                                      <span className="text-purple-600 text-base sm:text-lg">📦</span>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="text-xs sm:text-sm text-gray-500 font-medium mb-1 sm:mb-2">{t('calendar.productsOrdered')}</p>
                                      <div className="space-y-1">
                                        {products.map((productItem: any, index: number) => {
                                          const product = productItem.product || productItem;
                                          const quantity = productItem.quantity || 1;
                                          const productName = product.name || product.product?.name || 'Product';

                                          return (
                                            <p key={product._id || product.product?._id || index} className="text-xs sm:text-sm text-gray-700 break-words">
                                              • {productName} — {quantity} {t('calendar.units').replace('{plural}', quantity !== 1 ? 's' : '')}
                                            </p>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            })()}

                            {/* Completed Work Photos */}
                  {selectedAppointment.status === 'completed' && selectedAppointment.completedWorkPhotos && selectedAppointment.completedWorkPhotos.length > 0 && (
                              <div className="flex items-start space-x-2 sm:space-x-3">
                                <div className="p-1.5 sm:p-2 bg-green-50 rounded-lg flex-shrink-0">
                                  <Camera className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs sm:text-sm text-gray-500 font-medium">{t('calendar.completedWorkPhotos')}</p>
                                  <div className="flex gap-2 mt-2 flex-wrap">
                          {selectedAppointment.completedWorkPhotos.slice(0, 3).map((photo, index) => (
                                      <img
                                        key={index}
                                        src={photo.url}
                                        alt={`Completed work ${index + 1}`}
                                        className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                                        title={t('calendar.clickToViewFullSize')}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          try {
                                            const newWindow = window.open(photo.url, '_blank');
                                  if (!newWindow) {
                                            const link = document.createElement('a');
                                            link.href = photo.url;
                                            link.target = '_blank';
                                            link.rel = 'noopener noreferrer';
                                            link.style.display = 'none';
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);
                                          }
                                } catch (error) {
                                            navigator.clipboard.writeText(photo.url).then(() => {
                                              alert(t('calendar.photoUrlCopied'));
                                            }).catch(() => {
                                              alert(t('calendar.unableToOpenPhoto').replace('{url}', photo.url));
                                            });
                                          }
                                        }}
                                        onError={(e) => {
                                          console.error('Error loading photo:', photo.url);
                                          e.currentTarget.style.display = 'none';
                                        }}
                                      />
                                    ))}
                          {selectedAppointment.completedWorkPhotos.length > 3 && (
                                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-500">
                              +{selectedAppointment.completedWorkPhotos.length - 3}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
            ) : null}
          </DialogContent>
        </Dialog>

        {/* Modals */}
        <Dialog open={photoModalOpen} onOpenChange={setPhotoModalOpen}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle>{t('calendar.uploadServicePhoto')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Button 
                onClick={() => (fileInputRef.current as unknown as HTMLInputElement)?.click()} 
                className="w-full text-white"
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#E452E1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.pink;
                }}
              >
                <Upload className="h-4 w-4 mr-2" />
                {t('calendar.uploadFromDevice')}
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    setCapturedPhoto(URL.createObjectURL(e.target.files[0]));
                  }
                }}
              />
              {capturedPhoto && (
                <div>
                  <img src={capturedPhoto} alt={t('calendar.captured')} className="w-full h-auto rounded-md" />
                  <Button 
                    className="w-full mt-2 text-white" 
                    onClick={() => {
                    if (selectedAppointmentId && fileInputRef.current && (fileInputRef.current as HTMLInputElement).files?.[0]) {
                      const formData = new FormData();
                      formData.append('photo', (fileInputRef.current as HTMLInputElement).files![0]);
                      photoUploadMutation.mutate({ appointmentId: selectedAppointmentId, formData });
                    }
                    }} 
                    disabled={photoUploadMutation.isPending}
                    style={{ backgroundColor: colors.pink }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#E452E1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = colors.pink;
                    }}
                  >
                    <Check className="h-4 w-4 mr-2" />
                    {photoUploadMutation.isPending ? t('calendar.uploading') : t('calendar.savePhoto')}
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={rescheduleModalOpen} onOpenChange={setRescheduleModalOpen}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle>{t('calendar.rescheduleAppointment')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-gray-600">{t('calendar.provideThreeRescheduleOptionsDesc')}</p>
              {rescheduleOptions.map((option, index) => {
                // Calculate minimum date (today)
                const now = new Date();
                const minDate = now.toISOString().split('T')[0];
                
                return (
                <div key={index} className="flex gap-2">
                  <input
                    type="date"
                    value={option.date}
                    min={minDate}
                    onChange={(e) => {
                      const newOptions = [...rescheduleOptions];
                      newOptions[index].date = e.target.value;
                      setRescheduleOptions(newOptions);
                    }}
                    className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2"
                    style={{ 
                      '--tw-ring-color': colors.pink 
                    } as React.CSSProperties}
                    onFocus={(e) => {
                      e.target.style.borderColor = colors.pink;
                      e.target.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#D1D5DB';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  <TimeSelect
                    value={option.time}
                    onChange={(value) => {
                      const newOptions = [...rescheduleOptions];
                      newOptions[index].time = value;
                      setRescheduleOptions(newOptions);
                    }}
                    placeholder={t('availabilityTab.selectTime') || 'Select time'}
                  />
                </div>
              );
              })}
              <Button 
                onClick={sendRescheduleRequest} 
                className="w-full text-white"
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#E452E1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.pink;
                }}
              >
                {t('calendar.sendRescheduleOptions')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={cancelModalOpen} onOpenChange={setCancelModalOpen}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle>{t('calendar.cancelAppointment')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">{t('calendar.reason')}</label>
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2"
                  style={{ 
                    '--tw-ring-color': colors.pink 
                  } as React.CSSProperties}
                  onFocus={(e) => {
                    e.target.style.borderColor = colors.pink;
                    e.target.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t('calendar.notesOptional')}</label>
                <textarea
                  value={cancelNotes}
                  onChange={(e) => setCancelNotes(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2"
                  style={{ 
                    '--tw-ring-color': colors.pink 
                  } as React.CSSProperties}
                  rows={4}
                  onFocus={(e) => {
                    e.target.style.borderColor = colors.pink;
                    e.target.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              <Button 
                onClick={confirmCancellation} 
                className="w-full text-white"
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#E452E1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.pink;
                }}
              >
                {t('calendar.confirmCancellation')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={noShowModalOpen} onOpenChange={setNoShowModalOpen}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle>{t('calendar.markAsNoShow')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">{t('calendar.reason')}</label>
                <input
                  type="text"
                  value={noShowReason}
                  onChange={(e) => setNoShowReason(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2"
                  style={{ 
                    '--tw-ring-color': colors.pink 
                  } as React.CSSProperties}
                  onFocus={(e) => {
                    e.target.style.borderColor = colors.pink;
                    e.target.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t('calendar.notesOptional')}</label>
                <textarea
                  value={noShowNotes}
                  onChange={(e) => setNoShowNotes(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2"
                  style={{ 
                    '--tw-ring-color': colors.pink 
                  } as React.CSSProperties}
                  rows={4}
                  onFocus={(e) => {
                    e.target.style.borderColor = colors.pink;
                    e.target.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              <Button 
                onClick={confirmNoShow} 
                className="w-full text-white"
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#E452E1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.pink;
                }}
              >
                {t('calendar.confirmNoShow')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Event Modal */}
        {isModalOpen && (
          <AddEventModal
            onClose={() => setIsModalOpen(false)}
            onSave={handleSaveEvent}
            selectedDate={selectedDate}
          />
        )}

        {/* Edit Event Modal */}
        {editEventModalOpen && selectedEvent && (
          <EditEventModal
            event={selectedEvent}
            onClose={() => {
              setEditEventModalOpen(false);
              setSelectedEvent(null);
            }}
            onSave={handleEventUpdated}
            onDelete={handleDeleteEvent}
          />
        )}

        {/* Custom Date Picker Modal */}
        <Dialog open={isDatePickerModalOpen} onOpenChange={setIsDatePickerModalOpen}>
          <DialogContent className="w-[90vw] sm:w-full max-w-md sm:max-w-md md:max-w-lg p-0 rounded-2xl bg-white sm:rounded-2xl">
            <DialogHeader className="px-3 sm:px-4 md:px-6 pt-4 sm:pt-5 md:pt-6 pb-3 sm:pb-4">
              <DialogTitle className="text-lg sm:text-xl font-bold text-gray-900">Select Date</DialogTitle>
            </DialogHeader>
            <div className="px-3 sm:px-4 md:px-6 pb-4 sm:pb-5 md:pb-6">
              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setDatePickerCurrentMonth(new Date(datePickerCurrentMonth.getFullYear(), datePickerCurrentMonth.getMonth() - 1, 1));
                  }}
                  className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  style={{ color: colors.pink }}
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <h3 className="text-sm sm:text-base font-semibold text-gray-900 px-2 text-center">
                  {datePickerCurrentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setDatePickerCurrentMonth(new Date(datePickerCurrentMonth.getFullYear(), datePickerCurrentMonth.getMonth() + 1, 1));
                  }}
                  className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  style={{ color: colors.pink }}
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              {/* Days of Week */}
              <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                  <div key={day} className="text-center text-[10px] sm:text-xs font-medium text-gray-500 py-1 sm:py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
                {(() => {
                  const year = datePickerCurrentMonth.getFullYear();
                  const month = datePickerCurrentMonth.getMonth();
                  const firstDayOfMonth = new Date(year, month, 1).getDay();
                  const daysInMonth = new Date(year, month + 1, 0).getDate();
                  const lastDayOfPrevMonth = new Date(year, month, 0).getDate();

                  const dates = [];
                  // Add previous month's trailing dates
                  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
                    dates.push({ date: new Date(year, month - 1, lastDayOfPrevMonth - i), isCurrentMonth: false });
                  }
                  // Add the actual days of the month
                  for (let i = 1; i <= daysInMonth; i++) {
                    dates.push({ date: new Date(year, month, i), isCurrentMonth: true });
                  }
                  // Add next month's leading dates to fill the grid (6 rows = 42 cells)
                  const remainingCells = 42 - dates.length;
                  for (let i = 1; i <= remainingCells; i++) {
                    dates.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
                  }

                  return dates.map((item, index) => {
                    const { date, isCurrentMonth } = item;
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const dateToCompare = new Date(date);
                    dateToCompare.setHours(0, 0, 0, 0);
                    const isPastDate = dateToCompare < today && isCurrentMonth;
                    const isSelected = selectedDate.toDateString() === date.toDateString() && isCurrentMonth;
                    const isToday = dateToCompare.toDateString() === today.toDateString() && isCurrentMonth;

                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => {
                          if (!isPastDate && isCurrentMonth) {
                            setSelectedDate(new Date(date));
                            setIsDatePickerModalOpen(false);
                          }
                        }}
                        disabled={isPastDate || !isCurrentMonth}
                        className={`h-7 w-7 sm:h-9 sm:w-9 md:h-10 md:w-10 flex items-center justify-center rounded-lg text-[10px] sm:text-xs md:text-sm font-medium transition-colors ${
                          !isCurrentMonth
                            ? 'text-gray-300 cursor-default'
                            : isPastDate
                              ? 'text-gray-300 cursor-not-allowed'
                              : isSelected
                                ? 'text-white font-semibold'
                                : isToday
                                  ? 'text-gray-900 font-semibold hover:bg-gray-100'
                                  : 'text-gray-700 hover:bg-gray-100'
                        }`}
                        style={
                          isSelected
                            ? {
                                backgroundColor: colors.pink,
                                color: 'white'
                              }
                            : {}
                        }
                      >
                        {date.getDate()}
                      </button>
                    );
                  });
                })()}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}