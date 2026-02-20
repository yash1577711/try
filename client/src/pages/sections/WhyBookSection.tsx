import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function WhyBookSection() {
  const { t } = useLanguage();

  return (
    <div className="py-8 sm:py-12 md:py-16" style={{ position: 'relative', zIndex: 10 }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-gray-900 mb-6 sm:mb-8 md:mb-12">
          {t('home.whyBookTressMee')}
        </h2>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {/* Secure Booking */}
          <div className="bg-white rounded-lg pt-8 sm:pt-12 md:pt-16 px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col items-center text-center" style={{ minHeight: 'auto', boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.1), -2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
            <div 
              className="flex items-center justify-center mb-3 sm:mb-4"
              style={{
                width: '50px',
                height: '50px',
                background: 'rgba(255, 99, 233, 0.2)',
                borderRadius: '12px'
              }}
            >
              <img 
                src="/WhyUs/svg-viewer 1.png" 
                alt={t('home.secureBooking')} 
                className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                loading="lazy"
              />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">{t('home.secureBooking')}</h3>
            <p className="text-gray-600 text-xs sm:text-sm">
              {t('home.secureBookingDesc')}
            </p>
          </div>

          {/* At-Home Service */}
          <div className="bg-white rounded-lg pt-8 sm:pt-12 md:pt-16 px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col items-center text-center" style={{ minHeight: 'auto', boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.1), -2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
            <div 
              className="flex items-center justify-center mb-3 sm:mb-4"
              style={{
                width: '50px',
                height: '50px',
                background: 'rgba(255, 99, 233, 0.2)',
                borderRadius: '12px'
              }}
            >
              <img 
                src="/WhyUs/svg-viewer (1) 1.png" 
                alt={t('home.atHomeService')} 
                className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                loading="lazy"
              />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">{t('home.atHomeService')}</h3>
            <p className="text-gray-600 text-xs sm:text-sm">
              {t('home.atHomeServiceDesc')}
            </p>
          </div>

          {/* Local Stylist */}
          <div className="bg-white rounded-lg pt-8 sm:pt-12 md:pt-16 px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col items-center text-center" style={{ minHeight: 'auto', boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.1), -2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
            <div 
              className="flex items-center justify-center mb-3 sm:mb-4"
              style={{
                width: '50px',
                height: '50px',
                background: 'rgba(255, 99, 233, 0.2)',
                borderRadius: '12px'
              }}
            >
              <img 
                src="/WhyUs/verified 2.png" 
                alt={t('home.localStylist')} 
                className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                loading="lazy"
              />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">{t('home.localStylist')}</h3>
            <p className="text-gray-600 text-xs sm:text-sm">
              {t('home.localStylistDesc')}
            </p>
          </div>

          {/* Flexible Schedule */}
          <div className="bg-white rounded-lg pt-8 sm:pt-12 md:pt-16 px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col items-center text-center" style={{ minHeight: 'auto', boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.1), -2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
            <div 
              className="flex items-center justify-center mb-3 sm:mb-4"
              style={{
                width: '50px',
                height: '50px',
                background: 'rgba(255, 99, 233, 0.2)',
                borderRadius: '12px'
              }}
            >
              <img 
                src="/WhyUs/svg-viewer (3) 1.png" 
                alt={t('home.flexibleSchedule')} 
                className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                loading="lazy"
              />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">{t('home.flexibleSchedule')}</h3>
            <p className="text-gray-600 text-xs sm:text-sm">
              {t('home.flexibleScheduleDesc')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

