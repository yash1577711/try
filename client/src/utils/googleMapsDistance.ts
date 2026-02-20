/**
 * Google Maps Distance Matrix API Utility (Frontend)
 * Calculates accurate driving distance between two coordinates using Google Maps
 */

// @ts-ignore - environment.js is a JS file
import config from '../config/environment';

interface DistanceResult {
  success: boolean;
  distance: number;
  distanceText: string;
  duration: string;
  durationSeconds: number;
  status: string;
  fallback?: boolean;
  error?: string;
}

interface ServiceRadiusResult {
  isWithinRadius: boolean;
  distance: number;
  distanceText: string;
  duration: string;
  fallback: boolean;
  success: boolean;
  error?: string;
}

/**
 * Calculate driving distance between two coordinates using Google Maps Distance Matrix API
 * @param origin - Origin coordinates {lat: number, lng: number}
 * @param destination - Destination coordinates {lat: number, lng: number}
 * @returns Promise<DistanceResult> Distance calculation result
 */
export async function calculateDrivingDistance(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number }
): Promise<DistanceResult> {
  try {

    // Validate inputs
    if (!origin || !destination || 
        typeof origin.lat !== 'number' || typeof origin.lng !== 'number' ||
        typeof destination.lat !== 'number' || typeof destination.lng !== 'number') {
      throw new Error('Invalid coordinates provided');
    }

    // No need for API key or coordinate formatting since we're using backend API

    // Use backend API endpoint to avoid CORS issues
    const backendUrl = config.backendUrl || 'http://localhost:5002';
    const response = await fetch(`${backendUrl}/api/v1/distance/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        origin: origin,
        destination: destination
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(`Backend API error: ${data.message || 'Unknown error'}`);
    }

    return {
      success: true,
      distance: data.distance,
      distanceText: data.distanceText,
      duration: data.duration,
      durationSeconds: data.durationSeconds,
      status: data.status
    };

  } catch (error) {
    
    // Fallback to Haversine formula if Google Maps API fails
    const fallbackDistance = calculateHaversineDistance(origin.lat, origin.lng, destination.lat, destination.lng);
    
    return {
      success: false,
      distance: fallbackDistance,
      distanceText: `${fallbackDistance} km (estimated)`,
      duration: 'Unknown',
      durationSeconds: 0,
      status: 'FALLBACK',
      error: error instanceof Error ? error.message : 'Unknown error',
      fallback: true
    };
  }
}

/**
 * Fallback Haversine distance calculation
 * @param origin - Origin coordinates {lat: number, lng: number}
 * @param destination - Destination coordinates {lat: number, lng: number}
 * @returns number Distance in kilometers
 */
function calculateHaversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

/**
 * Convert degrees to radians
 * @param degrees - Degrees to convert
 * @returns Radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Check if a client address is within the professional's service radius using Google Maps
 * @param clientCoords - Client's coordinates {lat: number, lng: number}
 * @param professionalCoords - Professional's coordinates {lat: number, lng: number}
 * @param serviceRadius - Service radius in kilometers
 * @returns Promise<ServiceRadiusResult> Service radius validation result
 */
export async function checkServiceRadiusWithGoogleMaps(
  clientCoords: { lat: number; lng: number },
  professionalCoords: { lat: number; lng: number },
  serviceRadius: number
): Promise<ServiceRadiusResult> {
  try {

    const distanceResult = await calculateDrivingDistance(professionalCoords, clientCoords);
    
    const isWithinRadius = distanceResult.distance <= serviceRadius;
    

    return {
      isWithinRadius,
      distance: distanceResult.distance,
      distanceText: distanceResult.distanceText,
      duration: distanceResult.duration,
      fallback: distanceResult.fallback || false,
      success: distanceResult.success
    };

  } catch (error) {
    
    // Fallback to Haversine calculation
    const fallbackDistance = calculateHaversineDistance(professionalCoords.lat, professionalCoords.lng, clientCoords.lat, clientCoords.lng);
    const isWithinRadius = fallbackDistance <= serviceRadius;
    
    return {
      isWithinRadius,
      distance: fallbackDistance,
      distanceText: `${fallbackDistance} km (estimated)`,
      duration: 'Unknown',
      fallback: true,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
