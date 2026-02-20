import React, { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';

// --- ICONS (self-contained for this component) ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Clock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></Icon>;
const Tag: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg></Icon>;

// --- UI COMPONENTS ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => <button className={className} {...props}>{children}</button>;

// --- HELPER FUNCTIONS ---
// Helper function to check if promotion is active (not expired)
const isPromotionActive = (service: any) => {
  return service.isOnPromotion && 
         service.promoDiscountType && 
         service.promoDiscountValue && 
         (!service.promoEndDate || new Date(service.promoEndDate) >= new Date());
};

// Helper function to calculate discounted price
const calculateDiscountedPrice = (service: any) => {
  if (!isPromotionActive(service)) {
    return service.price;
  }

  const originalPrice = service.price;
  const discountType = service.promoDiscountType!; // Safe to use ! since isPromotionActive checks these
  const discountValue = service.promoDiscountValue!; // Safe to use ! since isPromotionActive checks these

  let discountedPrice;

  if (discountType === 'percentage') {
    // Percentage discount: price * (1 - discount / 100)
    discountedPrice = originalPrice * (1 - discountValue / 100);
  } else if (discountType === 'fixed') {
    // Fixed amount discount: price - discount
    discountedPrice = originalPrice - discountValue;
  } else {
    // Invalid discount type, return original price
    return originalPrice;
  }

  // Ensure price doesn't go below 0
  return Math.max(0, Math.round(discountedPrice * 100) / 100);
};

// --- Redesigned Service Card Component with FIX for uniform height ---
function ServiceCard({ service, professionalId }: { service: any, professionalId: string }) {
  const { t } = useLanguage();
  const hasPromo = isPromotionActive(service); 

  return (
    // The parent `div` now uses flexbox to structure its children vertically.
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-lg overflow-hidden group transition-all duration-300 hover:shadow-2xl hover:-translate-y-1.5 border border-gray-100">
      <Link href={`/booking/${professionalId}/${service._id}`}>
        <a className="cursor-pointer flex flex-col h-full">
          <div className="relative">
            {/* 
              FIX: This container enforces a consistent 16:9 aspect ratio for all images.
              You can change `aspect-video` to `aspect-square` for square images if you prefer.
            */}
            <div className="aspect-video w-full overflow-hidden">
              <img 
                src={service.images[0]?.url || 'https://picsum.photos/seed/service/400/300'} 
                alt={service.name} 
                // `object-cover` makes the image fill the container without distortion.
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            {hasPromo && (
              <div className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                {service.promoDiscountType === 'percentage' 
                  ? `${service.promoDiscountValue}% OFF` 
                  : `$${service.promoDiscountValue} OFF`
                }
              </div>
            )}
            <div className="absolute bottom-2 sm:bottom-3 left-3 sm:left-4">
              <h3 className="text-white text-base sm:text-lg font-bold drop-shadow-md">{service.name}</h3>
            </div>
          </div>

          {/* This `div` now grows to fill available space, pushing the button down */}
          <div className="p-3 sm:p-4 md:p-5 flex flex-col flex-grow">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 sm:gap-0 mb-3 sm:mb-4">
              <div className="flex flex-col">
                {hasPromo ? (
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base sm:text-lg font-bold text-gray-500 line-through">${service.price}</span>
                      <span className="text-xl sm:text-2xl font-extrabold text-green-600">
                        ${calculateDiscountedPrice(service).toFixed(2)}
                      </span>
                    </div>
                    {service.promoDescription && (
                      <span className="text-xs text-green-600 font-medium mt-1">{service.promoDescription}</span>
                    )}
                  </div>
                ) : (
                  <div className="text-xl sm:text-2xl font-extrabold text-gray-900">${service.price} CAD</div>
                )}
              </div>
              <div className="flex items-center text-gray-500 text-xs sm:text-sm font-medium">
                <div className="w-3 sm:w-4 mr-3 sm:mr-4 flex-shrink-0" style={{ color: '#FF63E9' }}>
                  <Clock className="w-3 sm:w-4" />
                </div>
                <span>{service.duration} {t('serviceCard.min')}</span>
              </div>
            </div>
            {/* `mt-auto` pushes the button to the very bottom of its container */}
            <Button 
              className="mt-auto w-full text-white text-sm sm:text-base font-bold py-2.5 sm:py-3 rounded-lg transition-all duration-300"
              style={{ backgroundColor: '#FF63E9' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FF63E9'}
            >
              {t('stylistProfile.bookNow')}
            </Button>
          </div>
        </a>
      </Link>
    </div>
  );
}

// --- Main ServicesTab Component (No changes needed here) ---
interface ServicesTabProps {
    professional: any;
}

export default function ServicesTab({ professional }: ServicesTabProps) {
    const { t } = useLanguage();
    const [activeCategory, setActiveCategory] = useState(t('common.all'));

    const categories = useMemo(() => {
        if (!professional.services) return [t('common.all')];
        return [t('common.all'), ...Object.keys(professional.services)];
    }, [professional.services, t]);

    const allServices = useMemo(() => {
        if (!professional.services) return [];
        return Object.entries(professional.services).flatMap(([category, serviceList]) => 
            (serviceList as any[]).map(service => ({ ...service, category }))
        );
    }, [professional.services]);

    const filteredServices = useMemo(() => {
        if (activeCategory === t('common.all')) {
            return allServices;
        }
        return allServices.filter(service => service.category === activeCategory);
    }, [activeCategory, allServices, t]);

    return (
        <div className="space-y-6 sm:space-y-8">
            <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">{t('stylistProfile.exploreServices')}</h2>
                <p className="mt-2 text-sm sm:text-base md:text-lg text-gray-600">{t('stylistProfile.findPerfectTreatment')}</p>
            </div>

            <div className="border-b border-gray-200 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
                <nav className="-mb-px flex space-x-4 sm:space-x-6 overflow-x-auto pb-px" aria-label="Categories">
                    {categories.map((category) => (
                        <button
                            key={category}
                            onClick={() => setActiveCategory(category)}
                            className={`${
                                activeCategory === category
                                    ? 'border-transparent text-gray-500'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-2 sm:py-3 px-1 border-b-2 font-semibold text-sm sm:text-base transition-colors focus:outline-none`}
                            style={activeCategory === category ? { borderBottomColor: '#FF63E9', color: '#FF63E9' } : {}}
                        >
                            {category}
                        </button>
                    ))}
                </nav>
            </div>

            {filteredServices.length > 0 ? (
                // The parent grid ensures all cards in a row will have the same height
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                    {filteredServices.map((service, index) => (
                        <ServiceCard key={service._id || index} service={service} professionalId={professional._id} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 sm:py-16 bg-gray-50 rounded-2xl px-4">
                    <p className="text-base sm:text-lg text-gray-600 font-medium">{t('stylistProfile.noServicesInCategory')}</p>
                    <p className="mt-2 text-sm sm:text-base text-gray-500">{t('stylistProfile.selectAnotherCategory')}</p>
                </div>
            )}
        </div>
    );
}