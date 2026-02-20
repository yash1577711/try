import React from 'react';
import {
  getResponsiveSrcSetWithWidths,
  getResponsiveSrcSetWithDensity,
  getImageSizes,
  getPictureSources,
  getBestCloudflareImageUrl,
} from '@/utils/imageOptimizer';

interface ResponsiveImageProps {
  src: string;
  alt: string;
  width: number;
  height?: number; // Optional - will maintain aspect ratio if not provided
  className?: string;
  style?: React.CSSProperties;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  decoding?: 'async' | 'sync' | 'auto';
  usePicture?: boolean;
  isMobile?: boolean;
  isModal?: boolean;
  quality?: number;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  objectPosition?: string;
  maintainAspectRatio?: boolean; // If true, height will be auto-calculated
}

/**
 * ResponsiveImage Component
 * 
 * A performant image component that implements:
 * - Responsive images with srcset and sizes
 * - Modern format support (AVIF, WebP) via picture element
 * - Proper lazy loading
 * - Layout shift prevention with explicit dimensions
 * - Fetch priority for critical images
 */
export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  width,
  height,
  className = '',
  style = {},
  loading = 'lazy',
  fetchPriority = 'auto',
  decoding = 'async',
  usePicture = false,
  isMobile = false,
  isModal = false,
  quality = 85,
  objectFit,
  objectPosition = 'center',
  maintainAspectRatio = true,
}) => {
  // Default objectFit based on context
  const defaultObjectFit = objectFit || (isModal ? 'contain' : 'cover');
  // Generate responsive widths based on display width
  const getResponsiveWidths = (displayWidth: number): number[] => {
    if (displayWidth <= 200) {
      return [displayWidth, displayWidth * 2, displayWidth * 3]; // 1x, 2x, 3x for small images
    } else if (displayWidth <= 400) {
      return [displayWidth, displayWidth * 2]; // 1x, 2x for medium images
    } else {
      return [displayWidth, Math.min(displayWidth * 2, 2400)]; // 1x, 2x capped at 2400px
    }
  };

  const responsiveWidths = getResponsiveWidths(width);
  const sizes = getImageSizes(width, isMobile, isModal);
  const srcset = getResponsiveSrcSetWithWidths(src, responsiveWidths, { quality });

  // Generate picture sources if format optimization is enabled
  const pictureSources = usePicture ? getPictureSources(src, responsiveWidths, { quality }) : null;

  // Fallback src (optimized for display width)
  const fallbackSrc = getBestCloudflareImageUrl(src, width);

  // For layout shift prevention, set width/height attributes
  // Use provided height or calculate approximate based on common aspect ratios
  const layoutHeight = height || Math.round(width * 0.75); // Default to 4:3 aspect ratio
  
  // Base image props
  const imageProps: any = {
    alt,
    width,
    height: layoutHeight, // HTML attribute for layout shift prevention
    className,
    style: {
      ...style,
      objectFit: defaultObjectFit,
      objectPosition,
      // If maintainAspectRatio is false, ensure image fills container
      ...(!maintainAspectRatio && {
        width: style.width || '100%',
        height: style.height || '100%',
      }),
      // If maintainAspectRatio is true, let image scale naturally
      ...(maintainAspectRatio && {
        height: 'auto',
        width: style.width || (style.maxWidth ? undefined : '100%'),
      }),
    },
    loading,
    decoding,
  };
  
  // Add fetchpriority as lowercase HTML attribute (not React prop)
  if (fetchPriority !== 'auto') {
    imageProps.fetchpriority = fetchPriority;
  }

  // If using picture element for format optimization
  if (usePicture && pictureSources) {
    return (
      <picture>
        {/* AVIF source - best compression */}
        {pictureSources.avif && (
          <source
            type="image/avif"
            srcSet={pictureSources.avif}
            sizes={sizes}
          />
        )}
        {/* WebP source - good compression, wider support */}
        {pictureSources.webp && (
          <source
            type="image/webp"
            srcSet={pictureSources.webp}
            sizes={sizes}
          />
        )}
        {/* Fallback image */}
        <img
          {...imageProps}
          src={fallbackSrc}
          srcSet={pictureSources.fallback || srcset}
          sizes={sizes}
        />
      </picture>
    );
  }

  // Standard responsive image
  return (
    <img
      {...imageProps}
      src={fallbackSrc}
      srcSet={srcset}
      sizes={sizes}
    />
  );
};

export default ResponsiveImage;

