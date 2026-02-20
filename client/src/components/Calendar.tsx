import React, { useState, useMemo } from 'react';
import { Event, EventType } from '../pages/CalendarPage';
import { useLanguage } from '@/contexts/LanguageContext';

interface CalendarProps {
    selectedDate: Date;
    onDateSelect: (date: Date) => void;
    events: Event[];
    onAddEventClick: (date: Date) => void;
}

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const ChevronLeft: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg></Icon>;
const ChevronRight: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg></Icon>;
const Plus: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></Icon>;

const getDotColor = (type: EventType) => {
    switch (type) {
        case 'appointment': return '#ec4899'; // Pink
        case 'blocked': return '#eab308'; // Yellow
        case 'note': return '#3b82f6'; // Blue
        default: return '#9ca3af'; // Gray
    }
};

const Calendar: React.FC<CalendarProps> = ({ selectedDate, onDateSelect, events, onAddEventClick }) => {
    const { t } = useLanguage();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [animationClass, setAnimationClass] = useState('');

    const calendarGrid = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        const grid = [];
        for (let i = firstDayOfMonth; i > 0; i--) {
            grid.push({ day: daysInPrevMonth - i + 1, date: new Date(year, month - 1, daysInPrevMonth - i + 1), isCurrentMonth: false });
        }
        for (let day = 1; day <= daysInMonth; day++) {
            grid.push({ day, date: new Date(year, month, day), isCurrentMonth: true });
        }
        const gridEnd = 42 - grid.length;
        for (let day = 1; day <= gridEnd; day++) {
            grid.push({ day, date: new Date(year, month + 1, day), isCurrentMonth: false });
        }
        return grid;
    }, [currentDate]);

    const eventsByDate = useMemo(() => {
        const map = new Map<string, Event[]>();
        events.forEach(event => {
            const dateStr = event.date.toDateString();
            if (!map.has(dateStr)) {
                map.set(dateStr, []);
            }
            map.get(dateStr)!.push(event);
        });
        return map;
    }, [events]);

    const handleMonthChange = (direction: 'prev' | 'next') => {
        setAnimationClass(direction === 'next' ? 'animate-fold-out-left' : 'animate-fold-out-right');

        setTimeout(() => {
            setCurrentDate(prev => {
                const newDate = new Date(prev);
                newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1), 1);
                return newDate;
            });
            setAnimationClass(direction === 'next' ? 'animate-fold-in-right' : 'animate-fold-in-left');
        }, 150);
    };

    const goToToday = () => {
        const today = new Date();
        setCurrentDate(today);
        onDateSelect(today);
    };

    const isToday = (date: Date) => date.toDateString() === new Date().toDateString();
    const isSelected = (date: Date) => date.toDateString() === selectedDate.toDateString();
    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <div className="flex items-center gap-2">
                    <button onClick={goToToday} className="text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors">{t('common.today')}</button>
                    <button onClick={() => handleMonthChange('prev')} className="p-2 rounded-full hover:bg-gray-100"><ChevronLeft className="w-5 h-5 text-gray-600" /></button>
                    <button onClick={() => handleMonthChange('next')} className="p-2 rounded-full hover:bg-gray-100"><ChevronRight className="w-5 h-5 text-gray-600" /></button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-sm text-gray-500 font-semibold mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day}>{day}</div>)}
            </div>

            <div className="calendar-container">
                <div className={`grid grid-cols-7 gap-1 calendar-grid ${animationClass}`} onAnimationEnd={() => setAnimationClass('')}>
                    {calendarGrid.map((dayInfo, i) => {
                        const dayDateString = dayInfo.date.toDateString();
                        // Filter out cancelled appointments from calendar dots
                        const eventsForDay = (eventsByDate.get(dayDateString) || []).filter(event => {
                            // Exclude cancelled appointments from showing dots
                            if (event.type === 'appointment' &&
                                (event.status === 'cancelled_by_client' ||
                                    event.status === 'cancelled_by_pro' ||
                                    event.status === 'cancelled_by_professional')) {
                                return false;
                            }
                            return true;
                        });
                        return (
                            <div key={i} className="relative group flex justify-center items-center h-20 p-1">
                                <button
                                    onClick={() => onDateSelect(dayInfo.date)}
                                    className={`w-full h-full rounded-lg flex flex-col items-center justify-start pt-2 transition-all duration-200 relative
                                        ${!dayInfo.isCurrentMonth ? 'text-gray-400 bg-gray-50' : 'text-gray-800 bg-white'}
                                        ${isToday(dayInfo.date) ? 'bg-brand-pink text-white font-bold' : ''}
                                        ${isSelected(dayInfo.date) && !isToday(dayInfo.date) ? 'ring-2 ring-brand-pink bg-pink-50 font-bold' : ''}
                                        ${!isToday(dayInfo.date) && !isSelected(dayInfo.date) && dayInfo.isCurrentMonth ? 'hover:bg-gray-100' : ''}
                                    `}
                                >
                                    <span className="text-sm">{dayInfo.day}</span>

                                    {/* Event dots indicator */}
                                    {eventsForDay.length > 0 && (
                                        <div className="flex space-x-1 mt-1">
                                            {eventsForDay.slice(0, 4).map((event, index) => (
                                                <div
                                                    key={`dot-${event.id}-${index}`}
                                                    className="w-2 h-2 rounded-full"
                                                    style={{ backgroundColor: event.color || getDotColor(event.type) }}
                                                    title={`${event.client || event.note || event.title || 'Event'} - ${event.service || ''} - ${event.startTime || ''}${event.endTime ? ` - ${event.endTime}` : ''}`}
                                                ></div>
                                            ))}
                                            {eventsForDay.length > 4 && (
                                                <div className="w-2 h-2 rounded-full bg-gray-400" title={`+${eventsForDay.length - 4} more events`}></div>
                                            )}
                                        </div>
                                    )}
                                </button>
                                {dayInfo.isCurrentMonth && (
                                    <button
                                        onClick={() => {
                                            onDateSelect(dayInfo.date);
                                            onAddEventClick(dayInfo.date);
                                        }}
                                        className="absolute top-1 right-1 w-6 h-6 bg-brand-button text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 transform hover:scale-110"
                                        aria-label="Add event"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    );
};

export default Calendar;