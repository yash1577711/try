import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { X, Save, Loader2, ChevronDown } from "lucide-react";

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
  fetchProfileData: () => Promise<void>;
  profileData: any;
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

const TimeSelect = ({ value, onChange, placeholder = "Select time" }: { value: string, onChange: (value: string) => void, placeholder?: string }) => {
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
        className="w-full h-10 flex items-center justify-between text-left px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-sm bg-white"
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
                className="px-3 py-1.5 text-sm text-gray-700 hover:bg-pink-50 hover:text-pink-600 cursor-pointer"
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

const days = [
  { key: 'monday', label: 'Monday' }, { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' }, { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' }, { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' }
];

const Availability: React.FC<AvailabilityProps> = ({
  availability,
  setAvailability,
  newTimeSlot,
  setNewTimeSlot,
  timeSlotErrors,
  setTimeSlotErrors,
  handleSaveAvailability,
  fetchProfileData,
  profileData
}) => {
  const [isSaving, setIsSaving] = useState(false);
  
  // Debug: Log when component renders
  useEffect(() => {
    console.log('🔄 Availability component rendered');
    console.log('📋 handleSaveAvailability function:', typeof handleSaveAvailability);
  }, [handleSaveAvailability]);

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
      setTimeSlotErrors(prev => ({ ...prev, [day]: "You can add a maximum of 4 time slots per day." }));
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
    const newErrors: Record<string, { startTime?: string; endTime?: string }> = {};
    let hasErrors = false;
    
    for (const day of days) {
      const dayKey = day.key;
      if (!availability[dayKey].isAvailable) continue;
      const slots = availability[dayKey].timeSlots;
      if (slots.length === 0) {
        newErrors[dayKey] = { startTime: `Please add at least one time slot for ${day.label} or mark it as unavailable.` };
        hasErrors = true;
        continue;
      }
      for (let i = 0; i < slots.length; i++) {
        const currentSlot = slots[i];
        if (!currentSlot.startTime || !currentSlot.endTime) {
          newErrors[dayKey] = { startTime: `Please complete all time slots for ${day.label}.` };
          hasErrors = true;
          break;
        }
        if (currentSlot.startTime >= currentSlot.endTime) {
          newErrors[dayKey] = { endTime: `The end time must be after the start time for ${day.label}.` };
          hasErrors = true;
          break;
        }
        for (let j = i + 1; j < slots.length; j++) {
          const otherSlot = slots[j];
          if (Math.max(parseInt(currentSlot.startTime.replace(':', '')), parseInt(otherSlot.startTime.replace(':', ''))) < Math.min(parseInt(currentSlot.endTime.replace(':', '')), parseInt(otherSlot.endTime.replace(':', '')))) {
            newErrors[dayKey] = { startTime: `Time slots are overlapping for ${day.label}.` };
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
    console.log('💾 Availability component: Save button clicked');
    if (!validateAllSlots()) {
      console.log('❌ Availability component: Validation failed');
      return;
    }
    console.log('✅ Availability component: Validation passed, calling handleSaveAvailability');
    console.log('📋 Current availability state:', availability);
    setIsSaving(true);
    try {
      await handleSaveAvailability();
      console.log('✅ Availability component: handleSaveAvailability completed');
    } catch (error) {
      console.error('❌ Availability component: Error in handleSaveAvailability:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Set Your Weekly Availability</h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Clients will be able to book you during these hours. You can add multiple time slots per day and block off specific dates later from your calendar.
        </p>
      </div>
      
      <div className="max-w-3xl mx-auto space-y-4">
        {days.map(({ key, label }) => (
          <div key={key} id={`day-section-${key}`} className={`bg-gray-50 rounded-lg p-4 border transition-all ${timeSlotErrors[key] ? 'border-red-500 ring-2 ring-red-200' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  type="button" 
                  role="switch" 
                  aria-checked={availability[key].isAvailable} 
                  onClick={() => handleDayToggle(key)} 
                  className={`${availability[key].isAvailable ? 'bg-pink-500' : 'bg-gray-200'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
                >
                  <span className={`${availability[key].isAvailable ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                </button>
                <span className="font-semibold text-gray-800">{label}</span>
              </div>
              <span className={`text-sm font-medium ${availability[key].isAvailable ? 'text-green-600' : 'text-gray-500'}`}>
                {availability[key].isAvailable ? 'Available' : 'Unavailable'}
              </span>
            </div>
            
            {availability[key].isAvailable && (
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-3 animate-in fade-in duration-300">
                {availability[key].timeSlots.map((slot, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <TimeSelect 
                      value={slot.startTime} 
                      onChange={(value) => handleTimeSlotChange(key, index, 'startTime', value)} 
                    />
                    <span className="text-gray-500">-</span>
                    <TimeSelect 
                      value={slot.endTime} 
                      onChange={(value) => handleTimeSlotChange(key, index, 'endTime', value)} 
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
                    className="text-sm text-pink-600 border-pink-300 hover:bg-pink-50 border rounded-lg px-3 py-1.5 mt-2 transition-colors"
                  >
                    + Add Time Slot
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
          className="bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 text-base font-semibold rounded-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center"
        >
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSaving ? 'Saving...' : 'Save Availability'}
        </Button>
      </div>
    </div>
  );
};

export default Availability;