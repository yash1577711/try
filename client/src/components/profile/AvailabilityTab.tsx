// /src/components/profile/AvailabilityTab.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from "@/contexts/LanguageContext";
import { colors } from '@/lib/colors';

// --- INLINE ICONS & UI ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const Save: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg></Icon>;
const ChevronDown: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></Icon>;
const Button: React.FC<{ children: React.ReactNode, className?: string, disabled?: boolean, onClick: () => void }> = ({ children, className, ...props }) => <button className={`flex items-center justify-center font-semibold rounded-lg transition-colors ${className}`} {...props}>{children}</button>;

// --- INTERFACE DEFINITIONS ---
interface TimeSlot { startTime: string; endTime: string; }
interface DayAvailability { isAvailable: boolean; timeSlots: TimeSlot[]; }
interface AvailabilityProps {
  availability: Record<string, DayAvailability>;
  setAvailability: React.Dispatch<React.SetStateAction<Record<string, DayAvailability>>>;
  newTimeSlot: Record<string, TimeSlot>;
  setNewTimeSlot: React.Dispatch<React.SetStateAction<Record<string, TimeSlot>>>;
  timeSlotErrors: Record<string, { startTime?: string; endTime?: string }>;
  setTimeSlotErrors: React.Dispatch<React.SetStateAction<Record<string, { startTime?: string; endTime?: string }>>>;
  handleSaveAvailability: () => Promise<void>;
}

// --- CUSTOM TIME SELECT COMPONENT ---
const generateTimeOptions = () => {
  const options = [];
  const isFrench = typeof window !== 'undefined' && localStorage.getItem('tressmee_language') === 'fr';
  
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

// Generate time options - will be regenerated when language changes
const getTimeOptions = () => generateTimeOptions();

const TimeSelect = ({ value, onChange, placeholder }: { value: string, onChange: (value: string) => void, placeholder?: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const timeOptions = getTimeOptions();
  const selectedOption = timeOptions.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) { 
        setIsOpen(false); 
      }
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

const AvailabilityTab: React.FC<AvailabilityProps> = ({ availability, setAvailability, newTimeSlot, setNewTimeSlot, timeSlotErrors, setTimeSlotErrors, handleSaveAvailability }) => {
  const { t } = useLanguage();
  const [isSaving, setIsSaving] = useState(false);
  
  const days = [
    { key: 'monday', label: t('availabilityTab.monday') }, { key: 'tuesday', label: t('availabilityTab.tuesday') },
    { key: 'wednesday', label: t('availabilityTab.wednesday') }, { key: 'thursday', label: t('availabilityTab.thursday') },
    { key: 'friday', label: t('availabilityTab.friday') }, { key: 'saturday', label: t('availabilityTab.saturday') },
    { key: 'sunday', label: t('availabilityTab.sunday') }
  ];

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
    setTimeSlotErrors(prev => ({ ...prev, [day]: { startTime: undefined, endTime: undefined } }));
  };

  const handleTimeSlotChange = (day: string, index: number, field: 'startTime' | 'endTime', value: string) => {
    const daySlots = [...availability[day].timeSlots];
    daySlots[index][field] = value;
    setAvailability(prev => ({ ...prev, [day]: { ...prev[day], timeSlots: daySlots } }));
    setTimeSlotErrors(prev => ({ ...prev, [day]: { startTime: undefined, endTime: undefined } }));
  };

  const addTimeSlot = (day: string) => {
    if (availability[day].timeSlots.length >= 4) {
      setTimeSlotErrors(prev => ({ ...prev, [day]: { startTime: t('availabilityTab.maxTimeSlots') } }));
      return;
    }
    const lastSlot = availability[day].timeSlots.slice(-1)[0];
    const newStartTime = lastSlot?.endTime || '09:00';
    setAvailability(prev => ({ ...prev, [day]: { ...prev[day], timeSlots: [...prev[day].timeSlots, { startTime: newStartTime, endTime: '' }] } }));
    setTimeSlotErrors(prev => ({ ...prev, [day]: { startTime: undefined, endTime: undefined } }));
  };

  const removeTimeSlot = (day: string, index: number) => {
    const daySlots = availability[day].timeSlots.filter((_, i) => i !== index);
    setAvailability(prev => ({ ...prev, [day]: { ...prev[day], timeSlots: daySlots } }));
  };
  
  const validateAllSlots = (): boolean => {
    const newErrors: Record<string, { startTime?: string; endTime?: string }> = {};
    let hasErrors = false;
    
    for (const day of days) {
      const dayKey = day.key;
      if (!availability[dayKey].isAvailable) continue;
      const slots = availability[dayKey].timeSlots;
      if (slots.length === 0) {
        newErrors[dayKey] = { startTime: t('availabilityTab.addAtLeastOneSlot').replace('{day}', day.label) };
        hasErrors = true;
        continue;
      }
      for (let i = 0; i < slots.length; i++) {
        const currentSlot = slots[i];
        if (!currentSlot.startTime || !currentSlot.endTime) {
          newErrors[dayKey] = { startTime: t('availabilityTab.completeAllSlots').replace('{day}', day.label) };
          hasErrors = true;
          break;
        }
        if (currentSlot.startTime >= currentSlot.endTime) {
          newErrors[dayKey] = { endTime: t('availabilityTab.endTimeAfterStart').replace('{day}', day.label) };
          hasErrors = true;
          break;
        }
        for (let j = i + 1; j < slots.length; j++) {
          const otherSlot = slots[j];
          if (Math.max(parseInt(currentSlot.startTime.replace(':', '')), parseInt(otherSlot.startTime.replace(':', ''))) < Math.min(parseInt(currentSlot.endTime.replace(':', '')), parseInt(otherSlot.endTime.replace(':', '')))) {
            newErrors[dayKey] = { startTime: t('availabilityTab.slotsOverlapping').replace('{day}', day.label) };
            hasErrors = true;
            break;
          }
        }
        if (newErrors[dayKey]) break;
      }
    }
    
    setTimeSlotErrors(newErrors);
    return !hasErrors;
  };
  
  const onSave = async () => {
    console.log('💾 AvailabilityTab component: Save button clicked');
    if (!validateAllSlots()) {
      console.log('❌ AvailabilityTab component: Validation failed');
      return;
    }
    console.log('✅ AvailabilityTab component: Validation passed, calling handleSaveAvailability');
    console.log('📋 Current availability state:', availability);
    setIsSaving(true);
    try {
      await handleSaveAvailability();
      console.log('✅ AvailabilityTab component: handleSaveAvailability completed');
    } catch (error) {
      console.error('❌ AvailabilityTab component: Error in handleSaveAvailability:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-black mb-2">{t('availabilityTab.setWeeklyAvailability')}</h2>
        <p className="text-gray-600">
          {t('availabilityTab.availabilityDescription')}
        </p>
      </div>
      
      <div className="space-y-4">
        {days.map(({ key, label }) => (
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
                {availability[key].isAvailable ? t('availabilityTab.available') : t('availabilityTab.unavailable')}
              </span>
            </div>
            
            {availability[key].isAvailable && (
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-3 animate-in fade-in duration-300">
                {availability[key].timeSlots.map((slot, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <TimeSelect 
                      value={slot.startTime} 
                      onChange={(value) => handleTimeSlotChange(key, index, 'startTime', value)}
                      placeholder={t('availabilityTab.selectTime')}
                    />
                    <span className="text-gray-500">-</span>
                    <TimeSelect 
                      value={slot.endTime} 
                      onChange={(value) => handleTimeSlotChange(key, index, 'endTime', value)}
                      placeholder={t('availabilityTab.selectTime')}
                    />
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
                    {t('availabilityTab.addTimeSlot')}
                  </button>
                )}
              </div>
            )}
            {timeSlotErrors[key] && (
              <p className="text-red-600 text-sm mt-3">
                {timeSlotErrors[key].startTime || timeSlotErrors[key].endTime}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end mt-8">
        <Button 
          onClick={onSave} 
          disabled={isSaving} 
          className="text-white px-8 py-3 text-base font-semibold rounded-lg transition-all disabled:opacity-50 flex items-center justify-center"
          style={{ backgroundColor: colors.pink }}
          onMouseEnter={(e) => !isSaving && (e.currentTarget.style.backgroundColor = '#E452E1')}
          onMouseLeave={(e) => !isSaving && (e.currentTarget.style.backgroundColor = colors.pink)}
        >
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSaving ? t('availabilityTab.saving') : t('availabilityTab.saveAvailability')}
        </Button>
      </div>
    </div>
  );
};

export default AvailabilityTab;