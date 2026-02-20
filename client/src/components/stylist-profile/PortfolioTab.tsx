// src/components/stylist-profile/PortfolioTab.tsx

import React, { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

// Icons needed for this tab
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const ChevronLeft: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg></Icon>;
const ChevronRight: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></Icon>;

// UI components needed for this tab
const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={`bg-white ${className}`}>{children}</div>;
const CardHeader: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const CardTitle: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <h3 className={className}>{children}</h3>;
const CardContent: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;

// --- Portfolio Item Card Sub-Component ---
function PortfolioItemCard({ item, onImageClick }: { item: any, onImageClick: (images: {url: string}[], index: number) => void }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const nextImage = useCallback((e?: React.MouseEvent) => { 
    if (e) e.stopPropagation(); 
    setCurrentImageIndex((p) => (p + 1) % item.images.length); 
  }, [item.images.length]);

  const prevImage = useCallback((e?: React.MouseEvent) => { 
    if (e) e.stopPropagation(); 
    setCurrentImageIndex((p) => (p - 1 + item.images.length) % item.images.length); 
  }, [item.images.length]);

  // Touch handlers for swipe functionality
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd || item.images.length <= 1) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;
    
    if (distance > minSwipeDistance) {
      // Swipe left - next image
      nextImage();
    } else if (distance < -minSwipeDistance) {
      // Swipe right - previous image
      prevImage();
    }
  }, [touchStart, touchEnd, item.images.length, nextImage, prevImage]);
  
  return (
    <Card className="shadow-lg rounded-xl overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
      <CardHeader className="p-3 sm:p-4" style={{ background: 'linear-gradient(to right, rgba(255, 99, 233, 0.1), rgba(255, 99, 233, 0.05))' }}>
        <CardTitle className="text-base sm:text-lg font-semibold text-gray-900 truncate">{item.serviceType}</CardTitle>
      </CardHeader>
      <CardContent className="p-3 sm:p-4">
        <div 
          className="relative w-full rounded-lg overflow-hidden mb-3 sm:mb-4 bg-gray-100 shadow-inner group cursor-pointer touch-pan-y"
          style={{ aspectRatio: '4/3' }}
          onClick={() => onImageClick(item.images, currentImageIndex)}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Sliding container for smooth transitions */}
          <div 
            className="flex h-full"
            style={{ 
              transform: `translateX(-${currentImageIndex * 100}%)`,
              transition: 'transform 200ms ease-out'
            }}
          >
            {item.images.map((img: any, index: number) => (
              <div
                key={index}
                className="w-full h-full flex-shrink-0 relative bg-gray-100"
                style={{ minWidth: '100%' }}
              >
                <img 
                  src={img.url} 
                  alt={`${item.serviceType} - ${index + 1}`} 
                  className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                  loading={index === currentImageIndex ? "eager" : "lazy"}
                  draggable={false}
                />
              </div>
            ))}
          </div>
          {item.images.length > 1 && (
            <>
              <button 
                onClick={prevImage} 
                className="hidden sm:flex absolute left-1.5 sm:left-2 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 bg-white/80 hover:bg-white shadow-md rounded-full items-center justify-center transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 touch-none z-10"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
              </button>
              <button 
                onClick={nextImage} 
                className="hidden sm:flex absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 bg-white/80 hover:bg-white shadow-md rounded-full items-center justify-center transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 touch-none z-10"
                aria-label="Next image"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
              </button>
              <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2 z-10">
                {item.images.map((_: any, index: number) => (
                  <div 
                    key={index} 
                    className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all duration-300 ${index === currentImageIndex ? 'bg-white scale-125' : 'bg-white/50'}`} 
                  />
                ))}
              </div>
            </>
          )}
        </div>
        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{item.description}</p>
      </CardContent>
    </Card>
  );
}

interface PortfolioTabProps {
    gallery: any[];
    onImageClick: (images: {url: string}[], index: number) => void;
}

export default function PortfolioTab({ gallery, onImageClick }: PortfolioTabProps) {
    const { t } = useLanguage();
    if (!gallery || gallery.length === 0) {
        return <div className="text-center text-sm sm:text-base text-gray-600 py-8 sm:py-12 px-4">{t('stylistProfile.noPortfolioPhotos')}</div>
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {gallery.map((item, index) => (
                <PortfolioItemCard key={item._id || index} item={item} onImageClick={onImageClick} />
            ))}
        </div>
    );
}