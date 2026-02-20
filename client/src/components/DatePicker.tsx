import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  iconPosition?: 'left' | 'right';
}

export const DatePicker = ({ value, onChange, placeholder = 'Select a date', iconPosition = 'left' }: DatePickerProps) => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside or when search is triggered
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
      }
    };
    
    const handleCloseAllDropdowns = () => {
      setShowDatePicker(false);
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('closeAllDropdowns', handleCloseAllDropdowns);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('closeAllDropdowns', handleCloseAllDropdowns);
    };
  }, []);

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return '';
    // Parse the date string and create a local date to avoid timezone issues
    const [year, month, day] = dateString.split('-').map(Number);
    const localDate = new Date(year, month - 1, day); // month is 0-based
    return localDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateSelect = (date: Date) => {
    const formattedDate = formatLocalDate(date);
    onChange(formattedDate);
    setShowDatePicker(false);
  };

  const changeMonth = (direction: number) => {
    setCurrentMonth((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const getCalendarDates = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const lastDayOfPrevMonth = new Date(year, month, 0).getDate();

    const dates = [];
    // Add previous month's trailing dates
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      dates.push({ date: new Date(year, month - 1, lastDayOfPrevMonth - i), isCurrentMonth: false });
    }
    // Add the actual days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      dates.push({ date: new Date(year, month, i), isCurrentMonth: true });
    }
    // Add next month's leading dates to fill the grid (6 rows = 42 cells)
    const remainingCells = 42 - dates.length;
    for (let i = 1; i <= remainingCells; i++) {
      dates.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }
    return dates;
  };

  return (
    <div className="relative w-full font-sans" ref={containerRef} style={{ zIndex: showDatePicker ? 999999 : 'auto' }}>
      <div className="relative">
        <Input
          type="text"
          placeholder={placeholder}
          value={formatDisplayDate(value)}
          readOnly
          onClick={() => setShowDatePicker(!showDatePicker)}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = '#FF63E9';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 99, 233, 0.2)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = '#E5E7EB';
            e.currentTarget.style.boxShadow = 'none';
          }}
          className={`w-full h-12 px-4 ${iconPosition === 'left' ? 'pl-12 pr-4' : 'pl-4 pr-12'} bg-white border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 transition-all duration-200 cursor-pointer hover:border-gray-300`}
        />
        {iconPosition === 'left' && (
          <CalendarIcon 
            className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 cursor-pointer hover:text-gray-600 transition-colors" 
            onClick={() => setShowDatePicker(!showDatePicker)}
          />
        )}
        {iconPosition === 'right' && (
          <CalendarIcon 
            className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer hover:text-gray-600 transition-colors" 
            onClick={() => setShowDatePicker(!showDatePicker)}
          />
        )}
      </div>

      {showDatePicker && (
        <div className="absolute top-full left-0 mt-2 min-w-[320px] w-auto bg-white border border-gray-200 rounded-xl shadow-lg z-[999999]" style={{ zIndex: 999999 }}>
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between rounded-t-xl">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="text-base font-semibold text-gray-900">
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Days of Week */}
          <div className="grid grid-cols-7 gap-1 px-4 py-3">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
              <div key={day} className="text-center text-xs font-medium text-gray-700">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 px-4 pb-4">
            {getCalendarDates().map((item, index) => {
              const { date, isCurrentMonth } = item;
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const isPastDate = date < today && isCurrentMonth;
              const isSelected = value === formatLocalDate(date) && isCurrentMonth;
              const isToday = date.toDateString() === today.toDateString() && isCurrentMonth;

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => !isPastDate && isCurrentMonth && handleDateSelect(date)}
                  disabled={isPastDate || !isCurrentMonth}
                  className={`h-10 w-10 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                    !isCurrentMonth
                      ? 'text-gray-400 cursor-default'
                      : isPastDate 
                        ? 'text-gray-300 cursor-not-allowed' 
                        : isSelected
                          ? 'text-gray-900 bg-[rgba(255,99,233,0.2)]'
                          : isToday
                            ? 'text-gray-700 font-semibold hover:bg-gray-100'
                            : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};