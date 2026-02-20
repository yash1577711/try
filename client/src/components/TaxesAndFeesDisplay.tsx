import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TaxesAndFeesDisplayProps {
  stripeFee: number;
  taxes: number;
  taxRate: number;
  billingAddress?: {
    state?: string;
    country?: string;
  };
  className?: string;
}

export const TaxesAndFeesDisplay: React.FC<TaxesAndFeesDisplayProps> = ({
  stripeFee,
  taxes,
  taxRate,
  billingAddress,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const totalFeesAndTaxes = stripeFee + taxes;
  
  // Get tax rate display name
  const getTaxRateDisplay = () => {
    if (billingAddress?.state) {
      const state = billingAddress.state.toUpperCase();
      switch (state) {
        case 'ON': return '13% (Ontario HST)';
        case 'QC': return '14.975% (Quebec GST + QST)';
        case 'BC': return '12% (British Columbia GST + PST)';
        case 'AB': return '5% (Alberta GST)';
        case 'MB': return '12% (Manitoba GST + PST)';
        case 'SK': return '11% (Saskatchewan GST + PST)';
        case 'NS': return '15% (Nova Scotia HST)';
        case 'NB': return '15% (New Brunswick HST)';
        case 'NL': return '15% (Newfoundland and Labrador HST)';
        case 'PE': return '15% (Prince Edward Island HST)';
        case 'YT': return '5% (Yukon GST)';
        case 'NT': return '5% (Northwest Territories GST)';
        case 'NU': return '5% (Nunavut GST)';
        default: return `${(taxRate * 100).toFixed(2)}%`;
      }
    }
    return `${(taxRate * 100).toFixed(2)}%`;
  };

  if (totalFeesAndTaxes <= 0) {
    return null;
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Main Taxes and Other Fees Line */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-gray-700">Taxes and Other Fees</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-gray-100"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label="Show fee details"
          >
            <Info className="h-4 w-4 text-gray-500" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium">${totalFeesAndTaxes.toFixed(2)}</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-gray-100"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? "Hide details" : "Show details"}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-500" />
            )}
          </Button>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
          <div className="text-sm">
            <h4 className="font-medium text-gray-900 mb-2">Fee Breakdown</h4>
            
            {/* Stripe Processing Fee */}
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Processing fees (Stripe)</span>
              <span className="text-gray-800">${stripeFee.toFixed(2)}</span>
            </div>
            <div className="text-xs text-gray-500 ml-4">
              2.9% + $0.30 per transaction
            </div>
            
            {/* Government Taxes */}
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Government taxes</span>
              <span className="text-gray-800">${taxes.toFixed(2)}</span>
            </div>
            <div className="text-xs text-gray-500 ml-4">
              {getTaxRateDisplay()} based on your province
            </div>
            
            {/* Total */}
            <div className="border-t border-gray-200 pt-2 mt-2">
              <div className="flex justify-between items-center font-medium">
                <span className="text-gray-900">Total Fees & Taxes</span>
                <span className="text-gray-900">${totalFeesAndTaxes.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaxesAndFeesDisplay;
