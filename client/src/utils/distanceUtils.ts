/**
 * Calculate the distance between two coordinates using the Haversine formula
 * @deprecated Use calculateDrivingDistance from googleMapsDistance.ts for accurate driving distances
 * @param lat1 Latitude of first point
 * @param lng1 Longitude of first point
 * @param lat2 Latitude of second point
 * @param lng2 Longitude of second point
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  
  // Validate inputs
  if (isNaN(lat1) || isNaN(lng1) || isNaN(lat2) || isNaN(lng2)) {
    return 0;
  }
  
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  
  return distance;
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Check if a client address is within the professional's service radius
 * @deprecated Use checkServiceRadiusWithGoogleMaps for accurate driving distance calculation
 * @param clientCoords Client's coordinates
 * @param professionalCoords Professional's coordinates
 * @param serviceRadius Service radius in kilometers
 * @returns Object with isWithinRadius boolean and distance in km
 */
export function checkServiceRadius(
  clientCoords: { lat: number; lng: number },
  professionalCoords: { lat: number; lng: number },
  serviceRadius: number
): { isWithinRadius: boolean; distance: number } {
  const distance = calculateDistance(
    clientCoords.lat,
    clientCoords.lng,
    professionalCoords.lat,
    professionalCoords.lng
  );
  
  return {
    isWithinRadius: distance <= serviceRadius,
    distance: Math.round(distance * 10) / 10 // Round to 1 decimal place
  };
}

/**
 * Check if a client address is within the professional's service radius using Google Maps
 * This is the new recommended function for accurate driving distance calculation
 * @param clientCoords Client's coordinates
 * @param professionalCoords Professional's coordinates
 * @param serviceRadius Service radius in kilometers
 * @returns Promise<Object> Service radius validation result with Google Maps data
 */
export async function checkServiceRadiusWithGoogleMaps(
  clientCoords: { lat: number; lng: number },
  professionalCoords: { lat: number; lng: number },
  serviceRadius: number
): Promise<{ 
  isWithinRadius: boolean; 
  distance: number; 
  distanceText: string;
  duration: string;
  fallback: boolean;
  success: boolean;
  error?: string;
}> {
  // Import the Google Maps function dynamically to avoid circular dependencies
  const { checkServiceRadiusWithGoogleMaps: googleMapsCheck } = await import('./googleMapsDistance');
  return googleMapsCheck(clientCoords, professionalCoords, serviceRadius);
}

