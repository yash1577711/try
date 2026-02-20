import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Clock, Calendar, RotateCcw, Loader2, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
// @ts-ignore
import apiClient from '../api/apiClient';
// @ts-ignore
import bookingApi from '../api/bookingApi';
import { useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/contexts/LanguageContext';
import { convertLocalTimeStringToUTC, formatDateTimeInTimezone, getBrowserTimezone } from '@/utils/timeUtils';

interface BookingCancellationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  appointmentTime: string;
  professionalId?: string;
  serviceDuration?: number; // Duration in minutes
  onCancelled: () => void;
  onRescheduled?: () => void;
}

const BookingCancellationDialog: React.FC<BookingCancellationDialogProps> = ({
  isOpen,
  onClose,
  bookingId,
  appointmentTime,
  professionalId,
  serviceDuration = 60, // Default to 60 minutes (1 hour) if not provided
  onCancelled,
  onRescheduled
}) => {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'cancel' | 'reschedule'>('cancel');
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [timeSlots, setTimeSlots] = useState<Record<string, string[]>>({});
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
  const [timeSlotConflict, setTimeSlotConflict] = useState<string | null>(null);

  const cancellationReasons = [
    t('cancellationDialog.reasonChangeOfPlans'),
    t('cancellationDialog.reasonFoundAnother'),
    t('cancellationDialog.reasonNoLongerNeeded'),
    t('cancellationDialog.reasonSchedulingConflict'),
    t('cancellationDialog.reasonOther')
  ];

  // Fetch availability when date changes
  useEffect(() => {
    if (actionType === 'reschedule' && selectedDate && professionalId) {
      fetchAvailability();
    }
  }, [selectedDate, actionType, professionalId]);

  // Check for booking conflicts when time is selected
  const checkTimeSlotConflicts = async (selectedDate: Date, selectedTime: string) => {
    if (!selectedDate || !selectedTime || !professionalId) return;

    setIsCheckingConflicts(true);
    setTimeSlotConflict(null);

    try {
      // Parse the selectedTime (e.g., "2:34 PM")
      const [timeStr, period] = selectedTime.split(' ');
      const [hours, minutes] = timeStr.split(':').map(Number);
      
      // Convert to 24-hour format if PM and not 12
      let hour24 = hours;
      if (period === 'PM' && hours !== 12) {
        hour24 = hours + 12;
      } else if (period === 'AM' && hours === 12) {
        hour24 = 0;
      }
      
      // Create a local date to avoid timezone issues
      const [year, month, day] = selectedDate.toISOString().split('T')[0].split('-').map(Number);
      const bookingStartTime = new Date(year, month - 1, day, hour24, minutes, 0, 0);
      const bookingEndTime = new Date(bookingStartTime.getTime() + serviceDuration * 60 * 60 * 1000);

      const response = await (bookingApi as any).checkConflicts({
        professionalId: professionalId,
        bookingStartTime: bookingStartTime.toISOString(),
        bookingEndTime: bookingEndTime.toISOString()
      });

      if (response.data.hasConflict) {
        setTimeSlotConflict(t('cancellationDialog.timeSlotConflict'));
        return false;
      } else {
        setTimeSlotConflict(null);
        return true;
      }
    } catch (error) {
      setTimeSlotConflict(t('cancellationDialog.unableToVerifySlot'));
      return false;
    } finally {
      setIsCheckingConflicts(false);
    }
  };

  const fetchAvailability = async () => {
    if (!professionalId || !selectedDate) return;
    
    setLoadingAvailability(true);
    setError(null);
    
    try {
      // Get professional's booking data (same as booking page)
      const response = await (bookingApi as any).getBookingData(professionalId);
      const data = response.data.data;
      
      // Process availability data the same way as booking page
      const availabilityMap = (data.availability || []).reduce((acc: any, day: any) => {
        acc[day.day.toLowerCase()] = { isAvailable: day.isAvailable, timeSlots: day.timeSlots };
        return acc;
      }, {});
      
      // Get the selected day's availability
      const dayOfWeek = selectedDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
      const dayAvailability = availabilityMap[dayOfWeek];
      
      if (!dayAvailability || !dayAvailability.isAvailable) {
        setError(t('cancellationDialog.professionalNotAvailable'));
        setAvailableSlots([]);
        setTimeSlots({});
        return;
      }
      
      // Generate time slots for the selected date with proper duration chunking
      const today = new Date();
      const isToday = selectedDate.toDateString() === today.toDateString();
      
      // Fetch availability from backend API to get booked slots
      const dateStr = selectedDate.toISOString().split('T')[0];
      let backendSlots: any[] = [];
      try {
        const availabilityResponse = await apiClient.get(`/bookings/availability/${professionalId}?date=${dateStr}&duration=${serviceDuration}`);
        backendSlots = availabilityResponse.data?.data?.timeSlots || [];
      } catch (err) {
      }
      
      const morning: Array<{ time: string; available: boolean }> = [];
      const afternoon: Array<{ time: string; available: boolean }> = [];
      const evening: Array<{ time: string; available: boolean }> = [];
      
      // Service duration is already in minutes
      const totalDurationMinutes = serviceDuration;
      const minimumBufferMinutes = 120; // 2 hours minimum buffer
      const minimumTime = new Date(today.getTime() + minimumBufferMinutes * 60000);
      
      // Create a map of backend slots for quick lookup
      const backendSlotMap = new Map();
      backendSlots.forEach((slot: any) => {
        const slotTime = new Date(slot.startTime);
        const formattedTime = slotTime.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
        backendSlotMap.set(formattedTime, slot.available);
      });
      
      dayAvailability.timeSlots.forEach((slot: any) => {
        // Parse start and end times
        const [startHours, startMinutes] = slot.startTime.split(':').map(Number);
        const [endHours, endMinutes] = slot.endTime.split(':').map(Number);
        
        // Create local dates to avoid timezone issues
        const [year, month, day] = selectedDate.toISOString().split('T')[0].split('-').map(Number);
        const slotStart = new Date(year, month - 1, day, startHours, startMinutes, 0, 0);
        const slotEnd = new Date(year, month - 1, day, endHours, endMinutes, 0, 0);
        
        // Generate slots at 30-minute intervals
        let currentTime = new Date(slotStart);
        
        while (currentTime.getTime() < slotEnd.getTime()) {
          const slotStartTime = new Date(currentTime);
          const slotEndTime = new Date(slotStartTime.getTime() + totalDurationMinutes * 60000);
          
          // Skip if service doesn't fit before end of working hours
          if (slotEndTime.getTime() > slotEnd.getTime()) {
            break;
          }
          
          // Skip past time slots for today (with minimum buffer)
          if (isToday && slotStartTime < minimumTime) {
            currentTime = new Date(currentTime.getTime() + 30 * 60000); // Move to next 30-minute slot
            continue;
          }
          
          const formattedSlot = slotStartTime.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
          
          // Check availability from backend data, default to true if not found
          const available = backendSlotMap.has(formattedSlot) ? backendSlotMap.get(formattedSlot) : true;
          const slotData = { time: formattedSlot, available };
          
          // Group by time period
          const hour = slotStartTime.getHours();
          if (hour < 12) {
            morning.push(slotData);
          } else if (hour < 17) {
            afternoon.push(slotData);
          } else {
            evening.push(slotData);
          }
          
          // Move to next 30-minute slot
          currentTime = new Date(currentTime.getTime() + 30 * 60000);
        }
      });
      
      const groupedSlots = { Morning: morning, Afternoon: afternoon, Evening: evening };
      setTimeSlots(groupedSlots);
      setAvailableSlots([]); // Not needed for this approach
      
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || t('cancellationDialog.failedToFetchAvailability');
      setError(errorMessage);
      setAvailableSlots([]);
      setTimeSlots({});
    } finally {
      setLoadingAvailability(false);
    }
  };

  // Calendar logic
  const getCalendarDays = () => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - firstDayOfMonth.getDay());
    
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const isCurrentMonth = date.getMonth() === currentMonth;
      const isPast = date < today;
      const isSelected = selectedDate && date.getTime() === selectedDate.getTime();
      
      days.push({
        date: isCurrentMonth ? date : null,
        day: date.getDate(),
        isCurrentMonth,
        isPast,
        isSelected
      });
    }
    
    return days;
  };

  const handleMonthChange = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
  };

  const calendarDays = getCalendarDays();

  const handleCancel = async () => {
    if (!reason.trim()) {
      setError(t('cancellationDialog.selectReason'));
      return;
    }

    setIsCancelling(true);
    setError(null);

    try {
      await apiClient.post(`/bookings/${bookingId}/cancel`, { reason });
      
      // Invalidate availability queries to refresh time slots immediately
      if (professionalId) {
        queryClient.invalidateQueries({ queryKey: ['professionalAvailability', professionalId] });
        queryClient.invalidateQueries({ queryKey: ['bookingData', professionalId] });
      }
      queryClient.invalidateQueries({ queryKey: ['myAppointments'] });
      
      onCancelled();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || t('cancellationDialog.failedToCancel'));
    } finally {
      setIsCancelling(false);
    }
  };

  const handleReschedule = async () => {
    if (!selectedDate || !selectedTime) {
      setError(t('cancellationDialog.selectDateAndTime'));
      return;
    }

    // Check for conflicts before proceeding
    const hasNoConflicts = await checkTimeSlotConflicts(selectedDate, selectedTime);
    if (!hasNoConflicts) {
      return; // Stop if there are conflicts
    }

    setIsRescheduling(true);
    setError(null);

    try {
      // Convert local date and time selection to UTC ISO string
      // The user selected a date and time in their browser timezone
      // We need to convert it to UTC before sending to backend
      const newDateTimeUTC = convertLocalTimeStringToUTC(selectedDate, selectedTime);

      await (bookingApi as any).rescheduleBooking(bookingId, { 
        newDateTime: newDateTimeUTC
        // Removed reason requirement for reschedule
      });
      
      // Invalidate availability queries to refresh time slots immediately
      // This releases the old time slot and blocks the new one
      if (professionalId) {
        queryClient.invalidateQueries({ queryKey: ['professionalAvailability', professionalId] });
        queryClient.invalidateQueries({ queryKey: ['bookingData', professionalId] });
      }
      queryClient.invalidateQueries({ queryKey: ['myAppointments'] });
      
      onRescheduled?.();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || t('cancellationDialog.failedToReschedule'));
    } finally {
      setIsRescheduling(false);
    }
  };

  if (!isOpen) return null;

  const appointmentDate = new Date(appointmentTime);
  const hoursUntilAppointment = (appointmentDate.getTime() - Date.now()) / (1000 * 60 * 60);

  // Calculate days and hours
  const daysUntilAppointment = Math.floor(hoursUntilAppointment / 24);
  const remainingHours = Math.floor(hoursUntilAppointment % 24);
  const timeUntilAppointmentText = daysUntilAppointment > 0 
    ? `${daysUntilAppointment} ${daysUntilAppointment !== 1 ? t('cancellationDialog.days') : t('cancellationDialog.day')}, ${remainingHours} ${remainingHours !== 1 ? t('cancellationDialog.hours') : t('cancellationDialog.hour')}`
    : `${Math.floor(hoursUntilAppointment)} ${Math.floor(hoursUntilAppointment) !== 1 ? t('cancellationDialog.hours') : t('cancellationDialog.hour')}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-xl shadow-lg max-w-[95vw] sm:max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-4 sm:mb-6">
          {t('cancellationDialog.cancelBooking')}
            </h2>

        {/* Cancellation Policy/Information Box */}
        <div className="border-2 border-dashed border-[#FF63E9] rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
          <p className="text-gray-900 text-xs sm:text-sm mb-2 sm:mb-3">
            {t('cancellationDialog.cancellationPolicy')}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <Clock className="h-4 w-4 text-[#FF63E9] flex-shrink-0" />
            <span className="text-gray-900 text-xs sm:text-sm">{t('cancellationDialog.timeUntilAppointment')} </span>
            <span className="text-[#FF63E9] text-xs sm:text-sm font-medium">{timeUntilAppointmentText}</span>
          </div>
        </div>

        {/* Cancellation Reason Question */}
        <div className="mb-3 sm:mb-4">
          <label className="block text-sm sm:text-base text-gray-900 mb-2 sm:mb-3">
                {t('cancellationDialog.whyCancelling')}
              </label>
          
          {/* Reason Options (Radio Buttons) */}
              <div className="space-y-2">
                {cancellationReasons.map((reasonOption) => (
              <label 
                key={reasonOption} 
                className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50 transition-colors"
                style={{ borderWidth: '1px' }}
              >
                    <input
                      type="radio"
                      name="reason"
                      value={reasonOption}
                      checked={reason === reasonOption}
                      onChange={(e) => setReason(e.target.value)}
                  className="h-4 w-4 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 flex-shrink-0"
                    />
                <span className="text-gray-900 text-xs sm:text-sm">{reasonOption}</span>
                  </label>
                ))}
              </div>
            </div>

          {/* Error message */}
          {error && (
          <div className="p-2 sm:p-3 bg-red-50 border border-red-200 rounded-lg mb-3 sm:mb-4" style={{ borderWidth: '1px' }}>
              <p className="text-red-800 text-xs sm:text-sm">{error}</p>
            </div>
          )}

        {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={onClose}
            className="flex-1 px-4 py-2.5 sm:py-3 text-[#FF63E9] font-medium bg-white border border-[#FF63E9] rounded-lg hover:bg-gray-50 transition-colors text-sm sm:text-base"
            style={{ borderWidth: '1px' }}
            >
              {t('cancellationDialog.keepBooking')}
            </button>
            <button
              onClick={handleCancel}
              disabled={isCancelling || hoursUntilAppointment < 24 || !reason.trim()}
            className="flex-1 px-4 py-2.5 sm:py-3 text-white font-medium bg-[#FF63E9] rounded-lg hover:bg-[#FF63E9]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
            >
              {isCancelling ? t('cancellationDialog.cancelling') : t('cancellationDialog.cancelBookingButton')}
            </button>
        </div>
      </div>
    </div>
  );
};

export default BookingCancellationDialog;
