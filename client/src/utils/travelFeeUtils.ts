/**
 * Travel Fee Calculation Utility
 * Implements TressMee Travel Fees Policy
 * Updated: Fixed Math.ceil for partial kilometers - v2.1
 * Cache bust: 2024-01-15
 */

export interface TravelFeeCalculation {
  distance: number; // in kilometers
  baseFee: number; // $5 CAD for 1-5km
  additionalFee: number; // $1 CAD per km beyond 5km
  totalTravelFee: number; // total fee before commission
  tressmeeCommission: number; // 10% of travel fee
  professionalReceives: number; // 90% of travel fee
  isValid: boolean; // whether the distance is within limits
  errorMessage?: string;
}

/**
 * Calculate travel fees based on distance and location type
 * @param distance - Distance in kilometers
 * @param locationType - Type of location (home, salon, professional_home)
 * @returns TravelFeeCalculation object
 */
export function calculateTravelFee(distance: number, locationType?: string): TravelFeeCalculation {
  const MAX_DISTANCE = 30; // km
  const BASE_FEE = 5; // CAD for 1-5km
  const ADDITIONAL_FEE_PER_KM = 1; // CAD per km beyond 5km
  const COMMISSION_RATE = 0.10; // 10% commission

  // For home visits, calculate fee based on actual distance
  if (locationType === 'home') {
    let totalTravelFee: number;
    
    if (distance <= 5) {
      // 1-5 km: Fixed $5 fee
      totalTravelFee = BASE_FEE;
    } else {
      // Beyond 5 km: $5 + $1 per additional km (round up to next whole km)
      const additionalKm = Math.ceil(distance - 5);
      totalTravelFee = BASE_FEE + (additionalKm * ADDITIONAL_FEE_PER_KM);
    }

    const tressmeeCommission = totalTravelFee * COMMISSION_RATE;
    const professionalReceives = totalTravelFee - tressmeeCommission;

    return {
      distance: Math.round(distance * 10) / 10, // Round to 1 decimal place
      baseFee: distance <= 5 ? BASE_FEE : BASE_FEE,
      additionalFee: distance <= 5 ? 0 : Math.ceil(distance - 5) * ADDITIONAL_FEE_PER_KM,
      totalTravelFee: Math.round(totalTravelFee * 100) / 100,
      tressmeeCommission: Math.round(tressmeeCommission * 100) / 100,
      professionalReceives: Math.round(professionalReceives * 100) / 100,
      isValid: true
    };
  }

  // For salon/professional_home visits, only charge if there's actual distance
  if (distance <= 0) {
    return {
      distance,
      baseFee: 0,
      additionalFee: 0,
      totalTravelFee: 0,
      tressmeeCommission: 0,
      professionalReceives: 0,
      isValid: false,
      errorMessage: 'Distance must be greater than 0'
    };
  }

  if (distance > MAX_DISTANCE) {
    return {
      distance,
      baseFee: 0,
      additionalFee: 0,
      totalTravelFee: 0,
      tressmeeCommission: 0,
      professionalReceives: 0,
      isValid: false,
      errorMessage: `Distance exceeds maximum limit of ${MAX_DISTANCE} km`
    };
  }

  // Calculate fees for salon/professional_home visits
  let totalTravelFee: number;
  
  if (distance <= 5) {
    // 1-5 km: Fixed $5 fee
    totalTravelFee = BASE_FEE;
  } else {
    // Beyond 5 km: $5 + $1 per additional km (round up to next whole km)
    const additionalKm = Math.ceil(distance - 5);
    totalTravelFee = BASE_FEE + (additionalKm * ADDITIONAL_FEE_PER_KM);
  }

  const tressmeeCommission = totalTravelFee * COMMISSION_RATE;
  const professionalReceives = totalTravelFee - tressmeeCommission;

  return {
    distance: Math.round(distance * 10) / 10, // Round to 1 decimal place
    baseFee: distance <= 5 ? BASE_FEE : BASE_FEE,
    additionalFee: distance <= 5 ? 0 : Math.ceil(distance - 5) * ADDITIONAL_FEE_PER_KM,
    totalTravelFee: Math.round(totalTravelFee * 100) / 100, // Round to 2 decimal places
    tressmeeCommission: Math.round(tressmeeCommission * 100) / 100,
    professionalReceives: Math.round(professionalReceives * 100) / 100,
    isValid: true
  };
}

/**
 * Format travel fee for display
 * @param calculation - TravelFeeCalculation object
 * @returns Formatted string
 */
export function formatTravelFee(calculation: TravelFeeCalculation): string {
  if (!calculation.isValid) {
    return calculation.errorMessage || 'Invalid distance';
  }

  // For home visits with same address
  if (calculation.distance === 0 && calculation.totalTravelFee > 0) {
    return `$${calculation.totalTravelFee} CAD (base fee for home visit)`;
  }

  if (calculation.distance <= 5) {
    return `$${calculation.totalTravelFee} CAD (fixed fee for ${calculation.distance} km)`;
  } else {
    return `$${calculation.totalTravelFee} CAD ($${calculation.baseFee} base + $${calculation.additionalFee} for ${calculation.distance - 5} additional km)`;
  }
}

/**
 * Get travel fee examples for display
 */
export function getTravelFeeExamples(): Array<{ distance: number; fee: number; description: string }> {
  return [
    { distance: 3, fee: 5, description: '3 km → $5 CAD' },
    { distance: 10, fee: 10, description: '10 km → $10 CAD' },
    { distance: 20, fee: 20, description: '20 km → $20 CAD' },
    { distance: 30, fee: 30, description: '30 km → $30 CAD (maximum)' }
  ];
}
