import React, { useState, useEffect, useMemo } from 'react';
import { X, Clock, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
// @ts-ignore
import apiClient from '../api/apiClient';
// @ts-ignore
import bookingApi from '../api/bookingApi';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/contexts/LanguageContext';
import { convertLocalTimeStringToUTC, formatDateInTimezone, formatTimeInTimezone, getBrowserTimezone } from '@/utils/timeUtils';

interface RescheduleBookingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  appointmentTime: string;
  professionalId?: string;
  serviceDuration?: number; // Duration in minutes
  onRescheduled?: () => void;
}

const RescheduleBookingDialog: React.FC<RescheduleBookingDialogProps> = ({
  isOpen,
  onClose,
  bookingId,
  appointmentTime,
  professionalId,
  serviceDuration = 60, // Default to 60 minutes (1 hour) if not provided
  onRescheduled
}) => {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
  const [timeSlotConflict, setTimeSlotConflict] = useState<string | null>(null);
  const [availability, setAvailability] = useState<Record<string, { isAvailable: boolean; timeSlots: { startTime: string; endTime: string }[] }>>({});

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Load booking data to get availability schedule
  useEffect(() => {
    const loadBookingData = async () => {
      if (!professionalId) return;
      try {
        const response = await (bookingApi as any).getBookingData(professionalId);
        const data = response.data.data;
        const availabilityMap = (data.availability || []).reduce((acc: any, day: any) => {
          acc[day.day.toLowerCase()] = { isAvailable: day.isAvailable, timeSlots: day.timeSlots };
          return acc;
        }, {});
        setAvailability(availabilityMap);
      } catch (err) {
        console.error('Error loading booking data:', err);
      }
    };
    loadBookingData();
  }, [professionalId]);

  // Fetch availability slots for the selected date
  const { data: availabilityData, isLoading: loadingAvailability } = useQuery({
    queryKey: ['professionalAvailability', professionalId, selectedDate?.toISOString().split('T')[0], serviceDuration],
    queryFn: async () => {
      if (!professionalId || !selectedDate || serviceDuration === 0) return null;
      // Format date using local date components to avoid timezone issues
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      try {
        const response = await apiClient.get(`/bookings/availability/${professionalId}?date=${dateStr}&duration=${serviceDuration}`);
        return response.data;
      } catch (error) {
        console.error('Error fetching availability:', error);
        return null;
      }
    },
    enabled: !!professionalId && !!selectedDate && serviceDuration > 0,
  });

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
      const bookingEndTime = new Date(bookingStartTime.getTime() + serviceDuration * 60 * 1000);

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

  // Generate time slots using the same logic as Booking page
  const timeSlots = useMemo(() => {
    if (!selectedDate || serviceDuration === 0) {
      return { Morning: [], Afternoon: [], Evening: [] };
    }

    const dayOfWeek = dayNames[selectedDate.getDay()].toLowerCase();
    const dayAvailability = availability[dayOfWeek];
    if (!dayAvailability || !dayAvailability.isAvailable) {
      return { Morning: [], Afternoon: [], Evening: [] };
    }

    // Get availability data from backend
    const availabilityResponse = availabilityData?.data;
    if (!availabilityResponse) {
      return { Morning: [], Afternoon: [], Evening: [] };
    }

    const availableTimeRanges = availabilityResponse.availableTimeRanges || [];
    const bookedTimes = availabilityResponse.bookedTimes || [];
    const blockedTimes = availabilityResponse.blockedTimes || [];
    const serviceDurationMinutes = availabilityResponse.serviceDuration || serviceDuration;

    if (availableTimeRanges.length === 0) {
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
        const slotEnd = new Date(slotStart.getTime() + serviceDurationMinutes * 60000);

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

    return { Morning: morning, Afternoon: afternoon, Evening: evening };
  }, [selectedDate, availability, serviceDuration, availabilityData, dayNames]);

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

  const handleTimeSelect = async (time: string) => {
    setSelectedTime(time);
    setTimeSlotConflict(null);
    
    if (selectedDate) {
      await checkTimeSlotConflicts(selectedDate, time);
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
      const newDateTimeUTC = convertLocalTimeStringToUTC(selectedDate, selectedTime);

      await (bookingApi as any).rescheduleBooking(bookingId, { 
        newDateTime: newDateTimeUTC
      });
      
      // Invalidate availability queries to refresh time slots immediately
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

  const calendarDays = getCalendarDays();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const calendarDayHeaders = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-lg max-w-[95vw] sm:max-w-md md:max-w-lg lg:max-w-2xl w-full p-4 sm:p-6 my-4 sm:my-8 max-h-[90vh] overflow-y-auto">
        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">
          {t('cancellationDialog.rescheduleBooking') || 'Reschedule Booking'}
        </h2>

        {/* Cancellation Policy/Information Box */}
        <div className="border-2 border-dashed border-[#FF63E9] rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
          <p className="text-gray-900 text-xs sm:text-sm mb-2 sm:mb-3">
            {t('cancellationDialog.cancellationPolicy') || 'Bookings can only be canceled more than 24 hours before the appointment time'}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <Clock className="h-4 w-4 text-[#FF63E9] flex-shrink-0" />
            <span className="text-gray-900 text-xs sm:text-sm">{t('cancellationDialog.timeUntilAppointment') || 'Time until appointment'} </span>
            <span className="text-[#FF63E9] text-xs sm:text-sm font-medium">{timeUntilAppointmentText}</span>
          </div>
        </div>

        {/* Select New Date and Time Section */}
        <div className="mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
            {t('cancellationDialog.selectNewDateAndTime') || 'Select New Date and Time'}
          </h3>

          {/* Calendar */}
          <div className="mb-4 sm:mb-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <button
                onClick={() => handleMonthChange('prev')}
                className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
              </button>
              <h4 className="text-base sm:text-lg font-semibold text-gray-900 px-2 text-center">
                {monthNames[currentMonth]} {currentYear}
              </h4>
              <button
                onClick={() => handleMonthChange('next')}
                className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
              </button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-2">
              {calendarDayHeaders.map((day, index) => (
                <div key={index} className="text-center text-xs sm:text-sm font-medium text-gray-600 py-1 sm:py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
              {calendarDays.map((day, index) => (
                <button
                  key={index}
                  onClick={() => {
                    if (day.date && !day.isPast && day.isCurrentMonth) {
                      setSelectedDate(day.date);
                      setSelectedTime('');
                    }
                  }}
                  disabled={!day.date || day.isPast || !day.isCurrentMonth}
                  className={`
                    h-8 w-8 sm:h-10 sm:w-10 rounded-lg text-xs sm:text-sm font-medium transition-colors
                    ${!day.date || !day.isCurrentMonth
                      ? 'text-gray-300 cursor-default'
                      : day.isPast
                        ? 'text-gray-300 cursor-not-allowed'
                        : day.isSelected
                          ? 'bg-[#FF63E9] text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  {day.day}
                </button>
              ))}
            </div>
          </div>

          {/* Choose New Time */}
          {selectedDate && (
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                {t('cancellationDialog.chooseNewTime') || 'Choose New Time'}
              </h3>

              {loadingAvailability ? (
                <div className="flex items-center justify-center py-6 sm:py-8">
                  <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin text-[#FF63E9]" />
                </div>
              ) : (
                <div className="space-y-4 sm:space-y-6">
                  {/* Morning */}
                  {timeSlots.Morning && timeSlots.Morning.length > 0 && (
                    <div>
                      <h4 className="text-xs sm:text-sm font-semibold text-gray-900 mb-2 sm:mb-3">Morning</h4>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {timeSlots.Morning.map((slot, index) => (
                          <button
                            key={index}
                            onClick={() => handleTimeSelect(slot.time)}
                            disabled={!slot.available || isCheckingConflicts}
                            className={`
                              px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors
                              ${selectedTime === slot.time
                                ? 'bg-[#FF63E9] text-white'
                                : slot.available
                                  ? 'bg-white text-gray-900 border border-gray-300 hover:border-[#FF63E9]'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }
                            `}
                            style={{ borderWidth: '1px' }}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Afternoon */}
                  {timeSlots.Afternoon && timeSlots.Afternoon.length > 0 && (
                    <div>
                      <h4 className="text-xs sm:text-sm font-semibold text-gray-900 mb-2 sm:mb-3">Afternoon</h4>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {timeSlots.Afternoon.map((slot, index) => (
                          <button
                            key={index}
                            onClick={() => handleTimeSelect(slot.time)}
                            disabled={!slot.available || isCheckingConflicts}
                            className={`
                              px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors
                              ${selectedTime === slot.time
                                ? 'bg-[#FF63E9] text-white'
                                : slot.available
                                  ? 'bg-white text-gray-900 border border-gray-300 hover:border-[#FF63E9]'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }
                            `}
                            style={{ borderWidth: '1px' }}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Evening */}
                  {timeSlots.Evening && timeSlots.Evening.length > 0 && (
                    <div>
                      <h4 className="text-xs sm:text-sm font-semibold text-gray-900 mb-2 sm:mb-3">Evening</h4>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {timeSlots.Evening.map((slot, index) => (
                          <button
                            key={index}
                            onClick={() => handleTimeSelect(slot.time)}
                            disabled={!slot.available || isCheckingConflicts}
                            className={`
                              px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors
                              ${selectedTime === slot.time
                                ? 'bg-[#FF63E9] text-white'
                                : slot.available
                                  ? 'bg-white text-gray-900 border border-gray-300 hover:border-[#FF63E9]'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }
                            `}
                            style={{ borderWidth: '1px' }}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(!timeSlots.Morning || timeSlots.Morning.length === 0) &&
                   (!timeSlots.Afternoon || timeSlots.Afternoon.length === 0) &&
                   (!timeSlots.Evening || timeSlots.Evening.length === 0) && (
                    <p className="text-gray-600 text-xs sm:text-sm text-center py-4">
                      {t('cancellationDialog.noSlotsAvailable') || 'No slots available for this date'}
                    </p>
                  )}
                </div>
              )}

              {timeSlotConflict && (
                <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-red-50 border border-red-200 rounded-lg" style={{ borderWidth: '1px' }}>
                  <p className="text-red-800 text-xs sm:text-sm">{timeSlotConflict}</p>
                </div>
              )}
            </div>
          )}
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
            {t('cancellationDialog.cancelReschedule') || 'Cancel Reschedule'}
          </button>
          <button
            onClick={handleReschedule}
            disabled={isRescheduling || !selectedDate || !selectedTime || !!timeSlotConflict}
            className="flex-1 px-4 py-2.5 sm:py-3 text-white font-medium bg-[#FF63E9] rounded-lg hover:bg-[#FF63E9]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
          >
            {isRescheduling ? (t('cancellationDialog.rescheduling') || 'Rescheduling...') : (t('cancellationDialog.confirmReschedule') || 'Confirm Reschedule')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RescheduleBookingDialog;

