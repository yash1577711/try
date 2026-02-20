/**
 * Color Theme Constants
 * 
 * Centralized color definitions for the TressMee application.
 * Use these constants throughout the application for consistent branding.
 */

export const colors = {
  // Primary Brand Colors
  pink: '#FF63E9',
  purple: '#A347DD',
  
  // Neutral Colors
  white: '#FFFFFF',
  grey: '#F5F5F5',
  black: '#000000',
} as const;

// Type-safe color keys
export type ColorKey = keyof typeof colors;

// Helper function to get color value
export const getColor = (key: ColorKey): string => colors[key];

// Export individual colors for convenience
export const {
  pink,
  purple,
  white,
  grey,
  black,
} = colors;

// Default export
export default colors;

