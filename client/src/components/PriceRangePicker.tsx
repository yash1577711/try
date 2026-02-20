import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { ChevronDown } from 'lucide-react';

// Define the price ranges as a constant
const priceRanges = [
  { id: '0-100', label: '0 - 100 CAD', value: '0-100' },
  { id: '100-200', label: '100 - 200 CAD', value: '100-200' },
  { id: '200-300', label: '200 - 300 CAD', value: '200-300' },
  { id: '300-400', label: '300 - 400 CAD', value: '300-400' },
  { id: '400-500', label: '400 - 500 CAD', value: '400-500' },
  { id: '500+', label: '500+ CAD', value: '500+' },
];

interface PriceRangePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const PriceRangePicker = ({
  value,
  onChange,
  placeholder = 'Select a price',
}: PriceRangePickerProps) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside or when search is triggered
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    
    const handleCloseAllDropdowns = () => {
      setShowDropdown(false);
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('closeAllDropdowns', handleCloseAllDropdowns);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('closeAllDropdowns', handleCloseAllDropdowns);
    };
  }, []);

  const handleSelectRange = (rangeValue: string) => {
    onChange(rangeValue);
    setShowDropdown(false);
  };

  // Find the label for the currently selected value to display in the input
  const displayLabel = priceRanges.find((range) => range.value === value)?.label || '';

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="relative">
        <Input
          type="text"
          placeholder={placeholder}
          value={displayLabel}
          readOnly
          onClick={() => setShowDropdown(!showDropdown)}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = '#FF63E9';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 99, 233, 0.2)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = '#E5E7EB';
            e.currentTarget.style.boxShadow = 'none';
          }}
          className="w-full h-12 pl-4 pr-10 bg-white border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 transition-all duration-200 hover:border-gray-300 cursor-pointer"
        />
        <ChevronDown
          className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
        />
      </div>

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-[100] max-h-80 overflow-y-auto">
          <ul>
            {priceRanges.map((range) => (
              <li
                key={range.id}
                onClick={() => handleSelectRange(range.value)}
                className="px-4 py-3 hover:bg-pink-50 cursor-pointer text-sm text-gray-800 border-b border-gray-100 last:border-b-0"
              >
                <div className="font-medium">{range.label}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};