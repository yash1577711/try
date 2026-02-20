/**
 * Gets the optimized version of an image URL if it exists
 * Optimized images are stored in the 'optimized/' folder in R2
 * 
 * @param originalUrl - The original image URL
 * @returns The optimized URL if available, otherwise the original URL
 */
export const getOptimizedImageUrl = (originalUrl: string): string => {
  if (!originalUrl || typeof originalUrl !== 'string') {
    return originalUrl;
  }

  // Only process R2 URLs
  if (!originalUrl.includes('r2.dev') && !originalUrl.includes('pub-')) {
    return originalUrl;
  }

  try {
    // Extract the path after the domain
    // Example: https://pub-578746ac665d4b0fa9687c905abf2de1.r2.dev/stories/user/image.jpg
    const urlObj = new URL(originalUrl);
    const pathname = urlObj.pathname;
    
    // Remove leading slash if present
    const cleanPath = pathname.startsWith('/') ? pathname.slice(1) : pathname;
    
    // Skip if already optimized
    if (cleanPath.startsWith('optimized/')) {
      return originalUrl;
    }
    
    // Construct optimized path
    const optimizedPath = `optimized/${cleanPath}`;
    
    // Replace the extension with .jpg (optimized images are always JPEG)
    const optimizedPathJpg = optimizedPath.replace(/\.[^.]+$/, '.jpg');
    
    // Construct new URL with optimized path
    const optimizedUrl = `${urlObj.origin}/${optimizedPathJpg}`;
    
    return optimizedUrl;
  } catch (error) {
    // If URL parsing fails, return original
    console.warn('Failed to parse image URL:', originalUrl, error);
    return originalUrl;
  }
};

/**
 * Preloads an image and returns a promise that resolves when loaded
 * Used to check if optimized image exists before using it
 */
export const preloadImage = (url: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
};

/**
 * Gets the best available image URL (optimized if exists, otherwise original)
 * This function checks if the optimized version exists before returning it
 */
export const getBestImageUrl = async (originalUrl: string): Promise<string> => {
  const optimizedUrl = getOptimizedImageUrl(originalUrl);
  
  // If optimized URL is same as original, return it
  if (optimizedUrl === originalUrl) {
    return originalUrl;
  }
  
  // Check if optimized version exists by trying to preload it
  const optimizedExists = await preloadImage(optimizedUrl);
  
  return optimizedExists ? optimizedUrl : originalUrl;
};

/**
 * Synchronous version that always tries optimized first
 * The browser will fallback to original if optimized doesn't exist
 * This is faster but may show broken image briefly if optimized doesn't exist
 */
export const getOptimizedImageUrlSync = (originalUrl: string): string => {
  return getOptimizedImageUrl(originalUrl);
};

/**
 * Cloudflare Image Resizing Options
 */
interface CloudflareImageOptions {
  width?: number;
  quality?: number; // 1-100, default 85
  format?: 'auto' | 'webp' | 'avif' | 'jpeg' | 'png';
  fit?: 'scale-down' | 'contain' | 'cover' | 'crop' | 'pad';
}

/**
 * Generates a Cloudflare Image Resizing URL for R2 images
 * Uses Cloudflare's automatic format conversion (WebP/AVIF) based on browser support
 * 
 * Note: Cloudflare Image Resizing requires a custom domain or Worker.
 * If using R2 public URL directly, this will return the original URL.
 * To enable Image Resizing, set up a custom domain for your R2 bucket.
 * 
 * @param originalUrl - The original R2 image URL
 * @param options - Cloudflare Image Resizing options
 * @returns Cloudflare-optimized image URL (or original URL if Image Resizing not available)
 */
export const getCloudflareImageUrl = (
  originalUrl: string,
  options: CloudflareImageOptions = {}
): string => {
  if (!originalUrl || typeof originalUrl !== 'string') {
    return originalUrl;
  }

  // Only process R2 URLs
  if (!originalUrl.includes('r2.dev') && !originalUrl.includes('pub-')) {
    return originalUrl;
  }

  try {
    // URL-encode the path to handle spaces and special characters
    // Split URL into parts to properly encode the path
    const urlParts = originalUrl.split('/');
    const domain = urlParts.slice(0, 3).join('/'); // https://domain.com
    const pathParts = urlParts.slice(3); // ['categories', 'BeSexy', 'image 16.png']
    
    // Encode each path segment, especially filenames with spaces
    const encodedPath = pathParts.map(part => encodeURIComponent(part)).join('/');
    const encodedUrl = `${domain}/${encodedPath}`;
    
    const urlObj = new URL(encodedUrl);
    
    // Check if this is a custom domain (not r2.dev) - Image Resizing works with custom domains
    // For now, if it's the R2 public URL, return encoded URL (Image Resizing requires custom domain setup)
    // When you set up a custom domain (e.g., images.tressmee.com), update this logic
    
    // If using R2 public URL directly, return encoded URL (Image Resizing not available)
    if (urlObj.hostname.includes('r2.dev') || urlObj.hostname.includes('pub-')) {
      // Return properly encoded URL - spaces will be encoded as %20
      return encodedUrl;
    }
    
    // If custom domain is set up, use Cloudflare Image Resizing
    const pathname = urlObj.pathname;
    const cleanPath = pathname.startsWith('/') ? pathname.slice(1) : pathname;
    
    // Build Cloudflare Image Resizing parameters
    const params: string[] = [];
    
    if (options.width) {
      params.push(`width=${options.width}`);
    }
    
    params.push(`quality=${options.quality || 85}`);
    params.push(`format=${options.format || 'auto'}`);
    
    if (options.fit) {
      params.push(`fit=${options.fit}`);
    }
    
    // Construct Cloudflare Image Resizing URL
    // Format: https://{custom-domain}/cdn-cgi/image/{params}/{path}
    const cloudflareUrl = `${urlObj.origin}/cdn-cgi/image/${params.join(',')}/${cleanPath}`;
    
    return cloudflareUrl;
  } catch (error) {
    console.warn('Failed to generate Cloudflare image URL:', originalUrl, error);
    // Fallback: try to encode the URL manually
    try {
      const urlParts = originalUrl.split('/');
      const domain = urlParts.slice(0, 3).join('/');
      const pathParts = urlParts.slice(3);
      const encodedPath = pathParts.map(part => encodeURIComponent(part)).join('/');
      return `${domain}/${encodedPath}`;
    } catch {
      return originalUrl;
    }
  }
};

/**
 * Generates a responsive srcset with multiple Cloudflare-optimized URLs
 * 
 * @param originalUrl - The original R2 image URL
 * @param widths - Array of widths for responsive images (e.g., [400, 800, 1200])
 * @param options - Additional Cloudflare Image Resizing options
 * @returns srcset string for use in img srcset attribute
 */
export const getResponsiveImageSrcSet = (
  originalUrl: string,
  widths: number[] = [400, 800, 1200],
  options: Omit<CloudflareImageOptions, 'width'> = {}
): string => {
  if (!originalUrl || typeof originalUrl !== 'string') {
    return '';
  }

  const srcsetParts = widths.map((width) => {
    const url = getCloudflareImageUrl(originalUrl, { ...options, width });
    return `${url} ${width}w`;
  });

  return srcsetParts.join(', ');
};

/**
 * Generates picture element sources for AVIF, WebP, and fallback formats
 * 
 * @param originalUrl - The original R2 image URL
 * @param widths - Array of widths for responsive images
 * @param options - Additional Cloudflare Image Resizing options
 * @returns Object with srcset strings for different formats
 */
export const getPictureElementSources = (
  originalUrl: string,
  widths: number[] = [400, 800, 1200],
  options: Omit<CloudflareImageOptions, 'format'> = {}
): {
  avif: string;
  webp: string;
  fallback: string;
} => {
  const avifSrcSet = getResponsiveImageSrcSet(originalUrl, widths, { ...options, format: 'avif' });
  const webpSrcSet = getResponsiveImageSrcSet(originalUrl, widths, { ...options, format: 'webp' });
  const fallbackSrcSet = getResponsiveImageSrcSet(originalUrl, widths, { ...options, format: 'jpeg' });

  return {
    avif: avifSrcSet,
    webp: webpSrcSet,
    fallback: fallbackSrcSet,
  };
};

/**
 * Gets the best image URL using Cloudflare Image Resizing
 * Falls back to optimized R2 URL if Cloudflare is not available
 * 
 * @param originalUrl - The original image URL
 * @param width - Desired width for responsive sizing
 * @returns Optimized image URL
 */
export const getBestCloudflareImageUrl = (
  originalUrl: string,
  width?: number
): string => {
  // Try Cloudflare Image Resizing first
  if (originalUrl.includes('r2.dev') || originalUrl.includes('pub-')) {
    return getCloudflareImageUrl(originalUrl, { width, quality: 85, format: 'auto' });
  }
  
  // Fallback to existing optimization
  return getOptimizedImageUrlSync(originalUrl);
};

/**
 * Generates a responsive srcset for R2 images with density descriptors
 * Since R2 public URLs don't support on-the-fly resizing without custom domain,
 * we generate srcset with the same URL but proper density hints (1x, 2x, 3x)
 * This helps browsers make better loading decisions
 * 
 * @param originalUrl - The original R2 image URL
 * @param baseWidth - Base display width (used for density calculation)
 * @param options - Additional Cloudflare Image Resizing options
 * @returns srcset string with density descriptors
 */
export const getResponsiveSrcSetWithDensity = (
  originalUrl: string,
  baseWidth: number,
  options: Omit<CloudflareImageOptions, 'width'> = {}
): string => {
  if (!originalUrl || typeof originalUrl !== 'string') {
    return '';
  }

  // For R2 URLs without custom domain, we can't resize, but we can still
  // provide density hints. The browser will use the same image but understand
  // the intended display size
  const densities = [1, 2, 3];
  const srcsetParts = densities.map((density) => {
    const displayWidth = baseWidth * density;
    const url = getCloudflareImageUrl(originalUrl, { width: displayWidth, ...options });
    return `${url} ${density}x`;
  });

  return srcsetParts.join(', ');
};

/**
 * Generates a responsive srcset with width descriptors
 * Works best with Cloudflare Image Resizing (custom domain) but provides
 * proper structure even without it
 * 
 * @param originalUrl - The original R2 image URL
 * @param widths - Array of widths for responsive images (e.g., [400, 800, 1200])
 * @param options - Additional Cloudflare Image Resizing options
 * @returns srcset string for use in img srcset attribute
 */
export const getResponsiveSrcSetWithWidths = (
  originalUrl: string,
  widths: number[],
  options: Omit<CloudflareImageOptions, 'width'> = {}
): string => {
  if (!originalUrl || typeof originalUrl !== 'string') {
    return '';
  }

  const srcsetParts = widths.map((width) => {
    const url = getCloudflareImageUrl(originalUrl, { width, ...options });
    return `${url} ${width}w`;
  });

  return srcsetParts.join(', ');
};

/**
 * Determines appropriate image sizes based on display context
 * 
 * @param displayWidth - The display width in pixels
 * @param isMobile - Whether this is for mobile viewport
 * @param isModal - Whether this is in a modal context
 * @returns sizes attribute string
 */
export const getImageSizes = (
  displayWidth: number,
  isMobile: boolean = false,
  isModal: boolean = false
): string => {
  if (isModal) {
    // Modal images have fixed sizes
    return `${displayWidth}px`;
  }

  if (isMobile) {
    // Mobile: full viewport width
    return `(max-width: 640px) 100vw, ${displayWidth}px`;
  }

  // Desktop: responsive based on breakpoints
  if (displayWidth <= 400) {
    return `(max-width: 640px) 100vw, (max-width: 1024px) 50vw, ${displayWidth}px`;
  } else if (displayWidth <= 800) {
    return `(max-width: 1024px) 50vw, ${displayWidth}px`;
  } else {
    return `100vw`;
  }
};

/**
 * Generates picture element sources with format optimization
 * Creates AVIF, WebP, and fallback sources for modern browser support
 * 
 * @param originalUrl - The original R2 image URL
 * @param widths - Array of widths for responsive images
 * @param options - Additional Cloudflare Image Resizing options
 * @returns Object with srcset strings for different formats
 */
export const getPictureSources = (
  originalUrl: string,
  widths: number[] = [400, 800, 1200],
  options: Omit<CloudflareImageOptions, 'format'> = {}
): {
  avif: string;
  webp: string;
  fallback: string;
} => {
  const avifSrcSet = getResponsiveSrcSetWithWidths(originalUrl, widths, { ...options, format: 'avif' });
  const webpSrcSet = getResponsiveSrcSetWithWidths(originalUrl, widths, { ...options, format: 'webp' });
  
  // Determine fallback format based on original URL
  const fallbackFormat = originalUrl.toLowerCase().includes('.png') ? 'png' : 'jpeg';
  const fallbackSrcSet = getResponsiveSrcSetWithWidths(originalUrl, widths, { ...options, format: fallbackFormat });

  return {
    avif: avifSrcSet,
    webp: webpSrcSet,
    fallback: fallbackSrcSet,
  };
};

