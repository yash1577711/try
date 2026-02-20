import React, { useState, useRef, useEffect } from 'react';
import { Event } from './../../pages/CalendarPage';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
// @ts-ignore
import calendarApi from '../../api/calendarApi.js';
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Clock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg></Icon>;
const Ban: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg></Icon>;
const FileText: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg></Icon>;
const ChevronDown: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></Icon>;

// --- TIME SELECT COMPONENT ---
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
        className="w-full h-9 sm:h-10 flex items-center justify-between text-left px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none text-xs sm:text-sm bg-white"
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

interface AddEventModalProps {
  onClose: () => void;
  onSave: (event: Omit<Event, 'id'>) => void;
  selectedDate: Date;
}

const AddEventModal: React.FC<AddEventModalProps> = ({ onClose, onSave, selectedDate }) => {
    const { toast } = useToast();
    const { t } = useLanguage();
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState('appointment');

    const [appointmentData, setAppointmentData] = useState({ 
        client: '', 
        service: '', 
        startTime: '09:00', 
        endTime: '10:00',
        notes: ''
    });
    const [blockData, setBlockData] = useState({ 
        title: '', 
        startTime: '12:00', 
        endTime: '13:00',
        isAllDay: false,
        notes: ''
    });
    const [noteData, setNoteData] = useState({ note: '' });
    const [isRecurring, setIsRecurring] = useState(false);
    const [recurringPattern, setRecurringPattern] = useState('weekly');
    const [recurringEndDate, setRecurringEndDate] = useState('');

    // Mutation for creating calendar events
    const createEventMutation = useMutation({
        mutationFn: (eventData) => calendarApi.createEvent(eventData),
        onSuccess: (data) => {
            // Invalidate both calendar events and appointments queries
            queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
            queryClient.invalidateQueries({ queryKey: ['professionalAppointments'] });
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            // Invalidate availability queries so blocked times are immediately reflected
            queryClient.invalidateQueries({ queryKey: ['professionalAvailability'] });
            queryClient.invalidateQueries({ queryKey: ['bookingData'] });
            toast({ title: t('notifications.success'), description: t('calendar.eventCreatedSuccessfully') });
            onClose();
        },
        onError: (error) => {
            toast({ 
                title: "Error", 
                description: error.response?.data?.message || t('notifications.failedToCreateEvent'), 
                variant: "destructive" 
            });
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let eventData: any = {
            type: activeTab,
            notes: ''
        };

        switch (activeTab) {
            case 'appointment':
                if (!appointmentData.client || !appointmentData.service) {
                    toast({ title: t('error.generic'), description: t('calendar.clientNameRequired'), variant: "destructive" });
                    return;
                }
                
                const [startHours, startMinutes] = appointmentData.startTime.split(':').map(Number);
                const [endHours, endMinutes] = appointmentData.endTime.split(':').map(Number);
                
                const startDate = new Date(selectedDate);
                startDate.setHours(startHours, startMinutes, 0, 0);
                
                const endDate = new Date(selectedDate);
                endDate.setHours(endHours, endMinutes, 0, 0);
                
                eventData = {
                    ...eventData,
                    clientName: appointmentData.client,
                    service: appointmentData.service,
                    startTime: startDate.toISOString(),
                    endTime: endDate.toISOString(),
                    notes: appointmentData.notes
                };
                break;
                
            case 'blocked':
                if (!blockData.startTime || !blockData.endTime) {
                    toast({ title: t('error.generic'), description: t('calendar.startEndTimeRequired'), variant: "destructive" });
                    return;
                }
                
                const [blockStartHours, blockStartMinutes] = blockData.startTime.split(':').map(Number);
                const [blockEndHours, blockEndMinutes] = blockData.endTime.split(':').map(Number);
                
                const blockStartDate = new Date(selectedDate);
                blockStartDate.setHours(blockStartHours, blockStartMinutes, 0, 0);
                
                const blockEndDate = new Date(selectedDate);
                blockEndDate.setHours(blockEndHours, blockEndMinutes, 0, 0);
                
                eventData = {
                    ...eventData,
                    title: blockData.title || 'Blocked Time',
                    startTime: blockStartDate.toISOString(),
                    endTime: blockEndDate.toISOString(),
                    isAllDay: blockData.isAllDay,
                    notes: blockData.notes
                };
                break;
                
            case 'note':
                if (!noteData.note.trim()) {
                    toast({ title: t('error.generic'), description: t('calendar.noteContentRequired'), variant: "destructive" });
                    return;
                }
                
                eventData = {
                    ...eventData,
                    note: noteData.note.trim()
                };
                break;
                
            default:
                return;
        }

        // Add recurring options if applicable
        if (isRecurring && (activeTab === 'appointment' || activeTab === 'blocked')) {
            eventData.isRecurring = true;
            eventData.recurringPattern = recurringPattern;
            eventData.recurringEndDate = recurringEndDate ? new Date(recurringEndDate).toISOString() : undefined;
        }
        
        createEventMutation.mutate(eventData);
    };

    const renderFormContent = () => {
        switch (activeTab) {
            case 'appointment':
                return (
                    <div className="space-y-2 sm:space-y-3 md:space-y-4">
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">{t('calendar.clientName')}</label>
                            <input type="text" value={appointmentData.client} onChange={e => setAppointmentData({...appointmentData, client: e.target.value})} required className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2" style={{ '--tw-ring-color': colors.pink } as React.CSSProperties & { '--tw-ring-color'?: string }} onFocus={(e) => { e.target.style.borderColor = colors.pink; e.target.style.setProperty('--tw-ring-color', colors.pink); }} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">{t('calendar.service')}</label>
                            <input type="text" value={appointmentData.service} onChange={e => setAppointmentData({...appointmentData, service: e.target.value})} required className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2" onFocus={(e) => e.target.style.borderColor = colors.pink} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('calendar.startTime')}</label>
                                <TimeSelect 
                                    value={appointmentData.startTime} 
                                    onChange={(value) => setAppointmentData({...appointmentData, startTime: value})}
                                    placeholder={t('calendar.selectStartTime')}
                                />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('calendar.endTime')}</label>
                                <TimeSelect 
                                    value={appointmentData.endTime} 
                                    onChange={(value) => setAppointmentData({...appointmentData, endTime: value})}
                                    placeholder={t('calendar.selectEndTime')}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">{t('calendar.notesOptional')}</label>
                            <textarea value={appointmentData.notes} onChange={e => setAppointmentData({...appointmentData, notes: e.target.value})} rows={3} className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2" onFocus={(e) => e.target.style.borderColor = colors.pink} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
                        </div>
                    </div>
                );
            case 'blocked':
                return (
                    <div className="space-y-2 sm:space-y-3 md:space-y-4">
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">{t('calendar.titleOptional')}</label>
                            <input type="text" value={blockData.title} onChange={e => setBlockData({...blockData, title: e.target.value})} placeholder={t('calendar.titlePlaceholder')} className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2" onFocus={(e) => e.target.style.borderColor = colors.pink} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
                           <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('calendar.startTime')}</label>
                                <TimeSelect 
                                    value={blockData.startTime} 
                                    onChange={(value) => setBlockData({...blockData, startTime: value})}
                                    placeholder={t('calendar.selectStartTime')}
                                />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('calendar.endTime')}</label>
                                <TimeSelect 
                                    value={blockData.endTime} 
                                    onChange={(value) => setBlockData({...blockData, endTime: value})}
                                    placeholder={t('calendar.selectEndTime')}
                                />
                            </div>
                        </div>
                        <div className="flex items-center">
                            <input type="checkbox" id="isAllDay" checked={blockData.isAllDay} onChange={e => setBlockData({...blockData, isAllDay: e.target.checked})} className="h-4 w-4 border-gray-300 rounded flex-shrink-0" style={{ accentColor: colors.pink }} />
                            <label htmlFor="isAllDay" className="ml-2 block text-xs sm:text-sm text-gray-700">{t('calendar.allDay')}</label>
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">{t('calendar.notesOptional')}</label>
                            <textarea value={blockData.notes} onChange={e => setBlockData({...blockData, notes: e.target.value})} rows={3} className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2" onFocus={(e) => e.target.style.borderColor = colors.pink} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
                        </div>
                    </div>
                );
            case 'note':
                 return (
                    <div>
                        <label className="block text-xs sm:text-sm font-medium text-gray-700">{t('calendar.noteForDay')}</label>
                        <textarea value={noteData.note} onChange={e => setNoteData({note: e.target.value})} required rows={4} className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2" onFocus={(e) => e.target.style.borderColor = colors.pink} onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} />
                    </div>
                );
            default: return null;
        }
    };
    
    const tabs = [
        { id: 'appointment', label: t('calendar.appointment'), icon: <Clock className="w-4 h-4 sm:w-5 sm:h-5"/> },
        { id: 'blocked', label: t('calendar.blockOffTime'), icon: <Ban className="w-4 h-4 sm:w-5 sm:h-5"/> },
        { id: 'note', label: t('calendar.addNote'), icon: <FileText className="w-4 h-4 sm:w-5 sm:h-5"/> },
    ];

    // Format date based on language
    const formatDate = (date: Date) => {
        const language = typeof window !== 'undefined' ? localStorage.getItem('tressmee_language') || 'en' : 'en';
        const locale = language === 'fr' ? 'fr-FR' : 'en-US';
        return date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-1.5 sm:p-3 md:p-4 overflow-y-auto">
            <div className="bg-white rounded-lg sm:rounded-xl shadow-2xl w-full max-w-[92vw] sm:max-w-[85vw] md:max-w-md lg:max-w-lg transform transition-all animate-in fade-in-0 zoom-in-95 my-1 sm:my-4 max-h-[96vh] sm:max-h-[90vh] overflow-y-auto">
                <div className="p-2.5 sm:p-4 md:p-5 lg:p-6">
                    <div className="flex justify-between items-start mb-1.5 sm:mb-3 md:mb-4 gap-1.5 sm:gap-2">
                        <div className="flex-1 min-w-0">
                             <h2 className="text-sm sm:text-lg md:text-xl lg:text-2xl font-bold text-gray-900">{t('calendar.addToCalendar')}</h2>
                             <p className="text-[10px] sm:text-sm text-gray-500 mt-0.5 sm:mt-1">{formatDate(selectedDate)}</p>
                        </div>
                        <button onClick={onClose} className="p-0.5 sm:p-1.5 md:p-2 rounded-full hover:bg-gray-100 flex-shrink-0"><X className="w-3.5 h-3.5 sm:w-5 sm:h-5 md:w-6 md:h-6 text-gray-500" /></button>
                    </div>
                    
                    <div className="border-b border-gray-200 mb-1.5 sm:mb-3 md:mb-4 overflow-x-auto">
                        <nav className="-mb-px flex space-x-0.5 sm:space-x-2 md:space-x-4 min-w-max sm:min-w-0" aria-label="Tabs">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`${
                                        activeTab === tab.id
                                            ? 'text-[#FF63E9]'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    } whitespace-nowrap py-1 sm:py-2 md:py-3 px-0.5 sm:px-2 border-b-2 font-medium text-[9px] sm:text-xs md:text-sm flex items-center gap-0.5 sm:gap-1 md:gap-2`}
                                    style={activeTab === tab.id ? { borderBottomColor: colors.pink } : {}}
                                >
                                    <span className="hidden sm:inline">{tab.icon}</span>
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="px-2.5 sm:px-5 md:px-6 pb-2.5 sm:pb-5 md:pb-6">
                        {renderFormContent()}
                        
                        {/* Recurring Options */}
                        {(activeTab === 'appointment' || activeTab === 'blocked') && (
                            <div className="mt-3 sm:mt-4 md:mt-6 pt-3 sm:pt-4 md:pt-6 border-t border-gray-200">
                                <div className="flex items-center mb-2 sm:mb-3 md:mb-4">
                                    <input 
                                        type="checkbox" 
                                        id="isRecurring" 
                                        checked={isRecurring} 
                                        onChange={e => setIsRecurring(e.target.checked)} 
                                        className="h-4 w-4 border-gray-300 rounded flex-shrink-0"
                                        style={{ accentColor: colors.pink }}
                                    />
                                    <label htmlFor="isRecurring" className="ml-2 block text-xs sm:text-sm font-medium text-gray-700">
                                        {t('calendar.makeRecurringEvent')}
                                    </label>
                                </div>
                                
                                {isRecurring && (
                                    <div className="space-y-2 sm:space-y-3 md:space-y-4">
                                        <div>
                                            <label className="block text-xs sm:text-sm font-medium text-gray-700">{t('calendar.repeat')}</label>
                                            <select 
                                                value={recurringPattern} 
                                                onChange={e => setRecurringPattern(e.target.value)}
                                                className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2"
                                                onFocus={(e) => e.target.style.borderColor = colors.pink}
                                                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
                                            >
                                                <option value="daily">{t('calendar.daily')}</option>
                                                <option value="weekly">{t('calendar.weekly')}</option>
                                                <option value="monthly">{t('calendar.monthly')}</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs sm:text-sm font-medium text-gray-700">{t('calendar.endDateOptional')}</label>
                                            <input 
                                                type="date" 
                                                value={recurringEndDate} 
                                                onChange={e => setRecurringEndDate(e.target.value)}
                                                className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2"
                                                onFocus={(e) => e.target.style.borderColor = colors.pink}
                                                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="bg-gray-50 p-1.5 sm:p-3 md:p-4 flex flex-col sm:flex-row justify-end gap-1.5 sm:gap-3 rounded-b-lg sm:rounded-b-xl">
                        <button type="button" onClick={onClose} className="w-full sm:w-auto bg-gray-200 text-gray-800 font-semibold py-1 sm:py-2 px-2.5 sm:px-4 md:px-5 rounded-lg hover:bg-gray-300 transition-colors text-[10px] sm:text-sm md:text-base">{t('common.cancel')}</button>
                        <button type="submit" className="w-full sm:w-auto text-white font-semibold py-1 sm:py-2 px-2.5 sm:px-4 md:px-5 rounded-lg hover:opacity-90 transition-opacity text-[10px] sm:text-sm md:text-base" style={{ backgroundColor: colors.pink }}>
                            {activeTab === 'appointment' ? t('calendar.saveAppointment') : activeTab === 'blocked' ? t('calendar.blockTime') : t('calendar.saveNote')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddEventModal;