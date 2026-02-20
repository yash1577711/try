import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQueryClient } from '@tanstack/react-query';
import TransactionListItem from '../components/payments/TransactionListItem.tsx';
import { useToast } from '../contexts/ToastContext';
import { useLanguage } from '../contexts/LanguageContext';
import Loader from '../components/Loader';
import { colors } from '@/lib/colors';
// @ts-ignore
import subscriptionApi from '../api/subscriptionApi';
// @ts-ignore
import paymentsApi from '../api/paymentsApi';

// Enhanced type definitions for unified transaction display
interface UnifiedTransaction {
    // Core transaction fields
    transactionId?: string;
    _id?: string;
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
        travelFee?: number;
        platformCommission: number;
        professionalEarnings: number;
        commissionRate: number;
        clientPaidTotal: number;
        platformKeeps: number;
        professionalReceives: number;
        depositAmount?: number | null;
        remainingAmount?: number | null;
        taxAmount?: number | null;
        stripeFee?: number | null;
        isProPlan?: boolean;
        note?: string | null;
    };
    // Additional fields for compatibility
    booking?: any;
    professional?: any;
    type?: string;
    amounts?: any;
    formattedAmounts?: any;
    stripe?: any;
    metadata?: any;
    timestamps?: any;
    notes?: string;
    createdAt?: string;
    updatedAt?: string;
}

interface EnhancedSummary {
    totalEarnings: number;
    withdrawableAmount: number;
    availableForPayout?: number; // Funds available in company account (waiting for Stripe Connect)
    totalTransactions: number;
    paidTransactions: number;
    pendingTransactions: number;
    averageTransactionValue: number;
    totalPlatformCommission: number;
    commissionRate: number;
    earningsByMethod: {
        cash: number;
        interac: number;
        card: number;
    };
    // New fields for comprehensive financial overview
    totalClientPayments: number;
    totalPlatformRevenue: number;
    totalProfessionalEarnings: number;
    totalServiceAmount: number;
    totalTravelFees: number;
    totalTaxes: number;
    totalStripeFees: number;
    // Commission breakdowns
    totalServiceCommission: number;
    totalTravelCommission: number;
}

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const DollarSign: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></Icon>;
const Clock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg></Icon>;
const TrendingUp: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg></Icon>;
const CreditCard: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg></Icon>;
const Download: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg></Icon>;
const ExternalLink: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></Icon>;
const CheckCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></Icon>;
const AlertCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></Icon>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const Banknote: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg></Icon>;
const Smartphone: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg></Icon>;
const Percent: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg></Icon>;
// --- END INLINE ICONS ---

const StatCard: React.FC<{ icon?: React.ReactNode, title: string, value: string | number, subtitle?: string }> = ({ icon, title, value, subtitle }) => (
    <div className="bg-white p-4 sm:p-6 rounded-lg border text-center" style={{ borderColor: colors.pink }}>
        <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2">{title}</p>
        <p className="text-2xl sm:text-3xl font-bold text-black">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
);

// Data will be loaded from backend

const PaymentsAndEarningsPage: React.FC = () => {
    const { t, language } = useLanguage();
    // State for date filters
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // State for Stripe Connect
    const [isStripeConnected, setIsStripeConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [stripeAccountId, setStripeAccountId] = useState<string | null>(null);
    const [availableBalance, setAvailableBalance] = useState(0);
    const [withdrawableAmount, setWithdrawableAmount] = useState(0);
    const [availableForPayout, setAvailableForPayout] = useState(0); // Funds in company account waiting for Stripe Connect
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [isWithdrawing, setIsWithdrawing] = useState(false);
    
    // State for unified transaction data
    const [earningsData, setEarningsData] = useState<any[]>([]);
    const [transactions, setTransactions] = useState<UnifiedTransaction[]>([]);
    const [summary, setSummary] = useState<EnhancedSummary>({
        totalEarnings: 0,
        withdrawableAmount: 0,
        availableForPayout: 0,
        totalTransactions: 0,
        paidTransactions: 0,
        pendingTransactions: 0,
        averageTransactionValue: 0,
        totalPlatformCommission: 0,
        commissionRate: 0,
        earningsByMethod: {
            cash: 0,
            interac: 0,
            card: 0
        },
        totalClientPayments: 0,
        totalPlatformRevenue: 0,
        totalProfessionalEarnings: 0,
        totalServiceAmount: 0,
        totalTravelFees: 0,
        totalTaxes: 0,
        totalStripeFees: 0,
        totalServiceCommission: 0,
        totalTravelCommission: 0
    });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const { addToast } = useToast();
    const queryClient = useQueryClient();

    // Check for Stripe Connect return success
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const success = urlParams.get('success');
        
        if (success === 'true') {
            // Invalidate profile completion query to refresh dashboard
            queryClient.invalidateQueries({ queryKey: ['proSettingsForDashboardCompletion'] });
            queryClient.invalidateQueries({ queryKey: ['professionalProfile'] });
            // Clean up URL
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, [queryClient]);

    // Load data on component mount and when filters change
    useEffect(() => {
        loadEarningsData();
        checkStripeConnection();
    }, [startDate, endDate]);

    const loadEarningsData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Use the working payments API instead of transaction API
            const response = await paymentsApi.getEarnings({
                startDate: startDate || undefined,
                endDate: endDate || undefined
            });
            
            if (response.data.success) {
                const data = response.data.data;
                
                const transactions = data.transactions || [];
                const summary = data.summary || {};

                // Set withdrawable amount from backend
                setWithdrawableAmount(summary.withdrawableAmount || 0);
                setAvailableBalance(summary.withdrawableAmount || 0);
                setAvailableForPayout(summary.availableForPayout || 0);

                setEarningsData(data.earningsData || []);
                setTransactions(transactions);
                setSummary(summary);

            } else {
                throw new Error(response.data.message || t('payments.failedToLoadEarnings'));
            }
        } catch (error: any) {
            setError(error?.message || t('payments.failedToLoadEarnings'));
            addToast({
                type: 'error',
                title: t('common.error'),
                message: t('payments.failedToLoadEarnings')
            });
        } finally {
            setIsLoading(false);
        }
    };

    const checkStripeConnection = async () => {
        try {
            const response = await paymentsApi.getStripeStatus();
            
            
            if (response.data.success) {
                const data = response.data.data;
                
                setIsStripeConnected(data.isConnected);
                setStripeAccountId(data.stripeAccountId);
                
                
                // If connected, get available balance
                if (data.isConnected && data.accountDetails) {
                    // For now, we'll use a placeholder balance
                    // In a real implementation, you'd fetch this from Stripe
                    setAvailableBalance(0); // This should be fetched from Stripe balance API
                }
            } else {
            }
        } catch (error) {
        }
    };

    const handleWithdraw = async () => {
        const amount = parseFloat(withdrawAmount);
        
        if (!amount || amount <= 0) {
            addToast({
                type: 'error',
                title: t('payments.invalidAmount'),
                message: t('payments.invalidAmount')
            });
            return;
        }

        if (amount > availableBalance) {
            addToast({
                type: 'error',
                title: t('payments.insufficientBalance'),
                message: t('payments.insufficientBalance')
            });
            return;
        }

        setIsWithdrawing(true);
        try {
            const response = await paymentsApi.createPayout(amount);
            
            if (response.data.success) {
                addToast({
                    type: 'success',
                    title: t('payments.withdrawalSuccessful'),
                    message: `$${amount.toFixed(2)} ${t('payments.payoutProcessingTime')}`
                });
                
                setWithdrawAmount('');
                // Refresh data
                loadEarningsData();
                checkStripeConnection();
            } else {
                throw new Error(response.data.message || t('payments.withdrawalFailed'));
            }
        } catch (error: any) {
            addToast({
                type: 'error',
                title: t('payments.withdrawalFailed'),
                message: error?.response?.data?.message || t('payments.withdrawalFailed')
            });
        } finally {
            setIsWithdrawing(false);
        }
    };

    const handleConnectStripe = async () => {
        setIsConnecting(true);
        try {
            addToast({
                type: 'info',
                title: t('onboarding.stripeConnect'),
                message: t('onboarding.redirectingToStripe')
            });
            
            // Call the backend to create Stripe Connect onboarding link
            const response = await paymentsApi.createConnectLink();
            
            if (response.data.success && response.data.data.url) {
                // Redirect to Stripe Connect onboarding
                window.location.href = response.data.data.url;
            } else {
                throw new Error(t('onboarding.failedToConnectStripe'));
            }
            
        } catch (error: any) {
            
            // More specific error handling
            let errorMessage = t('onboarding.failedToConnectStripe');
            let errorTitle = t('common.error');
            
            if (error?.response?.data?.message) {
                errorMessage = error.response.data.message;
                
                // Handle specific Stripe Connect setup error
                if (errorMessage.includes('Stripe Connect is not enabled')) {
                    errorTitle = t('payments.stripeConnectSetupRequired');
                    errorMessage = t('payments.stripeConnectSetupRequired');
                }
            } else if (error?.message) {
                errorMessage = error.message;
            }
            
            addToast({
                type: 'error',
                title: errorTitle,
                message: errorMessage
            });
            setIsConnecting(false);
        }
    };

    const filteredTransactions = useMemo(() => {
        // Since we're already filtering on the backend, we can return transactions as-is
        // or apply additional client-side filtering if needed
        return transactions;
    }, [transactions]);

    const handleDownloadCSV = () => {
        const headers = [
            t('payments.transactionId'), 
            t('payments.date'), 
            t('payments.clientName'), 
            t('payments.service'), 
            t('payments.paymentMethod'), 
            t('payments.yourEarnings'), 
            t('payments.status')
        ];
        const csvRows = [
            headers.join(','),
            ...filteredTransactions.map(tx => {
                // Backend returns total earnings in tx.amount
                const totalEarnings = tx.amount || 0;
                
                return [
                tx.transactionId || tx.id || '',
                new Date(tx.date || new Date()).toLocaleDateString(),
                `"${(tx.client?.name || '').replace(/"/g, '""')}"`, // Quote names to handle commas
                `"${(tx.service || '').replace(/"/g, '""')}"`,
                tx.paymentMethodInfo?.methodLabel || tx.paymentMethod || t('payments.unknown'),
                    totalEarnings.toFixed(2),
                tx.status || ''
                ].join(',');
            })
        ];
        
        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'tressmee-earnings.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    // Loading state
    if (isLoading) {
        return <Loader fullScreen size="lg" text={t('payments.loadingEarningsData')} />;
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-4" />
                            <p className="text-gray-600 mb-4">{error}</p>
                            <button 
                                onClick={loadEarningsData}
                                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                            >
                                {t('payments.tryAgain')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6 sm:mb-8 text-center">
                    <p className="text-xs sm:text-sm mb-2" style={{ color: colors.pink }}>{t('payments.trackIncomeManagePayouts')}</p>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">{t('payments.paymentsAndEarnings')}</h1>
                </div>

                {/* Total Available for Payout - Prominent Card at Top */}
                <div className="mb-6 sm:mb-8">
                    <div className="rounded-lg p-4 sm:p-6" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex-1 text-center md:text-left">
                                <p className="text-xs sm:text-sm mb-2" style={{ color: colors.pink }}>
                                    {isStripeConnected ? t('payments.totalAvailableForPayout') : t('payments.availableForPayout')}
                                </p>
                                <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">
                                    ${isStripeConnected 
                                        ? (withdrawableAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                        : (availableForPayout || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                    }
                                </p>
                                {!isStripeConnected && availableForPayout > 0 && (
                                    <p className="text-xs mt-2 text-gray-600">
                                        {t('payments.fundsInCompanyAccount')}
                                    </p>
                                )}
                                {isStripeConnected && (
                                    <p className="text-xs mt-2 text-gray-600">
                                        {t('payments.fundsReleasedAfterCompletion')}
                                    </p>
                                )}
                                <p className="text-xs mt-1 text-gray-600">
                                    {t('payments.paymentsHeldInEscrow')}
                                </p>
                            </div>
                            <div className="flex-shrink-0 flex flex-col items-center md:items-end gap-2">
                                {isStripeConnected ? (
                                    <button 
                                        onClick={handleWithdraw}
                                        disabled={isWithdrawing || withdrawableAmount <= 0}
                                        className="text-white font-semibold px-4 sm:px-6 py-2 sm:py-3 rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 w-full md:w-auto md:min-w-[160px] text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                        style={{ backgroundColor: colors.pink }}
                                        onMouseEnter={(e) => !isWithdrawing && withdrawableAmount > 0 && (e.currentTarget.style.backgroundColor = '#E452E1')}
                                        onMouseLeave={(e) => !isWithdrawing && withdrawableAmount > 0 && (e.currentTarget.style.backgroundColor = colors.pink)}
                                    >
                                        {isWithdrawing ? (
                                            <>
                                                <Loader size="sm" showText={false} />
                                                {t('payments.processing')}
                                            </>
                                        ) : withdrawableAmount <= 0 ? (
                                            t('payments.noFundsAvailable')
                                        ) : (
                                            <>
                                                <Download className="w-4 h-4" />
                                                {t('payments.withdrawFunds')}
                                            </>
                                        )}
                                    </button>
                                ) : (
                                    <>
                                        <button 
                                            onClick={handleConnectStripe}
                                            disabled={isConnecting}
                                            className="text-white font-semibold px-4 sm:px-6 py-2 sm:py-3 rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 w-full md:w-auto md:min-w-[200px] text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                            style={{ backgroundColor: colors.pink }}
                                            onMouseEnter={(e) => !isConnecting && (e.currentTarget.style.backgroundColor = '#E452E1')}
                                            onMouseLeave={(e) => !isConnecting && (e.currentTarget.style.backgroundColor = colors.pink)}
                                        >
                                            {isConnecting ? (
                                                <>
                                                    <Loader size="sm" showText={false} />
                                                    {t('payments.connecting')}
                                                </>
                                            ) : (
                                                t('payments.connectStripeAccount')
                                            )}
                                        </button>
                                        <p className="text-xs" style={{ color: colors.pink }}>{t('payments.stripeNotConnected')}</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Earnings by Payment Method - 4 Stats */}
                <div className="mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('payments.yourEarningsByPaymentMethod')}</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        <StatCard 
                            title={t('payments.pendingTransactions')} 
                            value={summary.pendingTransactions || 0} 
                        />
                        <StatCard 
                            title={t('payments.cashEarnings')} 
                            value={`$${(summary.earningsByMethod?.cash || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
                        />
                        <StatCard 
                            title={t('payments.interacEarnings')} 
                            value={`$${(summary.earningsByMethod?.interac || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
                        />
                        <StatCard 
                            title={t('payments.cardEarnings')} 
                            value={`$${(summary.earningsByMethod?.card || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
                        />
                    </div>
                </div>

                {/* Payment Deductions - 2 Stats */}
                <div className="mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('payments.paymentDeductions')}</h2>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        <StatCard 
                            title={t('payments.serviceCommission')} 
                            value={`$${(summary.totalServiceCommission || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
                        />
                        <StatCard 
                            title={t('payments.travelFeesCommission')} 
                            value={`$${(summary.totalTravelCommission || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
                        />
                    </div>
                </div>
                
                {/* Earnings Over Last 30 Days */}
                <div className="mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('payments.earningsOverLast30Days')}</h2>
                    <div className="bg-white p-3 sm:p-6 rounded-lg border" style={{ borderColor: colors.pink }}>
                        <div className="h-64 sm:h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={earningsData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{fill: '#6b7280', fontSize: 12}} 
                                        axisLine={false} 
                                        tickLine={false}
                                    />
                                    <YAxis 
                                        tick={{fill: '#6b7280', fontSize: 12}} 
                                        axisLine={false} 
                                        tickLine={false}
                                        domain={['dataMin - 1', 'dataMax + 1']}
                                    />
                                    <Tooltip 
                                        cursor={{stroke: colors.pink, strokeWidth: 1}} 
                                        contentStyle={{
                                            backgroundColor: '#fff', 
                                            border: `1px solid ${colors.pink}`, 
                                            borderRadius: '8px'
                                        }} 
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="earnings" 
                                        stroke="#3B82F6" 
                                        strokeWidth={2}
                                        dot={{ fill: '#3B82F6', r: 4 }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Transaction History */}
                <div className="mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-black mb-3 sm:mb-4">{t('payments.transactionHistory')}</h2>
                    <div className="bg-white rounded-lg border overflow-hidden overflow-x-auto" style={{ borderColor: colors.pink }}>
                        {/* Table Header - Hidden on mobile, shown on desktop */}
                        <div className="hidden md:grid grid-cols-12 gap-3 px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-bold text-black" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                            <div className="col-span-4">{t('payments.clientAndService')}</div>
                            <div className="col-span-2 text-center">{t('payments.paymentMethod')}</div>
                            <div className="col-span-2 text-center">{t('payments.date')}</div>
                            <div className="col-span-2 text-right">{t('payments.earnings')}</div>
                            <div className="col-span-2 text-right">{t('payments.status')}</div>
                        </div>
                        
                        {/* Table Rows */}
                        <div className="divide-y divide-gray-200">
                            {filteredTransactions.length === 0 ? (
                                <div className="p-6 sm:p-8 text-center text-gray-500">
                                    <p className="text-sm sm:text-base">{t('payments.noTransactionsFound')}</p>
                                </div>
                            ) : (
                                filteredTransactions.map((tx, index) => {
                                    const clientName = tx.client?.name || t('payments.unknownClient');
                                    const serviceName = tx.service || t('payments.unknownService');
                                    const paymentMethod = tx.paymentMethodInfo?.methodLabel || tx.paymentMethod || t('payment.card');
                                    const date = tx.date ? new Date(tx.date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A';
                                    
                                    // Backend returns total professional earnings in tx.amount
                                    // This is what the professional earns after commission deductions
                                    // For card: serviceTotal - commission + productsTotal + (travelFee - travelCommission)
                                    // For cash/interac: remainingAmount (Free Plan) or platformTransfer + remainingAmount (Pro Plan)
                                    const totalEarnings = tx.amount || 0;
                                    
                                    // Ensure we're displaying professional earnings, not client payment total
                                    const earnings = `$${totalEarnings.toFixed(2)}`;
                                    const status = tx.status || 'Pending';
                                    
                                    // Get breakdown for display
                                    const breakdown = tx.breakdown || {};
                                    const servicesTotal = (breakdown as any)?.servicesTotal || 0;
                                    const productsTotal = (breakdown as any)?.productsTotal || 0;
                                    const travelFee = (breakdown as any)?.travelFee || 0;
                                    // Use breakdown platformCommission first, fallback to top-level platformCommission
                                    const platformCommission = (breakdown as any)?.platformCommission || (tx as any)?.platformCommission || 0;
                                    const serviceCommission = (breakdown as any)?.serviceCommission || 0;
                                    const travelCommission = (breakdown as any)?.travelCommission || 0;
                                    
                                    return (
                                        <div key={tx.id || tx._id || index}>
                                            {/* Mobile View - Card Layout */}
                                            <div className="md:hidden p-4 border-b border-gray-200">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-gray-900">{clientName}</p>
                                                        <p className="text-xs text-gray-500 mt-1">{serviceName}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full whitespace-nowrap ml-2 ${
                                                        status.toLowerCase() === 'completed' || status.toLowerCase() === 'released' 
                                                            ? 'bg-green-100 text-green-800' 
                                                            : status.toLowerCase() === 'pending'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {status}
                                                    </span>
                                                </div>
                                                    <div className="grid grid-cols-2 gap-2 mt-3 text-xs sm:text-sm">
                                                    <div>
                                                        <p className="text-gray-500">{t('payments.paymentMethod')}</p>
                                                        <p className="text-gray-900 font-medium">{paymentMethod}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-500">{t('payments.date')}</p>
                                                        <p className="text-gray-900 font-medium">{date}</p>
                                                    </div>
                                                    <div className="col-span-2">
                                                        <p className="text-gray-500">{t('payments.yourEarnings')}</p>
                                                        <p className="text-gray-900 font-bold text-base">{earnings}</p>
                                                        {platformCommission > 0 && (
                                                            <p className="text-xs text-gray-500 mt-1">
                                                                {t('payments.afterCommission').replace('${amount}', platformCommission.toFixed(2))}
                                                                {serviceCommission > 0 && travelCommission > 0 && (
                                                                    <span className="block">{t('payments.commissionBreakdownServiceTravel').replace('${serviceAmount}', serviceCommission.toFixed(2)).replace('${travelAmount}', travelCommission.toFixed(2))}</span>
                                                                )}
                                                                {serviceCommission > 0 && travelCommission === 0 && (
                                                                    <span className="block">{t('payments.commissionBreakdownService').replace('${amount}', serviceCommission.toFixed(2))}</span>
                                                                )}
                                                                {serviceCommission === 0 && travelCommission > 0 && (
                                                                    <span className="block">{t('payments.commissionBreakdownTravel').replace('${amount}', travelCommission.toFixed(2))}</span>
                                                                )}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            {/* Desktop View - Table Layout */}
                                            <div className="hidden md:grid grid-cols-12 gap-3 px-4 sm:px-6 py-3 sm:py-4 items-center">
                                                <div className="col-span-4">
                                                    <p className="text-sm text-gray-900">{clientName}</p>
                                                    <p className="text-xs text-gray-500">{serviceName}</p>
                                                </div>
                                                <div className="col-span-2 text-center">
                                                    <p className="text-sm text-gray-600">{paymentMethod}</p>
                                                </div>
                                                <div className="col-span-2 text-center">
                                                    <p className="text-sm text-gray-600">{date}</p>
                                                </div>
                                                <div className="col-span-2 text-right">
                                                    <p className="text-sm font-semibold text-gray-900">{earnings}</p>
                                                    {platformCommission > 0 && (
                                                        <p className="text-xs text-gray-500">
                                                            {t('payments.afterCommission').replace('${amount}', platformCommission.toFixed(2))}
                                                            {serviceCommission > 0 && travelCommission > 0 && (
                                                                <span className="block">{t('payments.commissionBreakdownServiceTravel').replace('${serviceAmount}', serviceCommission.toFixed(2)).replace('${travelAmount}', travelCommission.toFixed(2))}</span>
                                                            )}
                                                            {serviceCommission > 0 && travelCommission === 0 && (
                                                                <span className="block">{t('payments.commissionBreakdownService').replace('${amount}', serviceCommission.toFixed(2))}</span>
                                                            )}
                                                            {serviceCommission === 0 && travelCommission > 0 && (
                                                                <span className="block">{t('payments.commissionBreakdownTravel').replace('${amount}', travelCommission.toFixed(2))}</span>
                                                            )}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="col-span-2 text-right">
                                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                                        status.toLowerCase() === 'completed' || status.toLowerCase() === 'released' 
                                                            ? 'bg-green-100 text-green-800' 
                                                            : status.toLowerCase() === 'pending'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentsAndEarningsPage;