/**
 * Normalize phone number to a consistent format
 * Removes all non-digit characters and ensures consistent formatting
 * @param phoneNumber Raw phone number input
 * @returns Normalized phone number in format: +1XXXXXXXXXX
 */
export function normalizePhoneNumber(phoneNumber: string): string {
  if (!phoneNumber) return '';
  
  // Remove all non-digit characters
  const digitsOnly = phoneNumber.replace(/\D/g, '');
  
  // Handle different cases
  if (digitsOnly.length === 10) {
    // 10 digits: assume US/Canada number, add country code
    return `+1${digitsOnly}`;
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith('1')) {
    // 11 digits starting with 1: remove the leading 1 and add +1
    return `+1${digitsOnly.substring(1)}`;
  } else if (digitsOnly.length === 11 && !digitsOnly.startsWith('1')) {
    // 11 digits not starting with 1: add +1
    return `+1${digitsOnly}`;
  } else if (digitsOnly.length > 11) {
    // More than 11 digits: take last 10 and add +1
    return `+1${digitsOnly.slice(-10)}`;
  } else if (digitsOnly.length < 10) {
    // Less than 10 digits: return as is (invalid)
    return phoneNumber;
  }
  
  return `+1${digitsOnly}`;
}

/**
 * Format phone number for display
 * @param phoneNumber Normalized phone number
 * @returns Formatted phone number for display
 */
export function formatPhoneNumberForDisplay(phoneNumber: string): string {
  if (!phoneNumber) return '';
  
  const normalized = normalizePhoneNumber(phoneNumber);
  
  if (normalized.startsWith('+1') && normalized.length === 12) {
    // Format as (XXX) XXX-XXXX
    const digits = normalized.substring(2);
    return `(${digits.substring(0, 3)}) ${digits.substring(3, 6)}-${digits.substring(6)}`;
  }
  
  return normalized;
}

/**
 * Validate phone number format - Canadian numbers only (+1)
 * @param phoneNumber Raw phone number input
 * @returns Object with validation result and normalized number
 */
export function validatePhoneNumber(phoneNumber: string): {
  isValid: boolean;
  normalized: string;
  error?: string;
} {
  if (!phoneNumber || phoneNumber.trim() === '') {
    return {
      isValid: false,
      normalized: '',
      error: 'Phone number is required'
    };
  }
  
  // Check for explicit country code prefix
  const trimmedPhone = phoneNumber.trim();
  if (trimmedPhone.startsWith('+')) {
    // Extract country code (digits immediately after +)
    const countryCodeMatch = trimmedPhone.match(/^\+(\d{1,3})/);
    if (countryCodeMatch) {
      const countryCode = countryCodeMatch[1];
      // Only accept +1 (Canada/US)
      if (countryCode !== '1') {
        return {
          isValid: false,
          normalized: '',
          error: 'Please enter a valid Canadian phone number.'
        };
      }
    }
  }
  
  const digitsOnly = phoneNumber.replace(/\D/g, '');
  
  if (digitsOnly.length < 10) {
    return {
      isValid: false,
      normalized: '',
      error: 'Phone number must be at least 10 digits'
    };
  }
  
  if (digitsOnly.length > 11) {
    return {
      isValid: false,
      normalized: '',
      error: 'Please enter a valid Canadian phone number.'
    };
  }
  
  // Check if it's a valid Canadian number
  if (digitsOnly.length === 10) {
    // 10 digits - valid (assumed Canadian)
    return {
      isValid: true,
      normalized: normalizePhoneNumber(phoneNumber)
    };
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith('1')) {
    // 11 digits starting with 1 - valid (assumed +1XXXXXXXXXX)
    return {
      isValid: true,
      normalized: normalizePhoneNumber(phoneNumber)
    };
  } else if (digitsOnly.length === 11 && !digitsOnly.startsWith('1')) {
    // 11 digits not starting with 1 - reject (could be other country codes)
    return {
      isValid: false,
      normalized: '',
      error: 'Please enter a valid Canadian phone number.'
    };
  }
  
  return {
    isValid: false,
    normalized: '',
    error: 'Please enter a valid Canadian phone number.'
  };
}

/**
 * Check if two phone numbers are the same
 * @param phone1 First phone number
 * @param phone2 Second phone number
 * @returns True if both numbers are the same after normalization
 */
export function arePhoneNumbersSame(phone1: string, phone2: string): boolean {
  const normalized1 = normalizePhoneNumber(phone1);
  const normalized2 = normalizePhoneNumber(phone2);
  return normalized1 === normalized2 && normalized1 !== '';
}

