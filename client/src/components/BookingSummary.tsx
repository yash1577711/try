import React from 'react';
import { calculatePaymentBreakdown, calculateDiscountedPrice, Service, Product } from '../utils/paymentCalculation';
import { useLanguage } from '../contexts/LanguageContext';
import { translateServiceName, translateVariation, translateServiceDisplayName } from '../utils/serviceTranslations';

interface BookingSummaryProps {
  services: Service[];
  products?: Product[];
  travelFee?: number;
  paymentMethod: string;
  isProPlan: boolean;
  taxRate?: number;
  loyaltyDiscount?: number;
  referralDiscount?: number;
  walletCredit?: number;
  className?: string;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  services,
  products = [],
  travelFee = 0,
  paymentMethod,
  isProPlan,
  taxRate = 0,
  loyaltyDiscount = 0,
  referralDiscount = 0,
  walletCredit = 0,
  className = ''
}) => {
  const { language } = useLanguage();
  // Calculate payment breakdown using centralized utility
  const paymentBreakdown = calculatePaymentBreakdown({
    services,
    products,
    travelFee,
    paymentMethod,
    isProPlan,
    taxRate,
    loyaltyDiscount,
    referralDiscount,
    walletCredit
  });

  const {
    serviceTotal,
    productTotal,
    baseTotal,
    baseDeposit,
    stripeFee,
    taxes,
    totalPrice,
    professionalAmount,
    commissionAmount,
    isDepositOnly,
    message,
    totalAfterDiscounts
  } = paymentBreakdown;

  return (
    <div className={`bg-gray-50 rounded-lg p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
      
      {/* Service Details */}
      <div className="space-y-3 mb-4">
        {services.map((service, index) => (
          <div key={service._id || index} className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-gray-800 font-medium">
                {translateServiceDisplayName(service.name, service.variationName, language)}
              </span>
              {service.isOnPromotion && service.promoDiscountType && service.promoDiscountValue && (
                <div className="flex items-center gap-2 text-xs mt-1">
                  <span className="text-gray-500 line-through">${service.price.toFixed(2)}</span>
                  <span className="text-green-600 font-medium">
                    {service.promoDiscountType === 'percentage' 
                      ? `${service.promoDiscountValue}% off` 
                      : `$${service.promoDiscountValue} off`}
                  </span>
                </div>
              )}
            </div>
            <span className="font-medium text-gray-900">
              ${calculateDiscountedPrice(service).toFixed(2)}
            </span>
          </div>
        ))}
        
        {/* Products */}
        {products.length > 0 && (
          <>
            {products.map((product, index) => {
              const quantity = (product as any).quantity || 1;
              const totalPrice = product.price * quantity;
              return (
                <div key={product._id || index} className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-gray-800 font-medium">{product.name}</span>
                    {quantity > 1 && (
                      <span className="text-xs text-gray-500">Quantity: {quantity}</span>
                    )}
                  </div>
                  <span className="font-medium text-gray-900">${totalPrice.toFixed(2)}</span>
                </div>
              );
            })}
          </>
        )}
        
        {/* Travel Fee */}
        {travelFee > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-gray-800 font-medium">Travel Fee</span>
            <span className="font-medium text-gray-900">${travelFee.toFixed(2)}</span>
          </div>
        )}
      </div>

      {/* Discounts */}
      {(loyaltyDiscount > 0 || referralDiscount > 0 || walletCredit > 0) && (
        <div className="border-t border-gray-200 pt-3 mb-4 space-y-2">
          {loyaltyDiscount > 0 && (
            <div className="flex justify-between items-center text-green-600">
              <span className="font-medium">Loyalty Discount</span>
              <span className="font-medium">-${loyaltyDiscount.toFixed(2)}</span>
            </div>
          )}
          {referralDiscount > 0 && paymentMethod === 'card' && (
            <div className="flex justify-between items-center text-green-600">
              <span className="font-medium">Referral Discount</span>
              <span className="font-medium">-${referralDiscount.toFixed(2)}</span>
            </div>
          )}
          {walletCredit > 0 && paymentMethod === 'card' && (
            <div className="flex justify-between items-center text-green-600">
              <span className="font-medium">Wallet Credit</span>
              <span className="font-medium">-${walletCredit.toFixed(2)}</span>
            </div>
          )}
        </div>
      )}

      {/* Subtotal (after discounts) */}
      <div className="border-t border-gray-200 pt-3 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-800 font-semibold">Subtotal</span>
          <span className="font-semibold text-gray-900">${(totalAfterDiscounts !== undefined ? totalAfterDiscounts : baseTotal).toFixed(2)}</span>
        </div>
      </div>

      {/* Payment Breakdown */}
      <div className="space-y-3 mb-4">
        {isDepositOnly ? (
          <>
            {/* Deposit Payment */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Deposit Payment</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-800">Deposit Fees:</span>
                  <span className="font-medium">${baseDeposit.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-800">Processing Fee:</span>
                  <span className="font-medium">${stripeFee.toFixed(2)}</span>
                </div>
                {taxes > 0 && (
                  <div className="flex justify-between">
                    <span className="text-blue-800">Taxes:</span>
                    <span className="font-medium">${taxes.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-blue-200 pt-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-blue-900">Total Due Now:</span>
                    <span className="text-blue-900">${totalPrice.toFixed(2)}</span>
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
                  <span className="font-semibold text-green-900">${professionalAmount.toFixed(2)}</span>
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
                  <span className="font-medium">${stripeFee.toFixed(2)}</span>
                </div>
                {taxes > 0 && (
                  <div className="flex justify-between">
                    <span className="text-green-800">Taxes:</span>
                    <span className="font-medium">${taxes.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-green-200 pt-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-green-900">Total Paid:</span>
                    <span className="text-green-900">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Payment Method Info */}
      <div className="bg-gray-100 rounded-lg p-3">
        <div className="text-sm text-gray-700">
          <strong>Payment Method:</strong> {paymentMethod === 'card' ? 'Credit/Debit Card' : paymentMethod === 'cash' ? 'Cash' : 'Interac e-Transfer'}
        </div>
        {message && (
          <div className="text-sm text-gray-600 mt-2">
            {message}
          </div>
        )}
      </div>

    </div>
  );
};

export default BookingSummary;
