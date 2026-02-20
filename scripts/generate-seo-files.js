/**
 * Generate all SEO files during build
 * This ensures SEO files are available even if the site is served as static files
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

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
 * Escape XML special characters
 */
function escapeXML(str) {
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
function generateSitemapXML(urls) {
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
 * Generate robots.txt content
 */
function generateRobotsTxt() {
  return `# robots.txt for TressMee
User-agent: *
Allow: /

# Sitemap location
Sitemap: ${BASE_URL}/sitemap.xml

# Disallow admin and private routes
Disallow: /api/
Disallow: /dashboard/
Disallow: /pro-dashboard/
Disallow: /my-appointments/
Disallow: /wallet/
Disallow: /favorites/
Disallow: /settings/
Disallow: /chat/
Disallow: /booking/
Disallow: /payment/
Disallow: /onboarding/
Disallow: /professional-details/
Disallow: /professional-services/
Disallow: /professional-profile-form/
Disallow: /professional-availability/
Disallow: /professional-plan/
Disallow: /profile/
Disallow: /notifications/
Disallow: /billing/

# Allow public pages
Allow: /
Allow: /search
Allow: /beauty-pro/
Allow: /hairStyle-inspiration
Allow: /nailStyle-inspiration
Allow: /blog
Allow: /resources
Allow: /faq
Allow: /contact
Allow: /about
Allow: /help-center
Allow: /*-styles
Allow: /help/
`;
}

/**
 * Generate all SEO files
 */
async function generateSEOFiles() {
  const publicDir = path.resolve(__dirname, '..', 'client', 'public');
  
  // Ensure public directory exists
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  
  // Generate sitemap.xml
  const urls = [];
  for (const route of STATIC_ROUTES) {
    urls.push({
      loc: `${BASE_URL}${route.path}`,
      priority: route.priority,
      changefreq: route.changefreq,
    });
  }
  
  const sitemapXML = generateSitemapXML(urls);
  const sitemapPath = path.resolve(publicDir, 'sitemap.xml');
  fs.writeFileSync(sitemapPath, sitemapXML, 'utf-8');
  console.log(`✅ Generated sitemap.xml at ${sitemapPath}`);
  console.log(`   Includes ${urls.length} static routes`);
  
  // Generate robots.txt
  const robotsTxt = generateRobotsTxt();
  const robotsPath = path.resolve(publicDir, 'robots.txt');
  fs.writeFileSync(robotsPath, robotsTxt, 'utf-8');
  console.log(`✅ Generated robots.txt at ${robotsPath}`);
  
  console.log(`\n📦 All SEO files generated successfully!`);
  console.log(`   They will be included in the build output.`);
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  generateSEOFiles().catch(console.error);
}

export { generateSEOFiles };

