import React, { useMemo } from 'react';
import { Event } from '../pages/CalendarPage';
import { colors } from '@/lib/colors';

interface WeeklyCalendarProps {
  selectedDate: Date;
  events: Event[];
  availabilityTimeRange?: { startHour: number; endHour: number };
  onEventClick?: (event: Event) => void;
  onDateChange?: (date: Date) => void;
}

const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({ selectedDate, events, availabilityTimeRange, onEventClick, onDateChange }) => {
  // Get the week starting from Sunday
  const weekDays = useMemo(() => {
    const date = new Date(selectedDate);
    const day = date.getDay();
    // Calculate Sunday of the week containing selectedDate
    // day 0 = Sunday, day 1 = Monday, etc.
    const diff = -day; // Adjust to Sunday
    const sunday = new Date(date);
    sunday.setDate(date.getDate() + diff);
    sunday.setHours(0, 0, 0, 0); // Reset time to start of day
    
    const days = [];
    for (let i = 0; i < 7; i++) { // Sunday to Saturday
      const dayDate = new Date(sunday);
      dayDate.setDate(sunday.getDate() + i);
      days.push(dayDate);
    }
    return days;
  }, [selectedDate]);

  // Calculate time range based on availability, with fallback to events
  // Generate 30-minute interval slots
  const { startHour, endHour, timeSlots } = useMemo(() => {
    // Use availability time range if provided
    if (availabilityTimeRange) {
      const { startHour: availStart, endHour: availEnd } = availabilityTimeRange;
      const slots: Array<{ hour: number; minute: number }> = [];
      for (let hour = availStart; hour < availEnd; hour++) {
        slots.push({ hour, minute: 0 });
        slots.push({ hour, minute: 30 });
      }
      // Add the final hour if needed
      if (availEnd > availStart) {
        slots.push({ hour: availEnd, minute: 0 });
      }
      return { startHour: availStart, endHour: availEnd, timeSlots: slots };
    }
    
    // Fallback: Calculate from events if no availability
    let minHour = 6; // Default start: 6 AM
    let maxHour = 22; // Default end: 10 PM
    
    // Find min and max hours from all events in the week
    weekDays.forEach(day => {
      const dayEvents = events.filter(event => {
        if (event.type !== 'appointment') return false;
        
        let eventDate: Date;
        if (event.startTime) {
          eventDate = new Date(event.startTime);
        } else if (event.bookingData?.bookingStartTime) {
          eventDate = new Date(event.bookingData.bookingStartTime);
        } else {
          eventDate = new Date(event.date);
        }
        
        return eventDate.getFullYear() === day.getFullYear() &&
               eventDate.getMonth() === day.getMonth() &&
               eventDate.getDate() === day.getDate();
      });
      
      dayEvents.forEach(event => {
        let startTime: Date;
        if (event.startTime) {
          startTime = new Date(event.startTime);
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
        maxHour = Math.max(maxHour, hour + 1); // Add 1 to ensure we show the end hour
        
        // Also check end time
        if (event.bookingData?.bookingEndTime) {
          const endTime = new Date(event.bookingData.bookingEndTime);
          maxHour = Math.max(maxHour, endTime.getHours() + 1);
        }
      });
    });
    
    // Round down to nearest hour for start, round up for end
    minHour = Math.floor(minHour);
    maxHour = Math.ceil(maxHour);
    
    // Ensure minimum range of 8 hours
    if (maxHour - minHour < 8) {
      const center = Math.floor((minHour + maxHour) / 2);
      minHour = Math.max(6, center - 4);
      maxHour = Math.min(22, center + 4);
    }
    
    // Generate 30-minute interval time slots
    const slots: Array<{ hour: number; minute: number }> = [];
    for (let hour = minHour; hour < maxHour; hour++) {
      slots.push({ hour, minute: 0 });
      slots.push({ hour, minute: 30 });
    }
    // Add the final hour if needed
    if (maxHour > minHour) {
      slots.push({ hour: maxHour, minute: 0 });
    }
    
    return { startHour: minHour, endHour: maxHour, timeSlots: slots };
  }, [events, weekDays, availabilityTimeRange]);

  // Get events for a specific day
  const getEventsForDay = (day: Date) => {
    // Normalize day to start of day for comparison
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);
    
    return events.filter(event => {
      // Include both appointments and blocked time events
      if (event.type !== 'appointment' && event.type !== 'blocked') return false;
      
      // Check if event is on this day using multiple date sources
      // For calendar events, use originalStartTime (ISO string) instead of startTime (formatted string)
      let eventDate: Date;
      if (event.originalStartTime) {
        // Calendar events use originalStartTime (ISO string)
        eventDate = new Date(event.originalStartTime);
      } else if (event.bookingData?.bookingStartTime) {
        // Real appointments use bookingStartTime
        eventDate = new Date(event.bookingData.bookingStartTime);
      } else if (event.date) {
        // Fallback to date field
        eventDate = new Date(event.date);
      } else {
        return false; // No date information available
      }
      
      // Normalize event date to start of day for comparison
      const eventDayStart = new Date(eventDate);
      eventDayStart.setHours(0, 0, 0, 0);
      
      // Compare dates (year, month, day only)
      return eventDayStart.getTime() === dayStart.getTime();
    });
  };

  // Get event start time in minutes from startHour
  const getEventStartMinutes = (event: Event) => {
    let startTime: Date;
    
    // For calendar events (both appointment and blocked), use originalStartTime (ISO string)
    // originalStartTime is set for calendar events created via AddEventModal
    if (event.originalStartTime) {
      startTime = new Date(event.originalStartTime);
    } else if (event.bookingData?.bookingStartTime) {
      // Real appointments use bookingStartTime
      startTime = new Date(event.bookingData.bookingStartTime);
    } else if (event.time) {
      // Fallback: parse formatted time string
      const [hour, minute = 0] = event.time.split(':').map(Number);
      startTime = new Date();
      startTime.setHours(hour, minute, 0, 0);
    } else {
      return 0; // Default to startHour
    }
    
    const hours = startTime.getHours();
    const minutes = startTime.getMinutes();
    const totalMinutes = (hours - startHour) * 60 + minutes;
    return Math.max(0, totalMinutes); // Don't allow negative
  };

  // Get event duration in minutes
  const getEventDuration = (event: Event) => {
    // For calendar events (both appointment and blocked), use originalStartTime and originalEndTime (ISO strings)
    if (event.originalStartTime && event.originalEndTime) {
      const start = new Date(event.originalStartTime);
      const end = new Date(event.originalEndTime);
      return Math.max(15, (end.getTime() - start.getTime()) / (1000 * 60)); // Minimum 15 minutes
    }
    // For real appointments, use bookingStartTime and bookingEndTime
    if (event.bookingData?.bookingStartTime && event.bookingData?.bookingEndTime) {
      const start = new Date(event.bookingData.bookingStartTime);
      const end = new Date(event.bookingData.bookingEndTime);
      return Math.max(15, (end.getTime() - start.getTime()) / (1000 * 60)); // Minimum 15 minutes
    }
    if (event.duration) {
      return event.duration;
    }
    return 60; // Default 1 hour
  };

  const formatTime = (slot: { hour: number; minute: number } | number) => {
    if (typeof slot === 'number') {
      // Legacy support for number format
      return `${slot.toString().padStart(2, '0')}:00`;
    }
    return `${slot.hour.toString().padStart(2, '0')}:${slot.minute.toString().padStart(2, '0')}`;
  };

  const formatDayLabel = (date: Date) => {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const dayNumber = date.getDate();
    const monthName = date.toLocaleDateString('en-US', { month: 'long' });
    return `${dayName} ${dayNumber} ${monthName}`;
  };

  // Calculate total number of 30-minute slots
  const totalSlots = useMemo(() => {
    return timeSlots.length;
  }, [timeSlots]);

  // Calculate fixed height per 30-minute slot (in pixels)
  const slotHeightPx = 60; // 60px per 30-minute slot (increased from 40px to show service name)
  const totalHeightPx = useMemo(() => {
    return totalSlots * slotHeightPx;
  }, [totalSlots]);

  // Calculate event position and size based on dynamic time range
  const getEventStyle = (event: Event) => {
    const startMinutes = getEventStartMinutes(event);
    const duration = getEventDuration(event);
    
    // Calculate position and height in pixels (using 60px per 30-minute slot)
    // Each 30-minute slot is 60px, so each minute is 60/30 = 2px
    const pixelsPerMinute = slotHeightPx / 30; // 60px / 30 minutes = 2px per minute
    const topPx = startMinutes * pixelsPerMinute;
    const heightPx = Math.max(duration * pixelsPerMinute, 60); // Minimum 60px height to show all content
    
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
      left: '0px',
      right: '0px',
      backgroundColor,
      borderLeft: event.type === 'blocked' ? '3px solid #EF4444' : '3px solid transparent',
      zIndex: 10,
    };
  };

  const handlePreviousWeek = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 7);
    onDateChange?.(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 7);
    onDateChange?.(newDate);
  };

  return (
    <div className="w-full">
      {/* Week Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0 mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePreviousWeek}
            className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Previous week"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-5 sm:h-5">
              <path d="m15 18-6-6 6-6"/>
            </svg>
          </button>
          <button
            onClick={handleNextWeek}
            className="p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Next week"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-5 sm:h-5">
              <path d="m9 18 6-6-6-6"/>
            </svg>
          </button>
        </div>
        <div className="text-xs sm:text-sm font-semibold text-gray-700 text-center sm:text-right">
          <span className="hidden sm:inline">
            {weekDays[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - {weekDays[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
          <span className="sm:hidden">
            {weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Calendar Container with Horizontal Scroll */}
      <div className="overflow-x-auto -mx-2 sm:mx-0 w-full">
        <div className="block w-full px-2 sm:px-0" style={{ minWidth: '880px' }}>
          {/* Days Header */}
          <div className="grid grid-cols-7" style={{ gridTemplateColumns: '80px repeat(7, 1fr)' }}>
            <div className="text-xs sm:text-sm font-semibold text-gray-500"></div> {/* Time column header */}
            {weekDays.map((day, index) => {
              const dayName = day.toLocaleDateString('en-US', { weekday: 'long' });
              const dayShortName = day.toLocaleDateString('en-US', { weekday: 'short' });
              const dayNumber = day.getDate();
              const monthName = day.toLocaleDateString('en-US', { month: 'long' });
              const monthShortName = day.toLocaleDateString('en-US', { month: 'short' });
              
              return (
                <div 
                  key={index} 
                  className="text-center py-2 sm:py-3 border-r last:border-r-0"
                  style={{ borderColor: '#E5E7EB' }}
                >
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mb-0.5 sm:mb-1">
                    <span className="hidden sm:inline">{dayName}</span>
                    <span className="sm:hidden">{dayShortName}</span>
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600">
                    <span className="hidden sm:inline">{dayNumber} {monthName}</span>
                    <span className="sm:hidden">{dayNumber} {monthShortName}</span>
                  </p>
                </div>
              );
            })}
          </div>

          {/* Calendar Grid */}
          <div className="border-t border-gray-200">
            <div className="grid grid-cols-7 gap-0" style={{ gridTemplateColumns: '80px repeat(7, 1fr)' }}>
              {/* Time column */}
              <div className="border-r border-gray-200 sticky left-0 bg-white z-20 min-w-[80px]" style={{ height: `${totalHeightPx}px` }}>
                {timeSlots.map((slot, index) => {
                  return (
                    <div
                      key={`${slot.hour}-${slot.minute}-${index}`}
                      className="border-b border-gray-200 p-1 sm:p-1.5 text-xs text-gray-600 font-medium flex items-center"
                      style={{ height: `${slotHeightPx}px` }}
                    >
                      {formatTime(slot)}
                    </div>
                  );
                })}
              </div>

              {/* Day columns */}
              {weekDays.map((day, dayIndex) => {
                const dayEvents = getEventsForDay(day);
                
                return (
                  <div 
                    key={dayIndex} 
                    className="border-r border-gray-200 last:border-r-0 relative"
                    style={{ height: `${totalHeightPx}px` }}
                  >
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
                
                {/* Render all events for this day with absolute positioning */}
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
                  if (event.originalStartTime) {
                    startTime = new Date(event.originalStartTime);
                  } else if (event.bookingData?.bookingStartTime) {
                    startTime = new Date(event.bookingData.bookingStartTime);
                  } else if (event.time) {
                    // Parse time string if available
                    const [hour, minute = 0] = event.time.split(':').map(Number);
                    startTime = new Date();
                    startTime.setHours(hour, minute, 0, 0);
                  }
                  
                  // For calendar events, use originalEndTime (ISO string)
                  if (event.originalEndTime) {
                    endTime = new Date(event.originalEndTime);
                  } else if (event.bookingData?.bookingEndTime) {
                    endTime = new Date(event.bookingData.bookingEndTime);
                  } else if (startTime && event.duration) {
                    // Use duration if available
                    endTime = new Date(startTime.getTime() + event.duration * 60 * 1000);
                  }
                  
                  if (startTime && endTime) {
                    const startHours = startTime.getHours();
                    const startMinutes = startTime.getMinutes();
                    const endHours = endTime.getHours();
                    const endMinutes = endTime.getMinutes();
                    timeRange = `${startHours.toString().padStart(2, '0')}:${startMinutes.toString().padStart(2, '0')} - ${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
                  } else if (startTime) {
                    const startHours = startTime.getHours();
                    const startMinutes = startTime.getMinutes();
                    timeRange = `${startHours.toString().padStart(2, '0')}:${startMinutes.toString().padStart(2, '0')}`;
                  } else if (event.time) {
                    timeRange = event.time;
                  }
                  
                  return (
                    <div
                      key={eventIndex}
                      onClick={() => onEventClick?.(event)}
                      className="py-1.5 sm:py-2 px-2 sm:px-2.5 cursor-pointer hover:opacity-90 transition-opacity overflow-hidden flex flex-col justify-start"
                      style={getEventStyle(event)}
                    >
                      <p className="text-[11px] sm:text-xs font-bold truncate mb-0.5" style={{ color: isBlocked ? '#EF4444' : (isCompleted ? '#9CA3AF' : colors.pink) }}>{timeRange}</p>
                      <p className="text-[11px] sm:text-xs font-medium truncate mb-0.5" style={{ color: isCompleted ? '#9CA3AF' : '#374151' }}>{displayTitle}</p>
                      {displaySubtitle && <p className="text-[11px] sm:text-xs truncate" style={{ color: isCompleted ? '#9CA3AF' : '#4B5563' }}>{displaySubtitle}</p>}
                    </div>
                  );
                })}
              </div>
            );
          })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyCalendar;

