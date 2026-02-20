import React, { useState, useEffect, useRef } from 'react';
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

interface EditEventModalProps {
  event: Event;
  onClose: () => void;
  onSave: (updatedEvent: Event) => void;
  onDelete?: (eventId: string) => void;
}

const EditEventModal: React.FC<EditEventModalProps> = ({ event, onClose, onSave, onDelete }) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const { t } = useLanguage();
    
    // Debug: Log the event data
    
    // Helper function to format time for TimeSelect (HH:MM format)
    const formatTimeForInput = (timeValue: any) => {
        if (!timeValue) return '09:00';
        
        let date: Date;
        if (typeof timeValue === 'string') {
            date = new Date(timeValue);
        } else if (timeValue instanceof Date) {
            date = timeValue;
        } else {
            return '09:00';
        }
        
        // Format as HH:MM for TimeSelect
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const formatted = `${hours}:${minutes}`;
        return formatted;
    };
    
    // Initialize form data based on event type
    const [appointmentData, setAppointmentData] = useState({ 
        client: event.clientName || '', 
        service: event.service || '', 
        startTime: formatTimeForInput(event.originalStartTime || event.startTime), 
        endTime: formatTimeForInput(event.originalEndTime || event.endTime),
        notes: event.notes || ''
    });
    
    const [blockData, setBlockData] = useState({ 
        title: event.title || '', 
        startTime: formatTimeForInput(event.originalStartTime || event.startTime), 
        endTime: formatTimeForInput(event.originalEndTime || event.endTime),
        isAllDay: event.isAllDay || false,
        notes: event.notes || ''
    });
    
    const [noteData, setNoteData] = useState({ 
        note: event.note || '' 
    });

    // Mutation for updating calendar events
    const updateEventMutation = useMutation({
        mutationFn: (eventData) => calendarApi.updateEvent(event.id, eventData),
        onSuccess: (data) => {
            // Invalidate both calendar events and appointments queries
            queryClient.invalidateQueries({ queryKey: ['calendarEvents'] });
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            toast({ title: "Success", description: "Event updated successfully." });
            onSave(data.data);
            onClose();
        },
        onError: (error) => {
            toast({ 
                title: "Error", 
                description: error.response?.data?.message || t('notifications.failedToUpdateEvent'), 
                variant: "destructive" 
            });
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let eventData: any = {
            type: event.type,
            notes: ''
        };

        switch (event.type) {
            case 'appointment': {
                if (!appointmentData.client || !appointmentData.service) {
                    toast({ title: "Error", description: "Client name and service are required.", variant: "destructive" });
                    return;
                }
                
                const [startHours, startMinutes] = appointmentData.startTime.split(':').map(Number);
                const [endHours, endMinutes] = appointmentData.endTime.split(':').map(Number);
                
                // Use originalStartTime date if available, otherwise use event.date
                const baseDate = event.originalStartTime ? new Date(event.originalStartTime) : new Date(event.date);
                const startDate = new Date(baseDate);
                startDate.setHours(startHours, startMinutes, 0, 0);
                
                const endDate = new Date(baseDate);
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
            }
                
            case 'blocked': {
                if (!blockData.startTime || !blockData.endTime) {
                    toast({ title: "Error", description: "Start time and end time are required.", variant: "destructive" });
                    return;
                }
                
                const [blockStartHours, blockStartMinutes] = blockData.startTime.split(':').map(Number);
                const [blockEndHours, blockEndMinutes] = blockData.endTime.split(':').map(Number);
                
                // Use originalStartTime date if available, otherwise use event.date
                const baseDate = event.originalStartTime ? new Date(event.originalStartTime) : new Date(event.date);
                const blockStartDate = new Date(baseDate);
                blockStartDate.setHours(blockStartHours, blockStartMinutes, 0, 0);
                
                const blockEndDate = new Date(baseDate);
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
            }
                
            case 'note': {
                if (!noteData.note.trim()) {
                    toast({ title: "Error", description: "Note content is required.", variant: "destructive" });
                    return;
                }
                
                eventData = {
                    ...eventData,
                    note: noteData.note.trim()
                };
                break;
            }
                
            default:
                return;
        }
        
        updateEventMutation.mutate(eventData);
    };

    const renderFormContent = () => {
        switch (event.type) {
            case 'appointment':
                return (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">Client Name</label>
                            <input 
                                type="text" 
                                value={appointmentData.client} 
                                onChange={e => setAppointmentData({...appointmentData, client: e.target.value})} 
                                required 
                                className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2" 
                                style={{ '--tw-ring-color': colors.pink } as React.CSSProperties & { '--tw-ring-color'?: string }}
                                onFocus={(e) => { e.target.style.borderColor = colors.pink; e.target.style.setProperty('--tw-ring-color', colors.pink); }} 
                                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} 
                            />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">Service</label>
                            <input 
                                type="text" 
                                value={appointmentData.service} 
                                onChange={e => setAppointmentData({...appointmentData, service: e.target.value})} 
                                required 
                                className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2"
                                onFocus={(e) => e.target.style.borderColor = colors.pink} 
                                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} 
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Start Time</label>
                                <TimeSelect 
                                    value={appointmentData.startTime} 
                                    onChange={(value) => setAppointmentData({...appointmentData, startTime: value})}
                                    placeholder="Select start time"
                                />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">End Time</label>
                                <TimeSelect 
                                    value={appointmentData.endTime} 
                                    onChange={(value) => setAppointmentData({...appointmentData, endTime: value})}
                                    placeholder="Select end time"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">Notes (Optional)</label>
                            <textarea 
                                value={appointmentData.notes} 
                                onChange={e => setAppointmentData({...appointmentData, notes: e.target.value})} 
                                rows={3} 
                                className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2"
                                onFocus={(e) => e.target.style.borderColor = colors.pink} 
                                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} 
                            />
                        </div>
                    </div>
                );
            case 'blocked':
                return (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">Title (Optional)</label>
                            <input 
                                type="text" 
                                value={blockData.title} 
                                onChange={e => setBlockData({...blockData, title: e.target.value})} 
                                placeholder="e.g., Lunch Break" 
                                className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2"
                                onFocus={(e) => e.target.style.borderColor = colors.pink} 
                                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} 
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                           <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Start Time</label>
                                <TimeSelect 
                                    value={blockData.startTime} 
                                    onChange={(value) => setBlockData({...blockData, startTime: value})}
                                    placeholder="Select start time"
                                />
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">End Time</label>
                                <TimeSelect 
                                    value={blockData.endTime} 
                                    onChange={(value) => setBlockData({...blockData, endTime: value})}
                                    placeholder="Select end time"
                                />
                            </div>
                        </div>
                        <div className="flex items-center">
                            <input 
                                type="checkbox" 
                                id="isAllDay" 
                                checked={blockData.isAllDay} 
                                onChange={e => setBlockData({...blockData, isAllDay: e.target.checked})} 
                                className="h-4 w-4 border-gray-300 rounded flex-shrink-0"
                                style={{ accentColor: colors.pink }}
                            />
                            <label htmlFor="isAllDay" className="ml-2 block text-xs sm:text-sm text-gray-700">All Day</label>
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700">Notes (Optional)</label>
                            <textarea 
                                value={blockData.notes} 
                                onChange={e => setBlockData({...blockData, notes: e.target.value})} 
                                rows={3} 
                                className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2"
                                onFocus={(e) => e.target.style.borderColor = colors.pink} 
                                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} 
                            />
                        </div>
                    </div>
                );
            case 'note':
                 return (
                    <div>
                        <label className="block text-xs sm:text-sm font-medium text-gray-700">Note for the day</label>
                        <textarea 
                            value={noteData.note} 
                            onChange={e => setNoteData({note: e.target.value})} 
                            required 
                            rows={4} 
                            className="mt-1 block w-full px-2 sm:px-3 py-1.5 sm:py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2"
                            onFocus={(e) => e.target.style.borderColor = colors.pink} 
                            onBlur={(e) => e.target.style.borderColor = '#D1D5DB'} 
                        />
                    </div>
                );
            default: return null;
        }
    };
    
    const getEventTypeLabel = () => {
        switch (event.type) {
            case 'appointment': return 'Appointment';
            case 'blocked': return 'Block Off Time';
            case 'note': return 'Note';
            default: return 'Event';
        }
    };

    const getEventTypeIcon = () => {
        switch (event.type) {
            case 'appointment': return <Clock className="w-5 h-5"/>;
            case 'blocked': return <Ban className="w-5 h-5"/>;
            case 'note': return <FileText className="w-5 h-5"/>;
            default: return <Clock className="w-5 h-5"/>;
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-[95vw] sm:max-w-lg md:max-w-xl transform transition-all animate-in fade-in-0 zoom-in-95 my-4">
                <div className="p-4 sm:p-5 md:p-6">
                    <div className="flex justify-between items-start mb-3 sm:mb-4 gap-2">
                        <div className="flex-1 min-w-0">
                             <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Edit {getEventTypeLabel()}</h2>
                             <p className="text-xs sm:text-sm text-gray-500 mt-1">{event.date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                        </div>
                        <button onClick={onClose} className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 flex-shrink-0">
                            <X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500" />
                        </button>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3 sm:mb-4 p-2 sm:p-3 bg-gray-50 rounded-lg">
                        {getEventTypeIcon()}
                        <span className="text-xs sm:text-sm font-medium text-gray-700">{getEventTypeLabel()}</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="px-4 sm:px-5 md:px-6 pb-4 sm:pb-5 md:pb-6">
                        <div className="space-y-3 sm:space-y-4">
                            {renderFormContent()}
                        </div>
                    </div>
                    <div className="bg-gray-50 p-3 sm:p-4 flex flex-col sm:flex-row justify-between gap-2 sm:gap-3 rounded-b-xl sm:rounded-b-2xl">
                        <div className="flex gap-2 sm:gap-3">
                            {onDelete && (
                                <button 
                                    type="button" 
                                    onClick={() => {
                                        if (window.confirm(t('notifications.deleteEventConfirm'))) {
                                            onDelete(event.id);
                                            onClose();
                                        }
                                    }} 
                                    className="bg-red-500 text-white font-semibold py-2 sm:py-2 px-4 sm:px-5 rounded-lg hover:bg-red-600 transition-colors text-sm sm:text-base"
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                        <div className="flex gap-2 sm:gap-3">
                            <button 
                                type="button" 
                                onClick={onClose} 
                                className="bg-gray-200 text-gray-800 font-semibold py-2 sm:py-2 px-4 sm:px-5 rounded-lg hover:bg-gray-300 transition-colors text-sm sm:text-base"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                className="text-white font-semibold py-2 sm:py-2 px-4 sm:px-5 rounded-lg hover:opacity-90 transition-opacity text-sm sm:text-base"
                                style={{ backgroundColor: colors.pink }}
                                disabled={updateEventMutation.isPending}
                            >
                                {updateEventMutation.isPending ? 'Updating...' : 'Update Event'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditEventModal;
