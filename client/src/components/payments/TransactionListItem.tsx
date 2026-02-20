
import React, { useState } from 'react';
import { formatDateInTimezone, getBrowserTimezone } from '@/utils/timeUtils';

interface Transaction {
    id?: string;
    client?: {
        name?: string;
        avatar?: string;
    };
    service?: string;
    date?: string;
    amount?: number;
    status?: string;
    paymentMethod?: string;
    paymentMethodInfo?: {
        isCashPayment: boolean;
        isInteracPayment: boolean;
        isCardPayment: boolean;
        methodLabel: string;
    };
    breakdown?: {
        servicesTotal: number;
        productsTotal: number;
        totalBeforeCommission: number;
        platformCommission: number;
        professionalEarnings: number;
        commissionRate: number;
        clientPaidTotal: number;
        platformKeeps: number;
        professionalReceives: number;
        depositAmount?: number | null;
        taxAmount?: number | null;
        stripeFee?: number | null;
        remainingAmount?: number | null;
        isProPlan?: boolean;
        note?: string;
        originalServicePrice?: number;
        discountedServicePrice?: number;
        promotionApplied?: boolean;
        promotionDetails?: {
            discountType?: 'percentage' | 'fixed';
            discountValue?: number;
            description?: string | null;
        } | null;
    };
}

interface TransactionListItemProps {
    transaction: Transaction;
}

const TransactionListItem: React.FC<TransactionListItemProps> = ({ transaction }) => {
    const [showBreakdown, setShowBreakdown] = useState(false);

    // Helper to determine payment method reliably
    const isCardPayment = () => {
        if (transaction.paymentMethod === 'card') return true;
        if (transaction.paymentMethod === 'cash' || transaction.paymentMethod === 'interac') return false;
        // Fallback to paymentMethodInfo if paymentMethod is not set correctly
        if (transaction.paymentMethodInfo?.isCardPayment) return true;
        if (transaction.paymentMethodInfo?.isCashPayment || transaction.paymentMethodInfo?.isInteracPayment) return false;
        // Default to card if unsure
        return true;
    };

    const isCard = isCardPayment();

    // Backend now returns total earnings in transaction.amount
    // This includes: platform transfer + direct client payment (for cash/interac)
    const totalEarnings = transaction.amount || 0;
    
    // Get platform transfer and remaining amount for breakdown display
    const platformTransfer = transaction.breakdown?.platformTransfer || 0;
    const remainingAmount = transaction.breakdown?.remainingAmount || 0;

    const getStatusClasses = (status: Transaction['status']) => {
        const statusLower = status?.toLowerCase();
        switch (statusLower) {
            case 'paid':
            case 'released':
            case 'completed':
                return 'bg-green-100 text-green-800';
            case 'available_for_payout':
            case 'processing':
                return 'bg-blue-100 text-blue-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'failed':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };
    
    const getStatusLabel = (status: Transaction['status']) => {
        const statusLower = status?.toLowerCase();
        if (statusLower === 'available_for_payout') {
            return 'Available for Payout';
        }
        if (statusLower === 'processing') {
            return 'Processing';
        }
        return status || 'Pending';
    };
    
    const getPaymentMethodIcon = () => {
        if (transaction.paymentMethodInfo?.isCashPayment) {
            return <span className="text-green-600">💵</span>;
        } else if (transaction.paymentMethodInfo?.isInteracPayment) {
            return <span className="text-blue-600">📱</span>;
        } else if (transaction.paymentMethodInfo?.isCardPayment) {
            return <span className="text-purple-600">💳</span>;
        }
        return <span className="text-gray-600">💳</span>;
    };

    return (
        <div className="p-4 sm:p-5 hover:bg-gray-50 transition-colors duration-200">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Client & Service Info */}
                <div className="md:col-span-5 flex items-center gap-4">
                    <img 
                        src={transaction.client?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(transaction.client?.name || 'Unknown')}&background=random`} 
                        alt={transaction.client?.name || 'Unknown Client'} 
                        className="w-11 h-11 rounded-full object-cover" 
                    />
                    <div>
                        <p className="font-bold text-gray-900">{transaction.client?.name || 'Unknown Client'}</p>
                        <p className="text-sm text-gray-500">{transaction.service || 'Unknown Service'}</p>
                    </div>
                </div>

                {/* Payment Method */}
                <div className="md:col-span-2 text-left md:text-center">
                    <div className="flex items-center gap-2">
                        {getPaymentMethodIcon()}
                        <span className="text-sm text-gray-600">{transaction.paymentMethodInfo?.methodLabel || 'Card'}</span>
                    </div>
                </div>

                {/* Date */}
                <div className="md:col-span-2 text-left md:text-center">
                    <p className="text-sm text-gray-500">{formatDateInTimezone(new Date(transaction.date || new Date()), getBrowserTimezone(), { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
                
                {/* Amount - Show total professional earnings */}
                <div className="md:col-span-2 text-left md:text-right">
                    <p className="font-semibold text-gray-800 text-base">${totalEarnings.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">Your earnings</p>
                </div>

                {/* Status & Breakdown Toggle */}
                <div className="md:col-span-1 flex flex-col items-start md:items-end gap-1">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${getStatusClasses(transaction.status || 'pending')}`}>
                        {getStatusLabel(transaction.status || 'pending')}
                    </span>
                    {transaction.breakdown && (
                        <button
                            onClick={() => setShowBreakdown(!showBreakdown)}
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap"
                        >
                            {showBreakdown ? 'Hide' : 'Details'}
                        </button>
                    )}
                </div>
            </div>

            {/* Detailed Breakdown */}
            {showBreakdown && transaction.breakdown && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Payment Breakdown</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Service Amount:</span>
                                <div className="text-right">
                                    {transaction.breakdown.promotionApplied && 
                                     transaction.breakdown.originalServicePrice && 
                                     transaction.breakdown.originalServicePrice > transaction.breakdown.discountedServicePrice ? (
                                        <div>
                                            <span className="text-gray-400 line-through mr-2">
                                                ${transaction.breakdown.originalServicePrice.toFixed(2)}
                                            </span>
                                            <span className="font-medium text-green-600">
                                                ${transaction.breakdown.discountedServicePrice.toFixed(2)}
                                            </span>
                                            {transaction.breakdown.promotionDetails && (
                                                <div className="text-xs text-green-600 mt-0.5 font-semibold">
                                                    {transaction.breakdown.promotionDetails.discountType === 'percentage' 
                                                        ? `${transaction.breakdown.promotionDetails.discountValue}% off`
                                                        : `$${transaction.breakdown.promotionDetails.discountValue} off`}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <span className="font-medium">${transaction.breakdown.servicesTotal.toFixed(2)}</span>
                                    )}
                                </div>
                            </div>
                            {transaction.breakdown.productsTotal > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Products Amount:</span>
                                    <span className="font-medium">${transaction.breakdown.productsTotal.toFixed(2)}</span>
                                </div>
                            )}
                            {(transaction.breakdown.travelFee || 0) > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Travel Fee:</span>
                                    <span className="font-medium">${(transaction.breakdown.travelFee || 0).toFixed(2)}</span>
                                </div>
                            )}
                            {isCard ? (
                                <div className="flex justify-between border-t pt-2">
                                    <span className="text-gray-600 font-medium">Client Paid Total:</span>
                                    <span className="font-bold text-green-600">${transaction.breakdown.clientPaidTotal.toFixed(2)}</span>
                                </div>
                            ) : (
                                <>
                                    {transaction.breakdown.depositAmount !== null && transaction.breakdown.depositAmount !== undefined && (
                                        <div className="flex justify-between border-t pt-2 mt-2">
                                            <span className="text-gray-600 font-medium">Deposit (Client Paid Online):</span>
                                            <span className="font-bold text-blue-600">${transaction.breakdown.depositAmount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Remaining (Client Pays Direct):</span>
                                        <span className={`font-medium ${(transaction.breakdown.remainingAmount || 0) > 0 ? 'text-orange-600' : 'text-gray-500'}`}>
                                            ${(transaction.breakdown.remainingAmount || 0).toFixed(2)}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="space-y-2">
                            {isCard ? (
                                <>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Platform Commission:</span>
                                        <span className="font-medium text-red-600">-${transaction.breakdown.platformKeeps.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Commission Rate:</span>
                                        <span className="font-medium">{(transaction.breakdown.commissionRate * 100).toFixed(1)}%</span>
                                    </div>
                                    <div className="flex justify-between border-t-2 border-green-200 pt-2 mt-2 bg-green-50 -mx-4 px-4 py-2 rounded-b">
                                        <span className="text-gray-800 font-bold">Total Earnings:</span>
                                        <span className="font-bold text-green-700 text-lg">${totalEarnings.toFixed(2)}</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {transaction.breakdown.isProPlan ? (
                                        <>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Platform Commission:</span>
                                                <span className="font-medium text-green-600">
                                                    ${transaction.breakdown.platformCommission > 0 
                                                        ? transaction.breakdown.platformCommission.toFixed(2) 
                                                        : '0.00'}
                                                </span>
                                            </div>
                                            {transaction.breakdown.platformCommission > 0 && (
                                                <div className="flex justify-between text-xs text-gray-500">
                                                    <span>(10% of travel fee)</span>
                                                    <span>Travel commission</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Plan Type:</span>
                                                <span className="font-medium">pro Plan</span>
                                            </div>
                                            <div className="flex justify-between border-t pt-2">
                                                <span className="text-gray-600 font-medium">Platform Transfer:</span>
                                                <span className="font-bold text-green-600">${platformTransfer.toFixed(2)}</span>
                                            </div>
                                            {remainingAmount > 0 && (
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600">+ Direct from Client:</span>
                                                    <span className="font-medium text-orange-600">${remainingAmount.toFixed(2)}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between border-t-2 border-green-200 pt-2 mt-2 bg-green-50 -mx-4 px-4 py-2 rounded-b">
                                                <span className="text-gray-800 font-bold">Total Earnings:</span>
                                                <span className="font-bold text-green-700 text-lg">${totalEarnings.toFixed(2)}</span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Platform Commission:</span>
                                                <span className="font-medium text-red-600">-${transaction.breakdown.platformKeeps.toFixed(2)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Commission Rate:</span>
                                                <span className="font-medium">{(transaction.breakdown.commissionRate * 100).toFixed(1)}%</span>
                                            </div>
                                            <div className="flex justify-between border-t pt-2">
                                                <span className="text-gray-600 font-medium">Platform Transfer:</span>
                                                <span className="font-bold text-green-600">${platformTransfer.toFixed(2)}</span>
                                            </div>
                                            {remainingAmount > 0 && (
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600">+ Direct from Client:</span>
                                                    <span className="font-medium text-orange-600">${remainingAmount.toFixed(2)}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between border-t-2 border-green-200 pt-2 mt-2 bg-green-50 -mx-4 px-4 py-2 rounded-b">
                                                <span className="text-gray-800 font-bold">Total Earnings:</span>
                                                <span className="font-bold text-green-700 text-lg">${totalEarnings.toFixed(2)}</span>
                                            </div>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                    {!isCard && (
                        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-xs text-blue-700">
                                💡 <strong>Cash/Interac Payment:</strong> {transaction.breakdown?.isProPlan 
                                    ? 'pro Plan - You receive full deposit from platform on confirmation. Client pays remaining amount directly to you.'
                                    : 'Free Plan - You receive deposit minus commission from platform on confirmation. Client pays remaining amount directly to you.'}
                            </p>
                        </div>
                    )}
                    {transaction.breakdown?.note && (
                        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                            {transaction.breakdown.note}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default TransactionListItem;

