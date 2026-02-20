import React from 'react';
import { Transaction } from '../api/transactionApi';
import { CheckCircle, CreditCard, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { formatDateTimeInTimezone } from '../utils/timeUtils';

interface TransactionSummaryProps {
  transaction: Transaction;
  className?: string;
  discountedServiceTotal?: number; // optional UI override when promos apply
  originalServiceTotal?: number; // optional UI original total for strike-through
}

export const TransactionSummary: React.FC<TransactionSummaryProps> = ({
  transaction,
  className = '',
  discountedServiceTotal,
  originalServiceTotal
}) => {
  // Debug logging

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'processing':
        return <TrendingUp className="w-5 h-5 text-blue-500" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <CreditCard className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50';
      case 'processing':
        return 'text-blue-600 bg-blue-50';
      case 'failed':
        return 'text-red-600 bg-red-50';
      case 'cancelled':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'card':
        return <CreditCard className="w-4 h-4" />;
      case 'interac':
        return <DollarSign className="w-4 h-4" />;
      case 'cash':
        return <DollarSign className="w-4 h-4" />;
      default:
        return <CreditCard className="w-4 h-4" />;
    }
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 shadow-sm ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {getStatusIcon(transaction.status)}
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Transaction Details</h3>
              <p className="text-sm text-gray-500">ID: {transaction.transactionId}</p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(transaction.status || 'pending')}`}>
            {(transaction.status || 'pending').charAt(0).toUpperCase() + (transaction.status || 'pending').slice(1)}
          </div>
        </div>
      </div>

      {/* Transaction Info */}
      <div className="px-6 py-4 space-y-4">
        {/* Payment Method */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getPaymentMethodIcon(transaction.paymentMethod || 'card')}
            <span className="text-sm font-medium text-gray-700">Payment Method</span>
          </div>
          <span className="text-sm text-gray-900 capitalize">
            {(transaction.paymentMethod || 'card') === 'stripe_transfer' ? 'Card' : (transaction.paymentMethod || 'card')}
          </span>
        </div>

      </div>

      {/* Financial Breakdown */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Payment Breakdown</h4>
        
        {/* Service Details */}
        <div className="space-y-2 mb-4">
          {/* Service Amount */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Service Amount</span>
            <span className="font-medium text-right">
              {(() => {
                const original = typeof originalServiceTotal === 'number'
                  ? originalServiceTotal
                  : parseFloat(transaction.formattedAmounts?.serviceAmount || '0');
                const discounted = typeof discountedServiceTotal === 'number'
                  ? discountedServiceTotal
                  : original;
                const showOriginal = original > discounted;
                return (
                  <>
                    {showOriginal && (
                      <span className="text-gray-500 line-through mr-2">${original.toFixed(2)}</span>
                    )}
                    <span>${discounted.toFixed(2)}</span>
                  </>
                );
              })()}
            </span>
          </div>

          {/* Product Amount */}
          {parseFloat(transaction.formattedAmounts?.productAmount || '0') > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Products</span>
              <span className="font-medium">${transaction.formattedAmounts?.productAmount || '0.00'}</span>
            </div>
          )}

          {/* Travel Fee */}
          {parseFloat(transaction.formattedAmounts?.travelFee || '0') > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Travel Fee</span>
              <span className="font-medium">${transaction.formattedAmounts?.travelFee || '0.00'}</span>
            </div>
          )}

          {/* Subtotal */}
          <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
            <span className="text-gray-700 font-medium">Subtotal</span>
            <span className="font-medium">${(() => {
              const service = typeof discountedServiceTotal === 'number' ? discountedServiceTotal : parseFloat(transaction.formattedAmounts?.serviceAmount || '0');
              const product = parseFloat(transaction.formattedAmounts?.productAmount || '0');
              const travel = parseFloat(transaction.formattedAmounts?.travelFee || '0');
              return (service + product + travel).toFixed(2);
            })()}</span>
          </div>
        </div>

        {/* Discounts Section */}
        {(() => {
          const metadata: any = transaction.metadata || {};
          const loyaltyDiscount = parseFloat(metadata.loyaltyDiscount || '0');
          const referralDiscount = parseFloat(metadata.referralDiscount || '0');
          const walletCredit = parseFloat(metadata.walletCredit || '0');
          
          // Debug logging
          if (referralDiscount > 0 || loyaltyDiscount > 0 || walletCredit > 0) {
            console.log('💰 TransactionSummary - Discounts found:', {
              referralDiscount,
              loyaltyDiscount,
              walletCredit,
              metadata
            });
          }
          
          if (loyaltyDiscount > 0 || referralDiscount > 0 || walletCredit > 0) {
            return (
              <div className="space-y-2 mb-4 pt-2 border-t border-gray-200">
                {loyaltyDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Rewards Discount</span>
                    <span className="font-medium text-green-600">-${loyaltyDiscount.toFixed(2)}</span>
                  </div>
                )}
                {referralDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Referral Discount</span>
                    <span className="font-medium text-green-600">-${referralDiscount.toFixed(2)}</span>
                  </div>
                )}
                {walletCredit > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Wallet Credit</span>
                    <span className="font-medium text-green-600">-${walletCredit.toFixed(2)}</span>
                  </div>
                )}
              </div>
            );
          }
          return null;
        })()}

        {/* Payment Details - Match BookingSummary format */}
        {(transaction.metadata?.isDepositOnly || false) ? (
          <>
            {/* Deposit Payment */}
            <div className="bg-blue-50 rounded-lg p-4 mb-3">
              <h4 className="font-semibold text-blue-900 mb-2">Deposit Payment</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-800">Deposit Amount:</span>
                  <span className="font-medium">${transaction.formattedAmounts?.depositBase || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-800">Processing Fee:</span>
                  <span className="font-medium">${transaction.formattedAmounts?.stripeFee || '0.00'}</span>
                </div>
                {parseFloat(transaction.formattedAmounts?.tax || '0') > 0 && (
                  <div className="flex justify-between">
                    <span className="text-blue-800">Taxes:</span>
                    <span className="font-medium">${transaction.formattedAmounts?.tax || '0.00'}</span>
                  </div>
                )}
                <div className="border-t border-blue-200 pt-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-blue-900">Total Paid Now:</span>
                    <span className="text-blue-900">${transaction.formattedAmounts?.total || '0.00'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Remaining Balance */}
            <div className="bg-green-50 rounded-lg p-4">
              <h4 className="font-semibold text-green-900 mb-2">Remaining Balance</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-800">Pay directly to professional:</span>
                  <span className="font-semibold text-green-900">${transaction.formattedAmounts?.professionalAmount || '0.00'}</span>
                </div>
                <div className="text-xs text-green-700">
                  This amount will be paid directly to the professional (cash, Interac, etc.)
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Full Payment */}
            <div className="bg-green-50 rounded-lg p-4">
              <h4 className="font-semibold text-green-900 mb-2">Full Payment</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-800">Processing Fee:</span>
                  <span className="font-medium">${transaction.formattedAmounts?.stripeFee || '0.00'}</span>
                </div>
                {parseFloat(transaction.formattedAmounts?.tax || '0') > 0 && (
                  <div className="flex justify-between">
                    <span className="text-green-800">Taxes:</span>
                    <span className="font-medium">${transaction.formattedAmounts?.tax || '0.00'}</span>
                  </div>
                )}
                <div className="border-t border-green-200 pt-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-green-900">Total Paid:</span>
                    <span className="text-green-900">${transaction.formattedAmounts?.total || '0.00'}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Timestamps */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">Transaction Timeline</h4>
        <div className="space-y-1 text-xs text-gray-600">
          <div>Initiated: {formatDateTimeInTimezone(transaction.timestamps?.initiated || new Date())}</div>
          {transaction.timestamps?.processed && (
            <div>Processed: {formatDateTimeInTimezone(transaction.timestamps.processed)}</div>
          )}
          {transaction.timestamps?.completed && (
            <div>Completed: {formatDateTimeInTimezone(transaction.timestamps.completed)}</div>
          )}
        </div>
      </div>
    </div>
  );
};
