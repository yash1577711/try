/**
 * Sitemap Generator for TressMee
 * Generates a dynamic sitemap.xml including all public pages and professional profiles
 */

const BASE_URL = process.env.FRONTEND_URL || 'https://tressmee.com';

// Static public routes that should be in the sitemap
const STATIC_ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/login', priority: '0.8', changefreq: 'monthly' },
  { path: '/signup', priority: '0.8', changefreq: 'monthly' },
  { path: '/professional-login', priority: '0.8', changefreq: 'monthly' },
  { path: '/professional-signup', priority: '0.8', changefreq: 'monthly' },
  { path: '/get-started', priority: '0.9', changefreq: 'weekly' },
  { path: '/become-stylist', priority: '0.9', changefreq: 'weekly' },
  { path: '/hairStyle-inspiration', priority: '0.9', changefreq: 'weekly' },
  { path: '/nailStyle-inspiration', priority: '0.9', changefreq: 'weekly' },
  { path: '/search', priority: '0.9', changefreq: 'daily' },
  { path: '/blog', priority: '0.9', changefreq: 'weekly' },
  { path: '/terms', priority: '0.5', changefreq: 'monthly' },
  { path: '/terms-and-conditions', priority: '0.5', changefreq: 'monthly' },
  { path: '/resources', priority: '0.8', changefreq: 'weekly' },
  { path: '/faq', priority: '0.8', changefreq: 'monthly' },
  { path: '/contact', priority: '0.7', changefreq: 'monthly' },
  { path: '/contact-us', priority: '0.7', changefreq: 'monthly' },
  { path: '/about', priority: '0.8', changefreq: 'monthly' },
  { path: '/about-us', priority: '0.8', changefreq: 'monthly' },
  { path: '/privacy', priority: '0.5', changefreq: 'monthly' },
  { path: '/privacy-policy', priority: '0.5', changefreq: 'monthly' },
  { path: '/careers', priority: '0.7', changefreq: 'monthly' },
  { path: '/cancellation-policy', priority: '0.6', changefreq: 'monthly' },
  { path: '/help-center', priority: '0.8', changefreq: 'weekly' },
  { path: '/help-center-clients', priority: '0.7', changefreq: 'weekly' },
  { path: '/help-center-professionals', priority: '0.7', changefreq: 'weekly' },
  // Help guides
  { path: '/help/getting-started-guide', priority: '0.7', changefreq: 'monthly' },
  { path: '/help/stripe-payout-setup', priority: '0.6', changefreq: 'monthly' },
  { path: '/help/managing-appointments', priority: '0.6', changefreq: 'monthly' },
  { path: '/help/managing-bookings', priority: '0.6', changefreq: 'monthly' },
  { path: '/help/payout-setup', priority: '0.6', changefreq: 'monthly' },
  { path: '/help/free-plan', priority: '0.6', changefreq: 'monthly' },
  { path: '/help/pro-plan', priority: '0.6', changefreq: 'monthly' },
  { path: '/help/getting-reviews', priority: '0.6', changefreq: 'monthly' },
  { path: '/help/platform-fees', priority: '0.6', changefreq: 'monthly' },
  { path: '/help/deposits', priority: '0.6', changefreq: 'monthly' },
];

/**
 * Fetch all professionals from the backend API
 * Uses pagination to fetch all professionals
 */
async function fetchProfessionals(): Promise<string[]> {
  try {
    const backendUrl = process.env.BACKEND_URL || process.env.BACKEND_API_URL || 'http://localhost:5002';
    const professionalIds = new Set<string>();
    let page = 1;
    const limit = 100; // Fetch 100 at a time
    let hasMore = true;
    const maxPages = 50; // Safety limit to prevent infinite loops
    
    while (hasMore && page <= maxPages) {
      try {
        // Try the search endpoint first (returns services with professional info)
        const apiUrl = `${backendUrl}/api/v1/search?limit=${limit}&page=${page}`;
        
        // Create abort controller for timeout (fallback for older Node versions)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch(apiUrl, {
          headers: {
            'Accept': 'application/json',
          },
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          console.error(`Failed to fetch professionals page ${page} for sitemap:`, response.statusText);
          hasMore = false;
          break;
        }

        const data = await response.json();
        const results = data?.data?.results || data?.data?.data?.results || [];
        
        if (results.length === 0) {
          hasMore = false;
          break;
        }
        
        // Extract professional IDs from results
        for (const result of results) {
          const profId = result?.professional?._id || 
                        result?.professionalId?._id || 
                        result?.professionalId ||
                        result?._id?.professional ||
                        result?.professional;
          
          if (profId) {
            professionalIds.add(String(profId));
          }
        }
        
        // Check if there are more pages
        const pagination = data?.data?.pagination || data?.pagination;
        if (pagination) {
          hasMore = pagination.hasNext || pagination.hasMore || (results.length === limit);
        } else {
          // If no pagination info, assume more if we got a full page
          hasMore = results.length === limit;
        }
        
        page++;
      } catch (fetchError: any) {
        if (fetchError.name === 'AbortError' || fetchError.message?.includes('aborted')) {
          console.error('Timeout fetching professionals for sitemap');
        } else {
          console.error(`Error fetching professionals page ${page} for sitemap:`, fetchError);
        }
        hasMore = false;
        break;
      }
    }
    
    // Convert Set to array of paths
    return Array.from(professionalIds).map(id => `/beauty-pro/${id}`);
  } catch (error) {
    console.error('Error fetching professionals for sitemap:', error);
    return [];
  }
}

/**
 * Escape XML special characters
 */
function escapeXML(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generate XML sitemap
 */
function generateSitemapXML(urls: Array<{ loc: string; priority: string; changefreq: string; lastmod?: string }>): string {
  const now = new Date().toISOString().split('T')[0];
  
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  for (const url of urls) {
    xml += '  <url>\n';
    xml += `    <loc>${escapeXML(url.loc)}</loc>\n`;
    xml += `    <lastmod>${url.lastmod || now}</lastmod>\n`;
    xml += `    <changefreq>${escapeXML(url.changefreq)}</changefreq>\n`;
    xml += `    <priority>${escapeXML(url.priority)}</priority>\n`;
    xml += '  </url>\n';
  }
  
  xml += '</urlset>';
  return xml;
}

/**
 * Generate the complete sitemap
 */
export async function generateSitemap(): Promise<string> {
  const urls: Array<{ loc: string; priority: string; changefreq: string; lastmod?: string }> = [];
  
  // Add static routes
  for (const route of STATIC_ROUTES) {
    urls.push({
      loc: `${BASE_URL}${route.path}`,
      priority: route.priority,
      changefreq: route.changefreq,
    });
  }
  
  // Fetch and add professional profiles
  const professionalPaths = await fetchProfessionals();
  for (const path of professionalPaths) {
    urls.push({
      loc: `${BASE_URL}${path}`,
      priority: '0.7',
      changefreq: 'weekly',
    });
  }
  
  return generateSitemapXML(urls);
}

