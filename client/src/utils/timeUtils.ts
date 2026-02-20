/**
 * Time utility functions for consistent time handling across the application
 * Follows Fiverr-style approach: Store in UTC (backend), display in user's browser timezone (frontend)
 */

/**
 * Default timezone fallback (Eastern Time - most common in Canada)
 * Only used if browser timezone detection fails
 */
const DEFAULT_TIMEZONE = 'America/Toronto';

/**
 * Get user's browser timezone (detected automatically)
 * This is the primary timezone used for all frontend displays
 * @returns IANA timezone identifier (e.g., 'America/Toronto', 'America/New_York', 'Asia/Karachi')
 */
export const getBrowserTimezone = (): string => {
  try {
    // Use Intl API to detect browser timezone
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return timezone || DEFAULT_TIMEZONE;
  } catch (error) {
    console.warn('Failed to detect browser timezone, using default:', error);
    return DEFAULT_TIMEZONE;
  }
};

/**
 * Get user's timezone from Redux store or use browser timezone
 * @param user - User object from Redux store (optional)
 * @returns IANA timezone identifier
 * @deprecated Use getBrowserTimezone() instead for display purposes
 */
export const getUserTimezone = (user?: any): string => {
  if (user?.timezone) {
    return user.timezone;
  }
  return getBrowserTimezone();
};

/**
 * Get current time in UTC to ensure consistency with backend
 */
export const getCurrentUTCTime = (): Date => {
  return new Date();
};

/**
 * Convert local datetime-local input to UTC ISO string
 * This ensures consistent timezone handling between frontend and backend
 */
export const convertLocalToUTC = (localDateTime: string): string => {
  if (!localDateTime) return '';
  
  // Create a date from the local datetime string
  const localDate = new Date(localDateTime);
  
  // Convert to UTC ISO string
  return localDate.toISOString();
};

/**
 * Convert UTC ISO string to local datetime-local format for HTML inputs
 */
export const convertUTCToLocal = (utcDateTime: string): string => {
  if (!utcDateTime) return '';
  
  const date = new Date(utcDateTime);
  
  // Format as YYYY-MM-DDTHH:MM for datetime-local input
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

/**
 * Validate if a time is at least N hours in the future
 */
export const isTimeInFuture = (time: string, hoursAhead: number = 1): boolean => {
  const targetTime = new Date(time);
  const now = new Date();
  const minTime = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
  
  // Use UTC comparison for consistency with backend
  return targetTime.getTime() >= minTime.getTime();
};

/**
 * Validate if a time is in the future (not past)
 */
export const isTimeNotPast = (time: string): boolean => {
  const targetTime = new Date(time);
  const now = new Date();
  
  // Use UTC comparison for consistency with backend
  return targetTime.getTime() > now.getTime();
};

/**
 * Get current language from localStorage (for date formatting)
 */
const getCurrentLanguage = (): string => {
  if (typeof window !== 'undefined') {
    const lang = localStorage.getItem('tressmee_language');
    return lang === 'en' ? 'en-US' : 'fr-CA';
  }
  return 'fr-CA';
};

/**
 * Check if current language is French
 */
const isFrench = (): boolean => {
  if (typeof window !== 'undefined') {
    const lang = localStorage.getItem('tressmee_language');
    return lang === 'fr';
  }
  return true; // Default to French
};

/**
 * Format time for display in user-friendly format (uses browser timezone)
 * @param time - ISO date string (stored in UTC)
 * @param timezone - IANA timezone identifier (optional, defaults to browser timezone)
 * @returns Formatted date string in user's local timezone
 */
export const formatTimeForDisplay = (time: string, timezone?: string): string => {
  const date = new Date(time);
  const tz = timezone || getBrowserTimezone();
  const locale = getCurrentLanguage();
  const use24Hour = isFrench();
  
  return new Intl.DateTimeFormat(locale, {
    timeZone: tz,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: use24Hour ? '2-digit' : 'numeric',
    minute: '2-digit',
    hour12: !use24Hour
  }).format(date);
};

/**
 * Format date for display in user's browser timezone
 * @param date - ISO date string or Date object (stored in UTC)
 * @param timezone - IANA timezone identifier (optional, defaults to browser timezone)
 * @param options - Intl.DateTimeFormatOptions (optional)
 * @returns Formatted date string in user's local timezone
 */
export const formatDateInTimezone = (
  date: string | Date,
  timezone?: string,
  options?: Intl.DateTimeFormatOptions
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const tz = timezone || getBrowserTimezone();
  const locale = getCurrentLanguage();
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    timeZone: tz,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options
  };
  
  return new Intl.DateTimeFormat(locale, defaultOptions).format(dateObj);
};

/**
 * Format time for display in user's browser timezone
 * @param date - ISO date string or Date object (stored in UTC)
 * @param timezone - IANA timezone identifier (optional, defaults to browser timezone)
 * @param options - Intl.DateTimeFormatOptions (optional)
 * @returns Formatted time string in user's local timezone
 */
export const formatTimeInTimezone = (
  date: string | Date,
  timezone?: string,
  options?: Intl.DateTimeFormatOptions
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const tz = timezone || getBrowserTimezone();
  const locale = getCurrentLanguage();
  const use24Hour = isFrench();
  
  // If hour12 is explicitly set in options, use it; otherwise use language-based default
  const hour12 = options?.hour12 !== undefined ? options.hour12 : !use24Hour;
  const hourFormat = options?.hour !== undefined ? options.hour : (use24Hour ? '2-digit' : 'numeric');
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    timeZone: tz,
    hour: hourFormat,
    minute: '2-digit',
    hour12: hour12,
    ...options
  };
  
  return new Intl.DateTimeFormat(locale, defaultOptions).format(dateObj);
};

/**
 * Format date and time together in user's browser timezone
 * @param date - ISO date string or Date object (stored in UTC)
 * @param timezone - IANA timezone identifier (optional, defaults to browser timezone)
 * @param options - Intl.DateTimeFormatOptions (optional)
 * @returns Formatted date and time string in user's local timezone
 */
export const formatDateTimeInTimezone = (
  date: string | Date,
  timezone?: string,
  options?: Intl.DateTimeFormatOptions
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const tz = timezone || getBrowserTimezone();
  const locale = getCurrentLanguage();
  const use24Hour = isFrench();
  
  // If hour12 is explicitly set in options, use it; otherwise use language-based default
  const hour12 = options?.hour12 !== undefined ? options.hour12 : !use24Hour;
  const hourFormat = options?.hour !== undefined ? options.hour : (use24Hour ? '2-digit' : 'numeric');
  
  const defaultOptions: Intl.DateTimeFormatOptions = {
    timeZone: tz,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: hourFormat,
    minute: '2-digit',
    hour12: hour12,
    ...options
  };
  
  return new Intl.DateTimeFormat(locale, defaultOptions).format(dateObj);
};

/**
 * Get timezone abbreviation (e.g., EST, PST) for user's browser timezone
 * @param date - ISO date string or Date object (stored in UTC)
 * @param timezone - IANA timezone identifier (optional, defaults to browser timezone)
 * @returns Timezone abbreviation
 */
export const getTimezoneAbbreviation = (
  date: string | Date,
  timezone?: string
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const tz = timezone || getBrowserTimezone();
  const locale = getCurrentLanguage();
  
  const formatter = new Intl.DateTimeFormat(locale, {
    timeZone: tz,
    timeZoneName: 'short'
  });
  
  const parts = formatter.formatToParts(dateObj);
  const tzPart = parts.find(part => part.type === 'timeZoneName');
  
  return tzPart ? tzPart.value : '';
};

/**
 * Get timezone offset in minutes
 */
export const getTimezoneOffset = (): number => {
  return new Date().getTimezoneOffset();
};

/**
 * Create a date that represents "now" in UTC for consistent validation
 * This ensures frontend validation matches backend validation
 */
export const getValidationNow = (): Date => {
  return new Date();
};

/**
 * Convert a local time string (HH:mm) to UTC time string (HH:mm)
 * Uses a reference date to determine timezone offset (accounts for DST)
 * @param localTimeString - Time string in format "HH:mm" (e.g., "09:00")
 * @param referenceDate - Optional reference date (defaults to today)
 * @returns UTC time string in format "HH:mm"
 */
export const convertLocalTimeStringToUTCTimeString = (
  localTimeString: string,
  referenceDate?: Date
): string => {
  if (!localTimeString || !localTimeString.match(/^\d{2}:\d{2}$/)) {
    return localTimeString; // Return as-is if invalid format
  }

  const refDate = referenceDate || new Date();
  const [hours, minutes] = localTimeString.split(':').map(Number);

  // Create a date with the local time in the user's browser timezone
  // This correctly accounts for DST
  const localDateTime = new Date(
    refDate.getFullYear(),
    refDate.getMonth(),
    refDate.getDate(),
    hours,
    minutes,
    0,
    0
  );

  // Get UTC hours and minutes
  // This correctly converts from local timezone to UTC
  const utcHours = localDateTime.getUTCHours();
  const utcMinutes = localDateTime.getUTCMinutes();

  // Handle day rollover (e.g., 9:00 PM EST = 2:00 AM UTC next day)
  // For availability, we store the time as-is and handle rollover in backend
  // Format as HH:mm
  return `${utcHours.toString().padStart(2, '0')}:${utcMinutes.toString().padStart(2, '0')}`;
};

/**
 * Convert a UTC time string (HH:mm) to local time string (HH:mm)
 * Uses a reference date to determine timezone offset (accounts for DST)
 * @param utcTimeString - UTC time string in format "HH:mm" (e.g., "14:00")
 * @param referenceDate - Optional reference date (defaults to today)
 * @returns Local time string in format "HH:mm"
 */
export const convertUTCTimeStringToLocalTimeString = (
  utcTimeString: string,
  referenceDate?: Date
): string => {
  if (!utcTimeString || !utcTimeString.match(/^\d{2}:\d{2}$/)) {
    return utcTimeString; // Return as-is if invalid format
  }

  const refDate = referenceDate || new Date();
  const [utcHours, utcMinutes] = utcTimeString.split(':').map(Number);

  // Create a date with the UTC time
  const utcDateTime = new Date(
    Date.UTC(
      refDate.getUTCFullYear(),
      refDate.getUTCMonth(),
      refDate.getUTCDate(),
      utcHours,
      utcMinutes,
      0,
      0
    )
  );

  // Get local hours and minutes
  const localHours = utcDateTime.getHours();
  const localMinutes = utcDateTime.getMinutes();

  // Format as HH:mm
  return `${localHours.toString().padStart(2, '0')}:${localMinutes.toString().padStart(2, '0')}`;
};

/**
 * Convert a local Date object to UTC ISO string
 * This is used when user selects a date/time in their browser timezone
 * and we need to send it to the backend as UTC
 * @param localDate - Date object created in local timezone
 * @returns UTC ISO string (e.g., "2025-01-30T10:00:00.000Z")
 */
export const convertLocalDateTimeToUTC = (localDate: Date): string => {
  if (!localDate) return '';
  return localDate.toISOString();
};

/**
 * Convert a date and time string to UTC ISO string
 * This is used when user selects a date and a time string (e.g., "2:00 PM")
 * and we need to combine them and convert to UTC
 * @param date - Date object representing the selected date
 * @param timeString - Time string in format "HH:mm" or "h:mm AM/PM"
 * @returns UTC ISO string
 */
export const convertLocalTimeStringToUTC = (date: Date, timeString: string): string => {
  if (!date || !timeString) return '';
  
  // Parse time string - handle both 24-hour (HH:mm) and 12-hour (h:mm AM/PM) formats
  let hours = 0;
  let minutes = 0;
  
  // Try 12-hour format first (e.g., "2:00 PM" or "2:00PM")
  const twelveHourMatch = timeString.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (twelveHourMatch) {
    hours = parseInt(twelveHourMatch[1], 10);
    minutes = parseInt(twelveHourMatch[2], 10);
    const period = twelveHourMatch[3].toUpperCase();
    
    if (period === 'PM' && hours !== 12) {
      hours += 12;
    } else if (period === 'AM' && hours === 12) {
      hours = 0;
    }
  } else {
    // Try 24-hour format (e.g., "14:00")
    const twentyFourHourMatch = timeString.match(/(\d+):(\d+)/);
    if (twentyFourHourMatch) {
      hours = parseInt(twentyFourHourMatch[1], 10);
      minutes = parseInt(twentyFourHourMatch[2], 10);
    } else {
      throw new Error(`Invalid time format: ${timeString}. Expected "HH:mm" or "h:mm AM/PM"`);
    }
  }
  
  // Create a new Date object with the local date and time
  // This will be interpreted in the user's browser timezone
  const localDateTime = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    hours,
    minutes,
    0,
    0
  );
  
  // Convert to UTC ISO string
  return localDateTime.toISOString();
};
