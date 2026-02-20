import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Event } from '../pages/CalendarPage';
import { colors } from '@/lib/colors';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface DailyCalendarProps {
  selectedDate: Date;
  events: Event[];
  availabilityTimeRange?: { startHour: number; endHour: number };
  onEventClick?: (event: Event) => void;
  onDateChange?: (date: Date) => void;
}

const DailyCalendar: React.FC<DailyCalendarProps> = ({ 
  selectedDate, 
  events, 
  availabilityTimeRange, 
  onEventClick,
  onDateChange 
}) => {
  const { t } = useLanguage();
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Minimum swipe distance (in pixels)
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      // Swipe left - go to next day
      const nextDate = new Date(selectedDate);
      nextDate.setDate(nextDate.getDate() + 1);
      onDateChange?.(nextDate);
    } else if (isRightSwipe) {
      // Swipe right - go to previous day
      const prevDate = new Date(selectedDate);
      prevDate.setDate(prevDate.getDate() - 1);
      onDateChange?.(prevDate);
    }
  };

  // Calculate time range based on availability, with fallback to events
  const { startHour, endHour, timeSlots } = useMemo(() => {
    if (availabilityTimeRange) {
      const { startHour: availStart, endHour: availEnd } = availabilityTimeRange;
      const slots: Array<{ hour: number; minute: number }> = [];
      for (let hour = availStart; hour < availEnd; hour++) {
        slots.push({ hour, minute: 0 });
        slots.push({ hour, minute: 30 });
      }
      if (availEnd > availStart) {
        slots.push({ hour: availEnd, minute: 0 });
      }
      return { startHour: availStart, endHour: availEnd, timeSlots: slots };
    }
    
    // Fallback: Calculate from events
    let minHour = 6;
    let maxHour = 22;
    
    const dayEvents = events.filter(event => {
      if (event.type !== 'appointment' && event.type !== 'blocked') return false;
      
      let eventDate: Date;
      // For calendar events, use originalStartTime (ISO string) instead of startTime (formatted string)
      if (event.originalStartTime) {
        eventDate = new Date(event.originalStartTime);
      } else if (event.bookingData?.bookingStartTime) {
        eventDate = new Date(event.bookingData.bookingStartTime);
      } else {
        eventDate = new Date(event.date);
      }
      
      return eventDate.getFullYear() === selectedDate.getFullYear() &&
             eventDate.getMonth() === selectedDate.getMonth() &&
             eventDate.getDate() === selectedDate.getDate();
    });
    
    dayEvents.forEach(event => {
      let startTime: Date;
      // For calendar events, use originalStartTime (ISO string)
      if (event.originalStartTime) {
        startTime = new Date(event.originalStartTime);
      } else if (event.bookingData?.bookingStartTime) {
        startTime = new Date(event.bookingData.bookingStartTime);
      } else if (event.time) {
        const [hour, minute = 0] = event.time.split(':').map(Number);
        startTime = new Date();
        startTime.setHours(hour, minute, 0, 0);
      } else {
        return;
      }
      
      const hour = startTime.getHours();
      minHour = Math.min(minHour, hour);
      maxHour = Math.max(maxHour, hour + 1);
      
      if (event.bookingData?.bookingEndTime) {
        const endTime = new Date(event.bookingData.bookingEndTime);
        maxHour = Math.max(maxHour, endTime.getHours() + 1);
      }
    });
    
    minHour = Math.floor(minHour);
    maxHour = Math.ceil(maxHour);
    
    if (maxHour - minHour < 8) {
      const center = Math.floor((minHour + maxHour) / 2);
      minHour = Math.max(6, center - 4);
      maxHour = Math.min(22, center + 4);
    }
    
    const slots: Array<{ hour: number; minute: number }> = [];
    for (let hour = minHour; hour < maxHour; hour++) {
      slots.push({ hour, minute: 0 });
      slots.push({ hour, minute: 30 });
    }
    if (maxHour > minHour) {
      slots.push({ hour: maxHour, minute: 0 });
    }
    
    return { startHour: minHour, endHour: maxHour, timeSlots: slots };
  }, [events, selectedDate, availabilityTimeRange]);

  // Get events for the selected day
  const getEventsForDay = (date: Date) => {
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    return events.filter(event => {
      // Include both appointments and blocked time events
      if (event.type !== 'appointment' && event.type !== 'blocked') return false;
      
      let eventDate: Date;
      // For calendar events, use originalStartTime (ISO string) instead of startTime (formatted string)
      if (event.originalStartTime) {
        eventDate = new Date(event.originalStartTime);
      } else if (event.bookingData?.bookingStartTime) {
        eventDate = new Date(event.bookingData.bookingStartTime);
      } else if (event.date) {
        eventDate = new Date(event.date);
      } else {
        return false;
      }
      
      const eventDayStart = new Date(eventDate);
      eventDayStart.setHours(0, 0, 0, 0);
      
      return eventDayStart.getTime() === dayStart.getTime();
    });
  };

  const dayEvents = useMemo(() => getEventsForDay(selectedDate), [selectedDate, events]);

  // Get event start time in minutes from startHour
  const getEventStartMinutes = (event: Event) => {
    let startTime: Date;
    
    // For calendar events (both appointment and blocked), use originalStartTime (ISO string)
    if (event.originalStartTime) {
      startTime = new Date(event.originalStartTime);
    } else if (event.bookingData?.bookingStartTime) {
      startTime = new Date(event.bookingData.bookingStartTime);
    } else if (event.time) {
      const [hour, minute = 0] = event.time.split(':').map(Number);
      startTime = new Date();
      startTime.setHours(hour, minute, 0, 0);
    } else {
      return 0;
    }
    
    const hours = startTime.getHours();
    const minutes = startTime.getMinutes();
    const totalMinutes = (hours - startHour) * 60 + minutes;
    return Math.max(0, totalMinutes);
  };

  // Get event duration in minutes
  const getEventDuration = (event: Event) => {
    // For calendar events (both appointment and blocked), use originalStartTime and originalEndTime (ISO strings)
    if (event.originalStartTime && event.originalEndTime) {
      const start = new Date(event.originalStartTime);
      const end = new Date(event.originalEndTime);
      return Math.max(15, (end.getTime() - start.getTime()) / (1000 * 60));
    }
    if (event.startTime && event.bookingData?.bookingEndTime) {
      const start = new Date(event.startTime);
      const end = new Date(event.bookingData.bookingEndTime);
      return Math.max(15, (end.getTime() - start.getTime()) / (1000 * 60));
    }
    if (event.duration) {
      return event.duration;
    }
    return 60;
  };

  const formatTime = (slot: { hour: number; minute: number }) => {
    return `${slot.hour.toString().padStart(2, '0')}:${slot.minute.toString().padStart(2, '0')}`;
  };

  const slotHeightPx = 60;
  const totalSlots = timeSlots.length;
  const totalHeightPx = totalSlots * slotHeightPx;

  // Calculate event position and size
  const getEventStyle = (event: Event) => {
    const startMinutes = getEventStartMinutes(event);
    const duration = getEventDuration(event);
    
    const pixelsPerMinute = slotHeightPx / 30;
    const topPx = startMinutes * pixelsPerMinute;
    const heightPx = Math.max(duration * pixelsPerMinute, 60);
    
    // Check if appointment is completed
    const isCompleted = event.type === 'appointment' && 
      (event.status === 'completed' || event.bookingData?.status === 'completed');
    
    // Use brand pink #FF63E9 with 20% opacity for appointments
    // Use grey for completed appointments
    // Always use brand pink for appointments, ignore event.color
    const backgroundColor = 
      (event.type === 'blocked' ? 'rgba(239, 68, 68, 0.2)' : // Light red for blocked
       isCompleted ? 'rgba(156, 163, 175, 0.3)' : // Grey for completed appointments
       event.type === 'appointment' ? 'rgba(255, 99, 233, 0.2)' : // Brand pink #FF63E9 with 20% opacity
       event.color || 'rgba(243, 244, 246, 0.2)'); // Use event.color for other types, or gray
    
    return {
      position: 'absolute' as const,
      top: `${topPx}px`,
      height: `${heightPx}px`,
      left: '8px',
      right: '8px',
      backgroundColor,
      borderLeft: event.type === 'blocked' ? '3px solid #EF4444' : '3px solid transparent',
      zIndex: 10,
    };
  };

  const handlePreviousDay = () => {
    const prevDate = new Date(selectedDate);
    prevDate.setDate(prevDate.getDate() - 1);
    onDateChange?.(prevDate);
  };

  const handleNextDay = () => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(nextDate.getDate() + 1);
    onDateChange?.(nextDate);
  };

  const handleToday = () => {
    onDateChange?.(new Date());
  };

  const formatDayLabel = (date: Date) => {
    const language = typeof window !== 'undefined' ? localStorage.getItem('tressmee_language') || 'en' : 'en';
    const locale = language === 'fr' ? 'fr-FR' : 'en-US';
    const dayName = date.toLocaleDateString(locale, { weekday: 'long' });
    const dayNumber = date.getDate();
    const monthName = date.toLocaleDateString(locale, { month: 'long' });
    const year = date.getFullYear();
    return `${dayName}, ${monthName} ${dayNumber}, ${year}`;
  };

  return (
    <div className="w-full">
      {/* Day Navigation */}
      <div className="flex flex-col items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 w-full">
          <button
            onClick={handlePreviousDay}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleToday}
            className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex-1"
          >
            {t('common.today')}
          </button>
          <button
            onClick={handleNextDay}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Next day"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        <div className="text-sm font-semibold text-gray-700 text-center w-full">
          {formatDayLabel(selectedDate)}
        </div>
      </div>

      {/* Daily Calendar Container with Swipe Support */}
      <div 
        ref={containerRef}
        className="border border-gray-200 rounded-lg overflow-hidden bg-white"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="relative" style={{ height: `${totalHeightPx}px` }}>
          {/* Time column */}
          <div className="absolute left-0 top-0 bottom-0 w-16 border-r border-gray-200 bg-white z-20">
            {timeSlots.map((slot, index) => {
              return (
                <div
                  key={`${slot.hour}-${slot.minute}-${index}`}
                  className="border-b border-gray-200 p-1.5 text-xs text-gray-600 font-medium flex items-center justify-end pr-2"
                  style={{ height: `${slotHeightPx}px` }}
                >
                  {formatTime(slot)}
                </div>
              );
            })}
          </div>

          {/* Events column */}
          <div className="ml-16 relative" style={{ height: `${totalHeightPx}px` }}>
            {/* Render 30-minute slot dividers */}
            {timeSlots.map((slot, slotIndex) => {
              const slotPosition = slotIndex * slotHeightPx;
              return (
                <div
                  key={`divider-${slot.hour}-${slot.minute}-${slotIndex}`}
                  className="absolute left-0 right-0 border-b border-gray-200"
                  style={{ 
                    top: `${slotPosition}px`,
                    pointerEvents: 'none'
                  }}
                />
              );
            })}
            
            {/* Render all events for this day */}
            {dayEvents.map((event, eventIndex) => {
              // Handle different event types
              const isBlocked = event.type === 'blocked';
              const isCompleted = event.type === 'appointment' && 
                (event.status === 'completed' || event.bookingData?.status === 'completed');
              const displayTitle = isBlocked ? (event.title || 'Blocked Time') : (event.clientName || event.client || 'Client');
              const displaySubtitle = isBlocked ? ((event as any).notes || '') : (event.service || 'Service');
              let timeRange = '';
              
              // Calculate time range - always show start and end if available
              let startTime: Date | null = null;
              let endTime: Date | null = null;
              
              // For calendar events (both appointment and blocked), use originalStartTime and originalEndTime (ISO strings)
              if (event.originalStartTime && typeof event.originalStartTime === 'string' && event.originalStartTime.trim() !== '') {
                startTime = new Date(event.originalStartTime);
                // If date is invalid, set to null
                if (isNaN(startTime.getTime())) {
                  startTime = null;
                }
              } else if (event.bookingData?.bookingStartTime) {
                startTime = new Date(event.bookingData.bookingStartTime);
                if (isNaN(startTime.getTime())) {
                  startTime = null;
                }
              } else if (event.time) {
                // Parse time string if available
                const [hour, minute = 0] = event.time.split(':').map(Number);
                if (!isNaN(hour) && !isNaN(minute)) {
                  startTime = new Date();
                  startTime.setHours(hour, minute, 0, 0);
                }
              }
              
              // For calendar events, use originalEndTime (ISO string)
              if (event.originalEndTime && typeof event.originalEndTime === 'string' && event.originalEndTime.trim() !== '') {
                endTime = new Date(event.originalEndTime);
                // If date is invalid, set to null
                if (isNaN(endTime.getTime())) {
                  endTime = null;
                }
              } else if (event.bookingData?.bookingEndTime) {
                endTime = new Date(event.bookingData.bookingEndTime);
                if (isNaN(endTime.getTime())) {
                  endTime = null;
                }
              } else if (startTime && event.duration) {
                // Use duration if available
                endTime = new Date(startTime.getTime() + event.duration * 60 * 1000);
              }
              
              if (startTime && endTime && !isNaN(startTime.getTime()) && !isNaN(endTime.getTime())) {
                const startHours = startTime.getHours();
                const startMinutes = startTime.getMinutes();
                const endHours = endTime.getHours();
                const endMinutes = endTime.getMinutes();
                if (!isNaN(startHours) && !isNaN(startMinutes) && !isNaN(endHours) && !isNaN(endMinutes)) {
                  timeRange = `${startHours.toString().padStart(2, '0')}:${startMinutes.toString().padStart(2, '0')} - ${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
                }
              } else if (startTime && !isNaN(startTime.getTime())) {
                const startHours = startTime.getHours();
                const startMinutes = startTime.getMinutes();
                if (!isNaN(startHours) && !isNaN(startMinutes)) {
                  timeRange = `${startHours.toString().padStart(2, '0')}:${startMinutes.toString().padStart(2, '0')}`;
                }
              } else if (event.time) {
                timeRange = event.time;
              }
              
              return (
                <div
                  key={eventIndex}
                  onClick={() => onEventClick?.(event)}
                  className="py-1.5 px-2.5 cursor-pointer hover:opacity-90 transition-opacity overflow-hidden flex flex-col justify-start rounded"
                  style={getEventStyle(event)}
                >
                  <p className="text-xs font-bold truncate mb-0.5" style={{ color: isBlocked ? '#EF4444' : (isCompleted ? '#9CA3AF' : colors.pink) }}>{timeRange}</p>
                  <p className="text-xs font-medium truncate mb-0.5" style={{ color: isCompleted ? '#9CA3AF' : '#374151' }}>{displayTitle}</p>
                  {displaySubtitle && <p className="text-xs truncate" style={{ color: isCompleted ? '#9CA3AF' : '#4B5563' }}>{displaySubtitle}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyCalendar;

