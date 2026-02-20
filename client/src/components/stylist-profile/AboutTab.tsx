import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { convertUTCTimeStringToLocalTimeString } from '@/utils/timeUtils';
import { FaCar, FaBus, FaMapMarkerAlt } from 'react-icons/fa';
// Note: You'll need a shared types file or define Professional here
// For now, we'll use `any` for simplicity.
// import { Professional } from '../../types';

// Icons needed for this tab
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const DollarSign: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></Icon>;
const CreditCard: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg></Icon>;
const Wallet: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg></Icon>;

// UI components needed for this tab
const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={`bg-white ${className}`}>{children}</div>;
const CardTitle: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <h3 className={className}>{children}</h3>;

interface AboutTabProps {
    professional: any; // Replace with your Professional type
}

export default function AboutTab({ professional }: AboutTabProps) {
    const { t } = useLanguage();
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            <div className="lg:col-span-2">
                <Card className="shadow-lg rounded-xl p-4 sm:p-6">
                    <CardTitle className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">{t('stylistProfile.aboutTitle').replace('{name}', professional.businessName)}</CardTitle>
                    <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{professional.bio}</p>
                </Card>
            </div>
            <div className="space-y-4 sm:space-y-6">
                 <Card className="shadow-lg rounded-xl p-4 sm:p-6">
                    <CardTitle className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">{t('stylistProfile.hours')}</CardTitle>
                    <ul className="space-y-2 text-sm sm:text-base text-gray-700">
                        {(() => {
                            // Define the order of days (Sunday first, as is common)
                            const dayOrder = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                            
                            // Get availability array or default to empty
                            const availability = professional.availability || [];
                            
                            // Create a map for quick lookup
                            const availabilityMap = new Map(
                                availability.map((day: any) => [day.day, day])
                            );
                            
                            // Use a reference date (next Sunday) to ensure consistent DST handling
                            const referenceDate = new Date();
                            const daysUntilSunday = (7 - referenceDate.getDay()) % 7 || 7;
                            referenceDate.setDate(referenceDate.getDate() + daysUntilSunday);
                            
                            // Render days in the correct order
                            return dayOrder.map((dayName) => {
                                const dayData = availabilityMap.get(dayName);
                                
                                // If day exists in availability, use it; otherwise show as closed
                                if (dayData) {
                                    return (
                                        <li key={dayName} className="flex items-center justify-between gap-1">
                                            <span className="font-medium">{dayName}</span>
                                            <span className="font-medium text-right">
                                                {dayData.isAvailable && dayData.timeSlots && dayData.timeSlots.length > 0
                                                    ? dayData.timeSlots.map((s: any) => {
                                                        // Convert UTC times to local time for display
                                                        const localStart = convertUTCTimeStringToLocalTimeString(s.startTime, referenceDate);
                                                        const localEnd = convertUTCTimeStringToLocalTimeString(s.endTime, referenceDate);
                                                        return `${localStart} - ${localEnd}`;
                                                    }).join(", ")
                                                    : t('stylistProfile.closed')}
                                            </span>
                                        </li>
                                    );
                                } else {
                                    // Day not in availability array, show as closed
                                    return (
                                        <li key={dayName} className="flex items-center justify-between gap-1">
                                            <span className="font-medium">{dayName}</span>
                                            <span className="font-medium text-right">{t('stylistProfile.closed')}</span>
                                        </li>
                                    );
                                }
                            });
                        })()}
                    </ul>
                </Card>
                 <Card className="shadow-lg rounded-xl p-4 sm:p-6">
                    <CardTitle className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">{t('stylistProfile.moreInfo')}</CardTitle>
                    <div className="space-y-3">
                        {/* Show service radius only if professional offers home/travel-to-client services */}
                        {professional.serviceLocationOptions?.includes('travel_to_client') && (
                            <div className="flex items-center gap-2 sm:gap-3">
                                <FaMapMarkerAlt className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: '#FF63E9' }} />
                                <span className="text-xs sm:text-sm text-gray-700">
                                    {t('stylistProfile.servesUpTo').replace('{radius}', professional.serviceRadius || '10')}
                                </span>
                            </div>
                        )}
                        {/* Show travel method if professional travels to client */}
                        {professional.serviceLocationOptions?.includes('travel_to_client') && professional.travelMethod && (
                            <div className="flex items-center gap-2 sm:gap-3">
                                {professional.travelMethod === 'car' ? (
                                    <FaCar className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: '#FF63E9' }} />
                                ) : (
                                    <FaBus className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: '#FF63E9' }} />
                                )}
                                <span className="text-xs sm:text-sm text-gray-700">
                                    {professional.travelMethod === 'car' 
                                        ? t('onboarding.byCar') || 'By car'
                                        : t('onboarding.byPublicTransportation') || 'By public transportation'}
                                </span>
                            </div>
                        )}
                        <div className="font-medium text-sm sm:text-base text-gray-800">{t('stylistProfile.paymentMethods')}</div>
                        <div className="flex flex-wrap gap-2">
                            {(() => {
                                // Handle both array and object formats for paymentMethods
                                let methods: string[] = [];
                                
                                if (Array.isArray(professional.paymentMethods)) {
                                    // Already in array format
                                    methods = professional.paymentMethods;
                                } else if (professional.paymentMethods && typeof professional.paymentMethods === 'object') {
                                    // Object format: { acceptsCash: true, acceptsCard: true, acceptsInterac: true }
                                    if (professional.paymentMethods.acceptsCash) methods.push('cash');
                                    if (professional.paymentMethods.acceptsInterac) methods.push('interac');
                                    if (professional.paymentMethods.acceptsCard) methods.push('credit-debit');
                                }
                                
                                // Display payment methods or show default
                                if (methods.length > 0) {
                                    return methods.map((method: string) => (
                                        <div key={method} className="flex items-center gap-2 bg-gray-100 px-2 sm:px-3 py-1 rounded-full">
                                            <span className="text-xs sm:text-sm font-medium text-gray-700 capitalize">{method.replace('-', '/')}</span>
                                        </div>
                                    ));
                                } else {
                                    // Default fallback if no payment methods are set
                                    return (
                                        <div className="flex items-center gap-2 bg-gray-100 px-2 sm:px-3 py-1 rounded-full">
                                            <span className="text-xs sm:text-sm font-medium text-gray-700">Cash</span>
                                        </div>
                                    );
                                }
                            })()}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}