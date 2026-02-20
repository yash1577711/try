import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import apiClient from '../api/apiClient';

interface ReportIssueDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  professionalName: string;
  onSubmitted: () => void;
}

const ReportIssueDialog: React.FC<ReportIssueDialogProps> = ({
  isOpen,
  onClose,
  bookingId,
  professionalName,
  onSubmitted
}) => {
  const [issueCategory, setIssueCategory] = useState<string>('');
  const [issueDescription, setIssueDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const issueCategories = [
    'Service Quality',
    'Professional Behavior',
    'Pricing Issue',
    'Scheduling Problem',
    'Other'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!issueCategory) {
      setError('Please select an issue category');
      return;
    }
    
    if (!issueDescription.trim()) {
      setError('Please describe the issue');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await apiClient.post(`/bookings/${bookingId}/report-issue`, {
        category: issueCategory,
        description: issueDescription
      });
      
      onSubmitted();
      onClose();
      // Reset form
      setIssueCategory('');
      setIssueDescription('');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to submit issue report. Please try again.';
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-xl shadow-lg max-w-[95vw] sm:max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-2">
          Report An Issue
        </h2>
        
        {/* Instructional Text */}
        <p className="text-sm sm:text-base text-gray-700 text-center mb-4 sm:mb-6">
          Please describe the issue you faced during this service.
        </p>

        {/* Error message */}
        {error && (
          <div className="p-2 sm:p-3 bg-red-50 border border-red-200 rounded-lg mb-3 sm:mb-4" style={{ borderWidth: '1px' }}>
            <p className="text-red-800 text-xs sm:text-sm">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
          {/* Issue Category Field */}
          <div>
            <label className="block text-sm sm:text-base font-semibold text-gray-900 mb-1.5 sm:mb-2">
              Issue Category
            </label>
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full px-3 py-2 text-left bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FF63E9] focus:border-transparent flex items-center justify-between text-sm sm:text-base"
                style={{ borderWidth: '1px' }}
              >
                <span className={issueCategory ? 'text-gray-900' : 'text-gray-400'}>
                  {issueCategory || 'Select an Issue'}
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isDropdownOpen ? 'transform rotate-180' : ''}`} />
              </button>
              {isDropdownOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg" style={{ borderWidth: '1px' }}>
                  {issueCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        setIssueCategory(category);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left text-gray-900 hover:bg-gray-100 first:rounded-t-md last:rounded-b-md text-sm sm:text-base"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Describe the Issue Field */}
          <div>
            <label className="block text-sm sm:text-base font-semibold text-gray-900 mb-1.5 sm:mb-2">
              Describe the Issue
            </label>
            <textarea
              value={issueDescription}
              onChange={(e) => setIssueDescription(e.target.value)}
              placeholder="Write your problem here..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#FF63E9] focus:border-transparent resize-none text-sm sm:text-base"
              style={{ borderWidth: '1px' }}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 sm:py-2 text-[#FF63E9] font-medium bg-white border border-[#FF63E9] rounded-lg hover:bg-gray-50 transition-colors text-sm sm:text-base"
              style={{ borderWidth: '1px' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 sm:py-2 text-white font-medium bg-[#FF63E9] rounded-lg hover:bg-[#FF63E9]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportIssueDialog;

