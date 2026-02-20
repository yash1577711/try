import React from 'react';
import { useLocation } from 'wouter';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { ChevronLeft, ChevronRight, Sparkles, Star, Crown } from 'lucide-react';
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

interface ProfessionalProfile {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  image: string;
  plan?: 'free' | 'pro' | 'promo';
}

interface RecommendedProfessionalsProps {
  professionalProfiles: ProfessionalProfile[];
  visibleProfiles: number[];
}

export default function RecommendedProfessionals({ professionalProfiles, visibleProfiles }: RecommendedProfessionalsProps) {
  const { t } = useLanguage();
  const [, navigate] = useLocation();

  if (professionalProfiles.length === 0 || visibleProfiles.length === 0) {
    return null;
  }

  return (
    <div className="py-4 sm:py-6 md:py-8 my-4 sm:my-6 md:my-8 bg-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
        {/* Header with subtitle and title */}
        <div className="text-center mb-3 sm:mb-4 md:mb-6">
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
            <span className="text-xs sm:text-sm md:text-base font-medium" style={{ color: '#FF63E9' }}>{t('home.recommendedByPlatform')}</span>
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5" style={{ color: '#FF63E9', fill: '#FF63E9' }} />
          </div>
          <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 md:mb-8 lg:mb-12">{t('home.ourTopProfessionals')}</h3>
        </div>
        
        {/* Carousel Container */}
        <div className="relative px-1 sm:px-2 md:px-4 lg:px-6 xl:px-8">
          <Swiper
            modules={[Navigation, Pagination]}
            spaceBetween={8}
            slidesPerView={2}
            slidesPerGroup={2}
            navigation={{
              nextEl: '.swiper-button-next-professionals',
              prevEl: '.swiper-button-prev-professionals',
            }}
            pagination={false}
            breakpoints={{
              640: {
                spaceBetween: 12,
                slidesPerView: 2,
                slidesPerGroup: 2,
              },
              1024: {
                spaceBetween: 12,
                slidesPerView: 4,
                slidesPerGroup: 4,
              },
            }}
            className="professional-carousel"
          >
            {visibleProfiles.map((profileIndex) => {
              const profile = professionalProfiles[profileIndex];
              if (!profile) return null;
              
              return (
                <SwiperSlide key={profile.id}>
                  <div
                    className="rounded-lg overflow-hidden cursor-pointer flex flex-col"
                    style={{ 
                      minHeight: '200px',
                      backgroundColor: colors.grey
                    }}
                    onClick={() => {
                      navigate(`/beauty-pro/${profile.id}`);
                    }}
                  >
                    {/* Top Section - Image */}
                    <div className="bg-white overflow-hidden h-[140px] sm:h-[160px] md:h-[220px] lg:h-[240px] flex-shrink-0">
                      <img
                        src={profile.image.includes('w=150') ? profile.image.replace('w=150&h=150', 'w=300&h=400') : profile.image}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1494790108755-2616b9db4d87?w=300&h=400&fit=crop&crop=face';
                        }}
                      />
                    </div>
                    
                    {/* Bottom Section - Text Details */}
                    <div className="p-1.5 sm:p-2 md:p-3 flex-shrink-0" style={{ backgroundColor: colors.grey }}>
                      <div className="flex items-start justify-between gap-1 sm:gap-2">
                        <div className="flex-1 min-w-0 pr-1">
                          <div className="flex items-center gap-1">
                            <h4 className="font-bold text-xs sm:text-sm md:text-base text-black leading-tight truncate">
                              {profile.name}
                            </h4>
                            {(profile.plan === 'pro' || profile.plan === 'promo') && (
                              <Crown className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-yellow-500 fill-yellow-500" />
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-black font-normal truncate mt-0.5">
                            {profile.specialty}
                          </p>
                        </div>
                        {/* Rating on the right */}
                        <div className="flex items-center space-x-0.5 sm:space-x-1 ml-1 flex-shrink-0">
                          <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 fill-yellow-400" />
                          <span className="text-xs sm:text-sm text-black font-bold">
                            {profile.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
          
          {/* Custom Navigation Buttons */}
          <div className="swiper-button-prev-professionals absolute left-1 sm:left-2 md:-left-6 lg:-left-10 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-1 sm:p-1.5 md:p-2 shadow-lg cursor-pointer hover:bg-gray-50 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
            <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-gray-700" />
          </div>
          
          <div className="swiper-button-next-professionals absolute right-1 sm:right-2 md:-right-6 lg:-right-10 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-1 sm:p-1.5 md:p-2 shadow-lg cursor-pointer hover:bg-gray-50 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
            <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-gray-700" />
          </div>
        </div>
      </div>
    </div>
  );
}

