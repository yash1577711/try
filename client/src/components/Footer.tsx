import React, { useState } from 'react';
import { Link } from 'wouter';
import logoImage from "@assets/image_1752300703792.png";
import { useLanguage } from "@/contexts/LanguageContext";

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, className, style }) => <div className={className} style={style}>{children}</div>;
const YoutubeIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => <Icon className={className} style={style}><svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></Icon>;
const TiktokIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => <Icon className={className} style={style}><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg></Icon>;
const LinkedinIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => <Icon className={className} style={style}><svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></Icon>;
const FacebookIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => <Icon className={className} style={style}><svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></Icon>;
const InstagramIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => <Icon className={className} style={style}><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');

 

  const socialLinks = [
    { href: "https://youtube.com/@tressmee", label: "YouTube", icon: YoutubeIcon },
    { href: "https://www.tiktok.com/@tressmee.com?_r=1&_t=ZS-92bFWlh6DJa", label: "TikTok", icon: TiktokIcon },
    { href: "https://www.linkedin.com/company/tressmee/", label: "LinkedIn", icon: LinkedinIcon },
    { href: "https://www.facebook.com/share/1ByN4sHcZo/?mibextid=wwXIfr", label: "Facebook", icon: FacebookIcon },
    { href: "https://www.instagram.com/tressmee_inc?igsh=MWdtdTFwcmlxNXZ2&utm_source=qr", label: "Instagram", icon: InstagramIcon },
  ];

  return (
    <footer className="w-full text-gray-800" style={{ background: 'rgba(255, 99, 233, 0.2)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Upper Section - Navigation Links */}
        <div className="grid grid-cols-3 gap-4 sm:gap-8 md:gap-12 mb-6 sm:mb-8">
          {/* Company Column */}
          <div className="space-y-1.5 sm:space-y-2 md:space-y-3">
            <h3 className="text-xs sm:text-sm md:text-base lg:text-lg font-bold text-gray-900" style={{ fontFamily: 'sans-serif' }}>{t('footer.company')}</h3>
            <div className="space-y-1 sm:space-y-1.5 md:space-y-2">
              <Link to="/about" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.aboutUs')}</Link>
              <Link to="/careers" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.careers')}</Link>
              <Link to="/blog" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.blog')}</Link>
            </div>
          </div>
          
          {/* Support Column */}
          <div className="space-y-1.5 sm:space-y-2 md:space-y-3">
            <h3 className="text-xs sm:text-sm md:text-base lg:text-lg font-bold text-gray-900" style={{ fontFamily: 'sans-serif' }}>{t('footer.support')}</h3>
            <div className="space-y-1 sm:space-y-1.5 md:space-y-2">
              <Link to="/help" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.helpCenter')}</Link>
              <Link to="/faq" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.faq')}</Link>
              <Link to="/contact" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.contactUs')}</Link>
            </div>
          </div>
          
          {/* Legal Column */}
          <div className="space-y-1.5 sm:space-y-2 md:space-y-3">
            <h3 className="text-xs sm:text-sm md:text-base lg:text-lg font-bold text-gray-900" style={{ fontFamily: 'sans-serif' }}>{t('footer.legal')}</h3>
            <div className="space-y-1 sm:space-y-1.5 md:space-y-2">
              <Link to="/terms" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.termsOfService')}</Link>
              <Link to="/privacy" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.privacyPolicy')}</Link>
              <Link to="/help/cancellation-policy" className="block text-xs sm:text-sm md:text-base text-gray-600 hover:text-brand-pink transition-colors" style={{ fontFamily: 'sans-serif' }}>{t('footer.cancellationPolicy')}</Link>
            </div>
          </div>
        </div>

        {/* Separator Line */}
        <div className="border-t border-gray-300 my-6 sm:my-8"></div>

        {/* Small Screen: Social Media Icons - Centered */}
        <div className="flex justify-center gap-3 sm:gap-4 mb-6 sm:mb-8 lg:hidden">
          {socialLinks.map(social => {
            const IconComponent = social.icon;
            return (
              <a 
                key={social.href} 
                href={social.href} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-gray-800 hover:opacity-80 transition-opacity" 
                aria-label={social.label}
              >
                <IconComponent className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: 'currentColor' }} />
              </a>
            );
          })}
        </div>

        {/* Small Screen: Brand Logo and Tagline - Centered */}
        <div className="flex flex-col items-center mb-6 sm:mb-8 lg:hidden">
          <Link href="/">
            <div className="flex items-center mb-2 sm:mb-3">
              <img
                src={logoImage}
                alt="TressMee"
                className="h-10 sm:h-12 md:h-14 w-auto transition-transform hover:scale-105 duration-200"
                style={{ filter: 'contrast(1.1) brightness(0.95)' }}
              />
            </div>
          </Link>
          <p className="text-sm sm:text-base text-gray-600 text-center" style={{ fontFamily: 'sans-serif' }}>
            {t('footer.tagline')}
          </p>
        </div>

        {/* Large Screen: Logo/Tagline on Left, Social Icons on Right */}
        <div className="hidden lg:flex lg:items-start lg:justify-between mb-6 sm:mb-8">
          {/* Logo and Tagline - Left Side */}
          <div className="flex flex-col">
            <Link href="/">
              <div className="flex items-center mb-2 sm:mb-3">
                <img
                  src={logoImage}
                  alt="TressMee"
                  className="h-12 md:h-14 w-auto transition-transform hover:scale-105 duration-200"
                  style={{ filter: 'contrast(1.1) brightness(0.95)' }}
                />
              </div>
            </Link>
            <p className="text-sm sm:text-base text-gray-600" style={{ fontFamily: 'sans-serif' }}>
              {t('footer.tagline')}
            </p>
          </div>

          {/* Social Media Icons - Right Side */}
          <div className="flex gap-3 sm:gap-4 items-start">
            {socialLinks.map(social => {
              const IconComponent = social.icon;
              return (
                <a 
                  key={social.href} 
                  href={social.href} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-10 h-10 flex items-center justify-center text-gray-800 hover:opacity-80 transition-opacity" 
                  aria-label={social.label}
                >
                  <IconComponent className="w-6 h-6" style={{ color: 'currentColor' }} />
                </a>
              );
            })}
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center">
          <p className="text-xs sm:text-sm text-gray-600" style={{ fontFamily: 'sans-serif' }}>
            {t('footer.copyright')}
          </p>
        </div>
      </div>
    </footer>
  );
}