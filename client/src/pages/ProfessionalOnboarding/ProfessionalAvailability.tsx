import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { useDispatch, useSelector } from 'react-redux';
import { saveOnboardingStep4 } from '@/app/slices/authSlice';
import onboardingApi from '@/api/onboardingApi';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { useLanguage } from '@/contexts/LanguageContext';
import { convertLocalTimeStringToUTCTimeString, convertUTCTimeStringToLocalTimeString } from '@/utils/timeUtils';
import { colors } from '@/lib/colors';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const ArrowLeft: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></Icon>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const ChevronDown: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline'|'ghost' }> = ({ children, className, ...props }) => <button className={`flex items-center justify-center font-semibold rounded-lg transition-colors ${className}`} {...props}>{children}</button>;

const generateTimeOptions = (language: string) => {
  const options = [];
  const isFrench = language === 'fr';
  
  for (let hour = 0; hour < 24; hour++) {
    for (let minute of [0, 30]) {
      const hour24 = hour.toString().padStart(2, '0');
      const minStr = minute.toString().padStart(2, '0');
      const value = `${hour24}:${minStr}`;
      
      let label: string;
      if (isFrench) {
        // 24-hour format for French
        label = `${hour24}:${minStr}`;
      } else {
        // 12-hour format with AM/PM for English
        let displayHour = hour % 12;
        if (displayHour === 0) displayHour = 12;
        const period = hour >= 12 ? 'PM' : 'AM';
        label = `${displayHour}:${minStr} ${period}`;
      }
      
      options.push({ value, label });
    }
  }
  return options;
};

const TimeSelect = ({ value, onChange, placeholder = "Select time" }: { value: string, onChange: (value: string) => void, placeholder?: string }) => {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const timeOptions = generateTimeOptions(language);
  const selectedOption = timeOptions.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) { setIsOpen(false); }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  return (
    <div className="relative w-full" ref={selectRef}>
      <button 
        type="button" 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full h-10 flex items-center justify-between text-left px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none text-sm bg-white"
        onFocus={(e) => e.currentTarget.style.boxShadow = `0 0 0 1px ${colors.pink}`}
        onBlur={(e) => e.currentTarget.style.boxShadow = ''}
      >
        <span className={selectedOption ? 'text-gray-800' : 'text-gray-500'}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute z-10 top-full mt-1 w-full max-h-48 overflow-y-auto bg-white rounded-md shadow-lg border border-gray-200">
          <ul className="py-1">
            {timeOptions.map(option => (
              <li 
                key={option.value} 
                onClick={() => { onChange(option.value); setIsOpen(false); }} 
                className="px-3 py-1.5 text-sm text-gray-700 cursor-pointer transition-colors"
                style={{ color: 'inherit' } as any }
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)'; e.currentTarget.style.color = colors.pink; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ''; e.currentTarget.style.color = ''; }}
              >
                {option.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
// --- END INLINE UI COMPONENTS ---

// --- INTERFACE & CONSTANT DEFINITIONS ---
interface TimeSlot { startTime: string; endTime: string; }
interface DayAvailability { isAvailable: boolean; timeSlots: TimeSlot[]; }

// Days will be translated in the component using useLanguage
const days = [
  { key: 'monday', labelKey: 'onboarding.monday' }, { key: 'tuesday', labelKey: 'onboarding.tuesday' },
  { key: 'wednesday', labelKey: 'onboarding.wednesday' }, { key: 'thursday', labelKey: 'onboarding.thursday' },
  { key: 'friday', labelKey: 'onboarding.friday' }, { key: 'saturday', labelKey: 'onboarding.saturday' },
  { key: 'sunday', labelKey: 'onboarding.sunday' }
];

interface Props {
  onNext: () => void;
  onBack: () => void;
}

export default function ProfessionalAvailability({ onNext, onBack }: Props) {
    const [, navigate] = useLocation();
    const dispatch = useDispatch();
    const { handleError, handleSuccess } = useApiErrorHandler();
    const { t } = useLanguage();
    // Remove Redux selector to prevent unnecessary rerenders
    // const { error, status } = useSelector((state: any) => state.auth);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [availability, setAvailability] = useState<Record<string, DayAvailability>>(
        days.reduce((acc, day) => ({ ...acc, [day.key]: { isAvailable: false, timeSlots: [] } }), {})
    );
    const [timeSlotErrors, setTimeSlotErrors] = useState<Record<string, string | null>>({});

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await onboardingApi.getStatusAndData();
                const data = response.data.data;
                if (data.onboardingStep < 3) { navigate('/professional-profile-form'); return; }
                if (data.availability && data.availability.length > 0) {
                    // Convert UTC time strings to local time strings when loading
                    const transformedState = data.availability.reduce((acc: any, dayData: any) => {
                        const dayKey = dayData.day.toLowerCase();
                        acc[dayKey] = {
                            isAvailable: dayData.isAvailable,
                            timeSlots: (dayData.timeSlots || []).map((slot: any) => ({
                                startTime: convertUTCTimeStringToLocalTimeString(slot.startTime),
                                endTime: convertUTCTimeStringToLocalTimeString(slot.endTime)
                            }))
                        };
                        return acc;
                    }, {});
                    setAvailability(prev => ({ ...prev, ...transformedState }));
                }
            } catch (error) { 
                handleError(error, t('onboarding.failedToLoadAvailability'));
            }
            finally { setIsLoading(false); }
        };
        loadData();
    }, []); // Empty dependency array - only run once on mount

    const handleDayToggle = (day: string) => {
        setAvailability(prev => {
            const currentDay = prev[day];
            const isNowAvailable = !currentDay.isAvailable;
            return {
                ...prev,
                [day]: {
                    isAvailable: isNowAvailable,
                    timeSlots: isNowAvailable && currentDay.timeSlots.length === 0 ? [{ startTime: '09:00', endTime: '17:00' }] : currentDay.timeSlots
                },
            };
        });
        setTimeSlotErrors(prev => ({ ...prev, [day]: null }));
    };

    const handleTimeSlotChange = (day: string, index: number, field: 'startTime' | 'endTime', value: string) => {
        const daySlots = [...availability[day].timeSlots];
        daySlots[index][field] = value;
        setAvailability(prev => ({ ...prev, [day]: { ...prev[day], timeSlots: daySlots } }));
        setTimeSlotErrors(prev => ({ ...prev, [day]: null }));
    };

    const addTimeSlot = (day: string) => {
        if (availability[day].timeSlots.length >= 4) {
            setTimeSlotErrors(prev => ({ ...prev, [day]: t('onboarding.max4TimeSlotsPerDay') }));
            return;
        }
        const lastSlot = availability[day].timeSlots.slice(-1)[0];
        const newStartTime = lastSlot?.endTime || '09:00';
        setAvailability(prev => ({ ...prev, [day]: { ...prev[day], timeSlots: [...prev[day].timeSlots, { startTime: newStartTime, endTime: '' }] } }));
        setTimeSlotErrors(prev => ({ ...prev, [day]: null }));
    };

    const removeTimeSlot = (day: string, index: number) => {
        const daySlots = availability[day].timeSlots.filter((_, i) => i !== index);
        setAvailability(prev => ({ ...prev, [day]: { ...prev[day], timeSlots: daySlots } }));
    };
    
    const validateAllSlots = (): boolean => {
        const newErrors: Record<string, string | null> = {};
        let firstErrorDayKey: string | null = null;
        
        // Check if at least one day has availability enabled
        const hasAtLeastOneAvailableDay = days.some(day => availability[day.key].isAvailable);
        if (!hasAtLeastOneAvailableDay) {
            // Show error on the first day
            const firstDayKey = days[0].key;
            newErrors[firstDayKey] = t('onboarding.addAtLeastOneDayAvailability');
            setTimeSlotErrors(newErrors);
            const errorElement = document.getElementById(`day-section-${firstDayKey}`);
            if (errorElement) {
                errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return false;
        }
        
        for (const day of days) {
            const dayKey = day.key;
            if (!availability[dayKey].isAvailable) continue;
            const slots = availability[dayKey].timeSlots;
            const dayLabel = t(day.labelKey);
            if (slots.length === 0) {
                newErrors[dayKey] = t('onboarding.addAtLeastOneTimeSlot').replace('{day}', dayLabel);
                if (!firstErrorDayKey) firstErrorDayKey = dayKey;
                continue;
            }
            for (let i = 0; i < slots.length; i++) {
                const currentSlot = slots[i];
                if (!currentSlot.startTime || !currentSlot.endTime) {
                    newErrors[dayKey] = t('onboarding.completeAllTimeSlots').replace('{day}', dayLabel);
                    if (!firstErrorDayKey) firstErrorDayKey = dayKey;
                    break;
                }
                if (currentSlot.startTime >= currentSlot.endTime) {
                    newErrors[dayKey] = t('onboarding.endTimeAfterStartTime').replace('{day}', dayLabel);
                    if (!firstErrorDayKey) firstErrorDayKey = dayKey;
                    break;
                }
                for (let j = i + 1; j < slots.length; j++) {
                    const otherSlot = slots[j];
                    if (Math.max(parseInt(currentSlot.startTime.replace(':', '')), parseInt(otherSlot.startTime.replace(':', ''))) < Math.min(parseInt(currentSlot.endTime.replace(':', '')), parseInt(otherSlot.endTime.replace(':', '')))) {
                        newErrors[dayKey] = t('onboarding.timeSlotsOverlapping').replace('{day}', dayLabel);
                        if (!firstErrorDayKey) firstErrorDayKey = dayKey;
                        break;
                    }
                }
                if (newErrors[dayKey]) break;
            }
        }
        
        setTimeSlotErrors(newErrors);

        if (firstErrorDayKey) {
            const errorElement = document.getElementById(`day-section-${firstErrorDayKey}`);
            if (errorElement) {
                errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return false;
        }

        return true;
    };

    const handleContinue = async () => {
        if (!validateAllSlots()) {
            return;
        }
        setIsSaving(true);
        try {
            // Use a reference date (next Sunday) to ensure consistent DST handling
            const referenceDate = new Date();
            const daysUntilSunday = (7 - referenceDate.getDay()) % 7 || 7;
            referenceDate.setDate(referenceDate.getDate() + daysUntilSunday);
            
            // Convert local time strings to UTC before saving
            const availabilityToSave = Object.entries(availability).map(([dayKey, dayData]) => ({
                day: dayKey.charAt(0).toUpperCase() + dayKey.slice(1),
                isAvailable: dayData.isAvailable,
                timeSlots: dayData.timeSlots.map(slot => {
                    const utcStart = convertLocalTimeStringToUTCTimeString(slot.startTime, referenceDate);
                    const utcEnd = convertLocalTimeStringToUTCTimeString(slot.endTime, referenceDate);
                    
                    console.log(`🕐 Converting ${dayKey} availability:`, {
                        localStart: slot.startTime,
                        localEnd: slot.endTime,
                        utcStart,
                        utcEnd,
                        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
                    });
                    
                    return {
                        startTime: utcStart,
                        endTime: utcEnd
                    };
                })
            }));
            
            console.log('💾 Saving availability:', availabilityToSave);
            
            await dispatch(saveOnboardingStep4({ availability: availabilityToSave })).unwrap();
            handleSuccess(t('onboarding.availabilitySavedSuccessfully'), t('onboarding.step4Complete'));
            onNext();
        } catch (err) { 
            console.error('❌ Error saving availability:', err);
            handleError(err, t('onboarding.failedToSaveAvailability'));
        } 
        finally { setIsSaving(false); }
    };
    
    const handleContinueLater = () => navigate('/');
    
    if (isLoading) { return <div className="bg-white rounded-lg shadow-xl p-8"><div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12" style={{ color: '#FF63E9' }} /></div></div>; }

    return (
        <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 lg:p-8">
            <div className="text-center mb-4 sm:mb-6 md:mb-8 lg:mb-12">
                <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900">{t('onboarding.availability')}</h1>
                <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-2 max-w-2xl mx-auto px-2">
                    {t('onboarding.chooseWhenClientsCanBook')}
                </p>
            </div>
            
            <div className="max-w-3xl mx-auto space-y-4">
                {days.map(({ key, labelKey }) => {
                    const label = t(labelKey);
                    return (
                    <div key={key} id={`day-section-${key}`} className={`bg-gray-50 rounded-lg p-4 border transition-all ${timeSlotErrors[key] ? 'border-red-500 ring-2 ring-red-200' : 'border-gray-200'}`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <button 
                                    type="button" 
                                    role="switch" 
                                    aria-checked={availability[key].isAvailable} 
                                    onClick={() => handleDayToggle(key)} 
                                    className={`${availability[key].isAvailable ? '' : 'bg-gray-200'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
                                    style={availability[key].isAvailable ? { backgroundColor: colors.pink } : {}}
                                >
                                    <span className={`${availability[key].isAvailable ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                                </button>
                                <span className="font-semibold text-gray-800">{label}</span>
                            </div>
                            <span className={`text-sm font-medium ${availability[key].isAvailable ? 'text-green-600' : 'text-gray-500'}`}>
                                {availability[key].isAvailable ? t('onboarding.available') : t('onboarding.unavailable')}
                            </span>
                        </div>
                        
                        {availability[key].isAvailable && (
                            <div className="mt-4 pt-4 border-t border-gray-200 space-y-3 animate-in fade-in duration-300">
                                {availability[key].timeSlots.map((slot, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <TimeSelect value={slot.startTime} onChange={(value) => handleTimeSlotChange(key, index, 'startTime', value)} placeholder={t('onboarding.selectTime')} />
                                        <span className="text-gray-500">-</span>
                                        <TimeSelect value={slot.endTime} onChange={(value) => handleTimeSlotChange(key, index, 'endTime', value)} placeholder={t('onboarding.selectTime')} />
                                        <button 
                                            onClick={() => removeTimeSlot(key, index)} 
                                            className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                {availability[key].timeSlots.length < 4 && (
                                    <button 
                                        onClick={() => addTimeSlot(key)} 
                                        className="text-sm border rounded-lg px-3 py-1.5 mt-2 transition-colors"
                                        style={{ 
                                            color: colors.pink,
                                            borderColor: 'rgba(255, 99, 233, 0.3)'
                                        }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ''; }}
                                    >
                                        {t('onboarding.addTimeSlot')}
                                    </button>
                                )}
                            </div>
                        )}
                        {timeSlotErrors[key] && (
                            <p className="text-red-600 text-sm mt-3">{timeSlotErrors[key]}</p>
                        )}
                    </div>
                )})}
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-start sm:justify-between items-stretch sm:items-center gap-3 sm:gap-4 py-4 sm:py-6 mt-4 sm:mt-6 md:mt-8 lg:mt-10">
                <button
                    type="button"
                    onClick={onBack}
                    className="hidden sm:flex w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg transition-all border disabled:opacity-50 text-sm sm:text-base min-h-[44px]"
                    style={{
                        backgroundColor: '#F5F5F5',
                        borderColor: '#D1D5DB',
                        color: '#6B7280',
                    }}
                >
                    {t('common.back')}
                </button>
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                    <button 
                        type="button"
                        onClick={handleContinueLater} 
                        className="px-2 py-1 text-sm text-gray-600 hover:text-gray-800 hover:opacity-80 transition-opacity"
                        style={{
                            backgroundColor: 'transparent',
                        }}
                    >
                        {t('onboarding.continueLater')}
                    </button>
                    <button 
                        type="button"
                        onClick={handleContinue} 
                        disabled={isSaving} 
                        className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm sm:text-base min-h-[44px]"
                        style={{
                            backgroundColor: isSaving ? '#E855D1' : '#FF63E9',
                            color: '#FFFFFF',
                        }}
                    >
                        {isSaving ? t('onboarding.saving') : t('common.continue')}
                    </button>
                </div>
            </div>
        </div>
    );
}