import React, { useState, useRef, useEffect, useCallback } from 'react';
import paymentMethodApi from '@/api/paymentMethodApi';
import transactionApi, { Transaction } from '@/api/transactionApi';
import StripeCardForm from '@/components/StripeCardForm';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDateInTimezone, formatTimeInTimezone, formatDateTimeInTimezone, getBrowserTimezone } from '@/utils/timeUtils';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const CreditCard: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg></Icon>;
const Plus: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></Icon>;
const Star: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></Icon>;
const Trash2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></Icon>;
const AlertTriangle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg></Icon>;
const Download: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg></Icon>;
import Loader from '@/components/Loader';
const Lock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></Icon>;

// --- START INLINE UI COMPONENTS ---
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline'|'destructive'|'ghost', size?: 'sm', children: React.ReactNode }> = ({ children, className, variant, ...props }) => {
    let baseClasses = 'inline-flex items-center justify-center font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 px-4 py-2 text-sm disabled:opacity-70';
    if (variant === 'destructive') baseClasses += ' bg-red-600 text-white hover:bg-red-700';
    else if (variant === 'outline') baseClasses += ' border border-gray-300 bg-transparent hover:bg-gray-100';
    else if (variant === 'ghost') baseClasses += ' hover:bg-gray-100';
    else baseClasses += ' bg-gray-900 text-white hover:bg-gray-800';
    return <button className={`${baseClasses} ${className}`} {...props}>{children}</button>
};
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => <input {...props} className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-500 text-sm ${props.className}`} />;
const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = (props) => <label {...props} className={`block text-sm font-medium text-gray-700 mb-1 ${props.className}`} />;
const Dialog: React.FC<{ children: React.ReactNode; open: boolean; onOpenChange: (open: boolean) => void }> = ({ children, open, onOpenChange }) => open ? <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => onOpenChange(false)}><div onClick={e => e.stopPropagation()}>{children}</div></div> : null;
const DialogContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={`relative z-50 grid w-full max-w-lg gap-4 border bg-white p-6 shadow-lg duration-200 rounded-lg ${className}`}>{children}</div>;
const DialogHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={`flex flex-col space-y-1.5 text-center sm:text-left ${className}`}>{children}</div>;
const DialogTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <h2 className={`text-lg font-semibold leading-none tracking-tight ${className}`}>{children}</h2>;
const DialogDescription: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <p className={`text-sm text-gray-500 ${className}`}>{children}</p>;
const DialogFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={`flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 ${className}`}>{children}</div>;
// --- END INLINE UI COMPONENTS ---

interface PaymentMethod {
  _id: string;
  brand: 'visa' | 'mastercard' | 'amex' | 'discover' | 'diners' | 'jcb' | 'unionpay' | 'unknown';
  last4: string;
  expMonth: number;
  expYear: number;
  expiry: string; // Virtual field from backend
  displayName: string; // Virtual field from backend
  isPrimary: boolean;
  isActive: boolean;
  billingDetails?: {
    name?: string;
    email?: string;
    phone?: string;
    address?: {
      line1?: string;
      line2?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
    };
  };
}

// Transaction interface is now imported from transactionApi

const mockPaymentMethodsData: PaymentMethod[] = [
  { 
    _id: '1', 
    brand: 'visa', 
    last4: '4242', 
    expMonth: 8, 
    expYear: 2026, 
    expiry: '08/26', 
    displayName: '•••• 4242',
    isPrimary: true, 
    isActive: true 
  },
  { 
    _id: '2', 
    brand: 'mastercard', 
    last4: '5555', 
    expMonth: 11, 
    expYear: 2024, 
    expiry: '11/24', 
    displayName: '•••• 5555',
    isPrimary: false, 
    isActive: true 
  },
];

// Removed mock data - now using real transaction data from API

const CardIcon = ({ brand }: { brand: PaymentMethod['brand'] }) => {
    if (brand === 'visa') return <img src="https://js.stripe.com/v3/fingerprinted/img/visa-729c05c240c401378d52f3a04c10e823.svg" alt="Visa" className="h-8 w-auto" />;
    if (brand === 'mastercard') return <img src="https://js.stripe.com/v3/fingerprinted/img/mastercard-4d880d743b071a32832313101b17162c.svg" alt="Mastercard" className="h-8 w-auto" />;
    if (brand === 'amex') return <img src="https://js.stripe.com/v3/fingerprinted/img/amex-a49b82f46c57117d73e321855ca31687.svg" alt="American Express" className="h-8 w-auto" />;
    return <CreditCard className="h-8 w-auto text-gray-400" />;
}

// Removed old AddCardForm - now using StripeCardForm component

export default function MyWallet() {
  const { t } = useLanguage();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [cardToDelete, setCardToDelete] = useState<PaymentMethod | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTransactionsLoading, setIsTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadingTranscript, setDownloadingTranscript] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<any | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const hasInitialized = useRef(false);

  const fetchPaymentMethods = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 10000)
      );
      
      const response = await Promise.race([
        paymentMethodApi.getPaymentMethods(),
        timeoutPromise
      ]);
      
      setPaymentMethods(response.data.data || []);
    } catch (err: any) {
      
      let errorMessage = 'Failed to load payment methods';
      if (err.message === 'Request timeout') {
        errorMessage = 'Request timed out. Please check your connection and try again.';
      } else if (err.response?.status === 401) {
        errorMessage = 'Please log in to view your payment methods.';
      } else if (err.response?.status === 403) {
        errorMessage = 'You do not have permission to access payment methods.';
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      setIsTransactionsLoading(true);
      setTransactionsError(null);
      
      const response = await transactionApi.getTransactions();
      
      // getTransactions() returns an array directly (already transformed)
      // Handle different response structures
      let transactionData: any[] = [];
      if (Array.isArray(response)) {
        transactionData = response;
      } else if (response?.data?.data?.transactions) {
        transactionData = response.data.data.transactions;
      } else if (response?.data?.data && Array.isArray(response.data.data)) {
        transactionData = response.data.data;
      } else if (response?.data?.transactions) {
        transactionData = response.data.transactions;
      } else if (Array.isArray(response?.data)) {
        transactionData = response.data;
      }
      
      console.log('📊 Transactions loaded:', transactionData.length, 'transactions');
      if (transactionData.length > 0) {
        console.log('📊 Sample transaction:', {
          id: transactionData[0]._id,
          hasBooking: !!transactionData[0].booking,
          hasServices: !!transactionData[0].booking?.services,
          servicesCount: transactionData[0].booking?.services?.length || 0
        });
      }
      
      // Transform transactions to include all needed fields
      const transformedTransactions = transactionData.map((tx: any) => {
        const booking = tx.booking || {};
        const services = booking.services || [];
        const serviceNames = services.map((s: any) => {
          const service = s?.service || {};
          return service?.variationName || service?.serviceDefinition?.name || service?.name || 'Service';
        }).join(', ') || 'Service';
        
        // Get professional name - handle both populated and non-populated
        let professionalName = 'Unknown Professional';
        if (tx.professional) {
          if (typeof tx.professional === 'object') {
            professionalName = `${tx.professional.firstName || ''} ${tx.professional.lastName || ''}`.trim() || 
                              tx.professional.businessName || 
                              'Unknown Professional';
          } else {
            professionalName = 'Unknown Professional';
          }
        }
        
        // Calculate total amount client paid (including processing fees)
        // amounts.total is stored in cents and represents the total amount client paid (service + products + travel + processing fee + tax)
        const totalAmountPaid = typeof tx.amounts?.total === 'number' 
          ? (tx.amounts.total / 100) 
          : (parseFloat(tx.formattedAmounts?.total || '0') || 0);
        
        // Determine if this is a payment (debit) or credit (refund)
        const transactionType = tx.type || 'full_payment';
        const isPayment = transactionType === 'deposit' || transactionType === 'full_payment';
        const isCredit = transactionType === 'refund' || transactionType === 'credit';
        
        // For payments (debits), show as negative. For credits (refunds), show as positive
        const displayAmount = isPayment ? -Math.abs(totalAmountPaid) : Math.abs(totalAmountPaid);
        
        return {
          id: tx._id || tx.transactionId || tx.id,
          transactionId: tx.transactionId || tx._id,
          date: tx.createdAt || tx.timestamps?.completed || new Date(),
          amount: displayAmount, // Total amount client paid (negative for payments, positive for refunds)
          totalAmountPaid: totalAmountPaid, // Absolute value for breakdown display
          status: tx.status || 'unknown',
          paymentMethod: tx.paymentMethod || 'card',
          professional: {
            name: professionalName,
            avatar: (tx.professional && typeof tx.professional === 'object') ? (tx.professional.avatar || '/default-avatar.png') : '/default-avatar.png',
            businessName: (tx.professional && typeof tx.professional === 'object') ? (tx.professional.businessName || '') : '',
            email: (tx.professional && typeof tx.professional === 'object') ? (tx.professional.email || '') : ''
          },
          service: serviceNames,
          services: services,
          booking: booking,
          amounts: tx.amounts || {},
          formattedAmounts: tx.formattedAmounts || {},
          metadata: tx.metadata || {},
          transactionType: transactionType,
          isPayment: isPayment,
          isCredit: isCredit,
          // Full transaction object for invoice
          _fullTransaction: tx
        };
      });
      
      setTransactions(transformedTransactions);
    } catch (err: any) {
      console.error('Error fetching transactions:', err);
      setTransactionsError(err.response?.data?.message || err.message || 'Failed to load transaction history');
    } finally {
      setIsTransactionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      fetchPaymentMethods();
      fetchTransactions();
    }
  }, [fetchPaymentMethods, fetchTransactions]);

  const handleSetPrimary = async (id: string) => {
    try {
      await paymentMethodApi.setPrimaryPaymentMethod(id);
      await fetchPaymentMethods(); // Refresh the list
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to set primary payment method');
    }
  };

  const openDeleteModal = (card: PaymentMethod) => {
    setCardToDelete(card);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteCard = async () => {
    if (cardToDelete) {
      try {
        await paymentMethodApi.deletePaymentMethod(cardToDelete._id);
        await fetchPaymentMethods(); // Refresh the list
        setIsDeleteModalOpen(false);
        setCardToDelete(null);
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to delete payment method');
      }
    }
  };
  
  const handleSaveNewCard = async (paymentMethodId: string, isPrimary: boolean = false) => {
    try {
      await paymentMethodApi.addPaymentMethod({ 
        paymentMethodId, 
        isPrimary 
      });
      await fetchPaymentMethods(); // Refresh the list
      setIsAddModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save payment method');
    }
  };

  const formatDate = (dateString: string | Date) => {
    if (!dateString) return 'No date';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    if (isNaN(date.getTime())) return 'Invalid date';
    return formatDateInTimezone(date, getBrowserTimezone(), { month: 'long', day: 'numeric', year: 'numeric' });
  };
  
  const formatDateTime = (dateString: string | Date) => {
    if (!dateString) return 'No date';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    if (isNaN(date.getTime())) return 'Invalid date';
    return formatDateTimeInTimezone(date, getBrowserTimezone(), { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };
  
  const handleViewInvoice = (tx: any) => {
    setSelectedTransaction(tx);
    setIsInvoiceModalOpen(true);
  };
  
  const handleDownloadPDF = async (tx: any) => {
    try {
      setDownloadingTranscript(tx.id);
      
      // Generate PDF using browser's print functionality
      const invoiceWindow = window.open('', '_blank');
      if (!invoiceWindow) {
        alert('Please allow popups to download the invoice');
        setDownloadingTranscript(null);
        return;
      }
      
      const invoiceHTML = generateInvoiceHTML(tx);
      invoiceWindow.document.write(invoiceHTML);
      invoiceWindow.document.close();
      
      // Wait for content to load, then trigger print
      setTimeout(() => {
        invoiceWindow.print();
        setDownloadingTranscript(null);
      }, 500);
    } catch (err: any) {
      console.error('Error downloading invoice:', err);
      alert('Failed to download invoice. Please try again.');
      setDownloadingTranscript(null);
    }
  };
  
  const generateInvoiceHTML = (tx: any) => {
    const booking = tx.booking || {};
    const services = tx.services || booking.services || [];
    const amounts = tx.amounts || {};
    const formattedAmounts = tx.formattedAmounts || {};
    const professional = tx.professional || {};
    const transactionDate = tx.date ? formatDateTime(tx.date) : 'N/A';
    
    const serviceRows = services.map((serviceItem: any, index: number) => {
      const service = serviceItem?.service || serviceItem || {};
      const serviceName = service?.variationName || service?.serviceDefinition?.name || service?.name || `Service ${index + 1}`;
      
      // Get price from various sources
      let rawPrice = serviceItem?.priceAtBooking || serviceItem?.price || service?.price || 0;
      
      // Determine if price is in cents or dollars
      // Heuristic: If price is less than 1, it's likely already in dollars
      // If price is >= 1 and < 100, it's likely in dollars (reasonable service price)
      // If price is >= 100, it might be in cents, but check if dividing by 100 gives a reasonable result
      let price = rawPrice;
      if (rawPrice >= 100) {
        // Large number - might be in cents
        const priceInDollars = rawPrice / 100;
        // If dividing by 100 gives a reasonable price (between $0.01 and $10,000), use that
        if (priceInDollars >= 0.01 && priceInDollars <= 10000) {
          price = priceInDollars;
        }
      } else if (rawPrice > 0 && rawPrice < 1) {
        // Very small number - already in dollars (like 0.75 for $0.75)
        price = rawPrice;
      }
      // Otherwise, assume it's already in dollars
      
      return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${serviceName}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${price.toFixed(2)}</td>
        </tr>
      `;
    }).join('');
    
    // Convert amounts from cents to dollars
    const serviceTotal = (amounts.serviceAmount || 0) / 100;
    const productTotal = (amounts.productAmount || 0) / 100;
    const travelFee = (amounts.travelFee || 0) / 100;
    const tax = (amounts.tax || 0) / 100;
    const stripeFee = (amounts.stripeFee || 0) / 100;
    
    // Get discounts from metadata (stored as strings in metadata)
    const referralDiscount = parseFloat(tx.metadata?.referralDiscount || '0') || 0;
    const loyaltyDiscount = parseFloat(tx.metadata?.loyaltyDiscount || '0') || 0;
    const walletCredit = parseFloat(tx.metadata?.walletCredit || '0') || 0;
    const totalDiscounts = referralDiscount + loyaltyDiscount + walletCredit;
    
    // Total amount client paid = service + products + travel + processing fee + tax - discounts
    // amounts.total is stored in cents and represents the total amount client paid (including processing fees)
    const amountsTotalInDollars = (amounts.total || 0) / 100;
    
    // Use amounts.total as the source of truth (it's the actual amount charged to client)
    // This includes: service + products + travel + processing fee + tax - discounts
    const totalAmount = amountsTotalInDollars;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice - ${tx.transactionId || tx.id}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
          .header { margin-bottom: 30px; }
          .invoice-title { font-size: 28px; font-weight: bold; color: #FF63E9; margin-bottom: 10px; }
          .invoice-details { margin-top: 20px; }
          .section { margin: 20px 0; }
          .section-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; color: #333; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background-color: #f5f5f5; padding: 12px; text-align: left; font-weight: bold; }
          td { padding: 8px; border-bottom: 1px solid #eee; }
          .text-right { text-align: right; }
          .total-row { font-weight: bold; font-size: 16px; background-color: #f9f9f9; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #eee; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="invoice-title">INVOICE</div>
          <div class="invoice-details">
            <p><strong>Transaction ID:</strong> ${tx.transactionId || tx.id}</p>
            <p><strong>Date:</strong> ${transactionDate}</p>
            <p><strong>Status:</strong> ${tx.status || 'Completed'}</p>
            <p><strong>Payment Method:</strong> ${tx.paymentMethod || 'Card'}</p>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">Professional Information</div>
          <p><strong>${professional.name || 'Professional'}</strong></p>
          ${professional.businessName ? `<p>${professional.businessName}</p>` : ''}
          ${professional.email ? `<p>${professional.email}</p>` : ''}
        </div>
        
        <div class="section">
          <div class="section-title">Services</div>
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th class="text-right">Price</th>
              </tr>
            </thead>
            <tbody>
              ${serviceRows || '<tr><td colspan="2">No services listed</td></tr>'}
            </tbody>
          </table>
        </div>
        
        <div class="section">
          <div class="section-title">Payment Breakdown</div>
          <table>
            ${serviceTotal > 0 ? `<tr><td>Services</td><td class="text-right">$${serviceTotal.toFixed(2)}</td></tr>` : ''}
            ${productTotal > 0 ? `<tr><td>Products</td><td class="text-right">$${productTotal.toFixed(2)}</td></tr>` : ''}
            ${travelFee > 0 ? `<tr><td>Travel Fee</td><td class="text-right">$${travelFee.toFixed(2)}</td></tr>` : ''}
            ${totalDiscounts > 0 ? `<tr><td>Discounts Applied</td><td class="text-right">-$${totalDiscounts.toFixed(2)}</td></tr>` : ''}
            ${stripeFee > 0 ? `<tr><td>Processing Fee</td><td class="text-right">$${stripeFee.toFixed(2)}</td></tr>` : ''}
            ${tax > 0 ? `<tr><td>Tax</td><td class="text-right">$${tax.toFixed(2)}</td></tr>` : ''}
            <tr class="total-row">
              <td>Total Amount Paid</td>
              <td class="text-right">$${totalAmount.toFixed(2)}</td>
            </tr>
          </table>
        </div>
        
        <div class="footer">
          <p>Thank you for using TressMee!</p>
          <p>This is an automated invoice generated by TressMee.</p>
        </div>
      </body>
      </html>
    `;
  };
  
  const getStatusClasses = (status: string) => {
    const statusLower = (status || '').toLowerCase();
    if (statusLower === 'paid' || statusLower === 'completed' || statusLower === 'released') {
      return 'bg-green-100 text-green-800';
    } else if (statusLower === 'refunded') {
      return 'bg-red-100 text-red-800';
    } else if (statusLower === 'pending' || statusLower === 'processing') {
      return 'bg-yellow-100 text-yellow-800';
    } else if (statusLower === 'failed' || statusLower === 'cancelled') {
      return 'bg-gray-100 text-gray-700';
    }
    return 'bg-gray-100 text-gray-700';
  };

  const handleDownloadTranscript = async (tx: any) => {
    await handleDownloadPDF(tx);
  };

  if (isLoading) {
    return <Loader fullScreen size="lg" text={t('wallet.loading')} />;
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        {/* Header Section */}
        <div className="text-center mb-4 sm:mb-6 md:mb-8">
          <p className="text-[#FF63E9] text-xs sm:text-sm font-medium mb-1 sm:mb-2">{t('wallet.description')}</p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">{t('wallet.title')}</h1>
        </div>

        {/* Saved Payment Methods Section */}
        <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 md:p-6 mb-4 sm:mb-5 md:mb-6" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 sm:mb-4 gap-3 sm:gap-0">
            <div className="mb-2 sm:mb-0 flex-1">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{t('wallet.savedPaymentMethods')}</h2>
              <p className="text-xs sm:text-sm text-gray-600">{t('wallet.savedPaymentMethodsDesc')}</p>
            </div>
            <Button 
              onClick={() => setIsAddModalOpen(true)} 
              className="!border !border-[#FF63E9] !text-[#FF63E9] !bg-transparent hover:!bg-[#FF63E9] hover:!text-white px-3 sm:px-4 py-2 rounded-lg transition-colors text-xs sm:text-sm touch-manipulation min-h-[44px] w-full sm:w-auto"
            >
              <Plus className="w-3 sm:w-4 mr-2 sm:mr-3 flex-shrink-0 self-center" />
              <span className="leading-none">{t('wallet.addNewCard')}</span>
            </Button>
          </div>

          {error ? (
            <div className="text-center py-8 sm:py-10 md:py-12 px-4 sm:px-6 bg-red-50 rounded-lg" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}>
              <AlertTriangle className="mx-auto h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-red-400 mb-3 sm:mb-4" />
              <h3 className="text-base sm:text-lg font-semibold text-red-900 mb-2">{t('wallet.errorLoading')}</h3>
              <p className="text-red-600 mb-4 text-xs sm:text-sm break-words">{error}</p>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
                <Button onClick={fetchPaymentMethods} className="bg-red-600 hover:bg-red-700 text-white text-sm sm:text-base touch-manipulation min-h-[44px]">
                  {t('common.retry')}
                </Button>
                <Button 
                  onClick={() => setIsAddModalOpen(true)} 
                  variant="outline"
                  className="border-red-300 text-red-700 hover:bg-red-100 text-sm sm:text-base touch-manipulation min-h-[44px]"
                >
                  {t('wallet.addCardAnyway')}
                </Button>
              </div>
            </div>
          ) : paymentMethods.length > 0 ? (
            <div className="space-y-2 sm:space-y-3">
              {paymentMethods.map(card => {
                // Get bank name from billing details or use brand
                const bankName = card.billingDetails?.name || '';
                const cardType = card.brand === 'visa' ? 'Visa' : card.brand === 'mastercard' ? 'Master Card' : card.brand === 'amex' ? 'American Express' : 'Card';
                const displayBankName = bankName || cardType;
                const cardNumber = `**** **** **** ${card.last4}`;
                const cardHolderName = card.billingDetails?.name || 'Card Holder';
                
                return (
                  <div key={card._id} className="flex items-center gap-2 sm:gap-3 md:gap-4 p-3 sm:p-4 relative last:after:hidden" style={{ borderBottom: '1px solid rgba(0, 0, 0, 0.3)' }}>
                    <div className="flex-shrink-0">
                      <CardIcon brand={card.brand} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-xs sm:text-sm break-words">{displayBankName} - {cardType}</p>
                      <p className="text-xs sm:text-sm text-gray-600 break-words">Name: {cardHolderName}</p>
                      <p className="text-xs sm:text-sm text-gray-600">Card Number: {cardNumber}</p>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button
                        onClick={() => {/* Edit functionality - can be added later */}}
                        className="text-gray-500 hover:text-gray-700 transition-colors touch-manipulation min-w-[32px] min-h-[32px] flex items-center justify-center"
                        title="Edit"
                      >
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></Icon>
                      </button>
                      <button
                        onClick={() => openDeleteModal(card)}
                        className="text-gray-500 hover:text-red-600 transition-colors touch-manipulation min-w-[32px] min-h-[32px] flex items-center justify-center"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-10 md:py-12">
              <img src="/BookingDetailsIcon/11 2.png" alt="Payment Methods" className="mx-auto h-10 w-10 sm:h-12 sm:w-12 mb-3 sm:mb-4 object-contain" />
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">{t('wallet.noPaymentMethods')}</h3>
              <p className="text-gray-600 mb-4 text-xs sm:text-sm px-2">
                {t('wallet.noPaymentMethodsDesc')}
              </p>
              <Button 
                onClick={() => setIsAddModalOpen(true)} 
                className="!border !border-[#FF63E9] !text-[#FF63E9] !bg-transparent hover:!bg-[#FF63E9] hover:!text-white px-3 sm:px-4 py-2 rounded-lg transition-colors text-xs sm:text-sm touch-manipulation min-h-[44px]"
              >
                <Plus className="w-3 sm:w-4 mr-2 sm:mr-3 flex-shrink-0 self-center" />
                <span className="leading-none">{t('wallet.addFirstCard')}</span>
              </Button>
            </div>
          )}
        </div>

        {/* Payment History Section */}
        <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 md:p-6" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 sm:mb-4 gap-3 sm:gap-0">
            <div className="mb-2 sm:mb-0 flex-1">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{t('wallet.transactionHistory')}</h2>
              <p className="text-xs sm:text-sm text-gray-600">{t('wallet.transactionHistoryDesc')}</p>
            </div>
            <Button 
              variant="outline" 
              onClick={fetchTransactions}
              disabled={isTransactionsLoading}
              className="!border !border-[#FF63E9] !text-[#FF63E9] !bg-transparent hover:!bg-[#FF63E9] hover:!text-white transition-colors text-xs sm:text-sm touch-manipulation min-h-[44px] w-full sm:w-auto"
            >
              {isTransactionsLoading ? (
                <>
                  <Loader size="sm" showText={false} />
                  <span className="ml-2">{t('wallet.refreshing')}</span>
                </>
              ) : (
                t('common.refresh')
              )}
            </Button>
          </div>
          {isTransactionsLoading ? (
            <div className="text-center py-6 sm:py-8">
              <Loader size="lg" text={t('wallet.loadingTransactions')} />
            </div>
          ) : transactionsError ? (
            <div className="text-center py-6 sm:py-8 px-4 sm:px-6 bg-red-50 rounded-lg border border-red-200">
              <AlertTriangle className="mx-auto h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-red-400 mb-3 sm:mb-4" />
              <h3 className="text-base sm:text-lg font-semibold text-red-900 mb-2">{t('wallet.errorLoadingTransactions')}</h3>
              <p className="text-red-600 mb-4 text-xs sm:text-sm break-words">{transactionsError}</p>
              <Button onClick={fetchTransactions} className="bg-red-600 hover:bg-red-700 text-white text-sm sm:text-base touch-manipulation min-h-[44px]">
                {t('common.retry')}
              </Button>
            </div>
          ) : transactions.length > 0 ? (
            <div className="space-y-2 sm:space-y-3">
              {transactions.map((tx: any) => {
                const statusLower = (tx.status || '').toLowerCase();
                const isPaid = statusLower === 'paid' || statusLower === 'completed' || statusLower === 'released';
                const statusText = isPaid ? 'Paid' : 'Unpaid';
                const statusClass = isPaid ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
                const formattedDate = tx.date ? (typeof tx.date === 'string' || tx.date instanceof Date ? formatDate(tx.date) : 'No date') : 'No date';
                const paymentMethod = tx.paymentMethod || 'card';
                const paymentMethodText = paymentMethod === 'card' || paymentMethod === 'visa' || paymentMethod === 'mastercard' || paymentMethod === 'amex' ? 'Card' : paymentMethod;
                
                return (
                  <div key={tx.id} className="flex items-center gap-2 sm:gap-3 md:gap-4 p-3 sm:p-4 relative last:after:hidden" style={{ borderBottom: '1px solid rgba(0, 0, 0, 0.3)' }}>
                    <div className="flex-shrink-0">
                      <img src="/BookingDetailsIcon/11 2.png" alt="Payment" className="h-16 w-16 sm:h-20 sm:w-20 object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-xs sm:text-sm break-words">
                        {(tx.service || 'Service')} 
                        <span className={tx.isPayment ? 'text-red-600' : tx.isCredit ? 'text-green-600' : ''}>
                          {' '}${Math.abs(tx.amount || 0).toFixed(2)} CAD
                        </span>
                        {tx.isPayment && <span className="text-red-600 ml-1">(Payment)</span>}
                        {tx.isCredit && <span className="text-green-600 ml-1">(Refund)</span>}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-600 break-words">Pro: {tx.professional?.name || 'Unknown Professional'}</p>
                      {formattedDate !== 'No date' && (
                        <p className="text-xs sm:text-sm text-gray-600">Date: {formattedDate}</p>
                      )}
                      <p className="text-xs sm:text-sm text-gray-600">Payment Method: {paymentMethodText}</p>
                      {/* Show breakdown for payments - total amount client paid including all fees */}
                      {tx.isPayment && tx.amounts && (
                        <p className="text-xs text-gray-500 mt-1">
                          Total Paid: ${((tx.amounts.total || 0) / 100).toFixed(2)} 
                          {tx.amounts.stripeFee > 0 && ` (includes $${((tx.amounts.stripeFee || 0) / 100).toFixed(2)} processing fee)`}
                          {tx.amounts.tax > 0 && ` + $${((tx.amounts.tax || 0) / 100).toFixed(2)} tax`}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span className={`inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClass}`}>
                        {statusText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-10 md:py-12 bg-white rounded-lg shadow-sm" style={{ border: '1px solid rgba(0, 0, 0, 0.3)' }}>
              <CreditCard className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mb-3 sm:mb-4" />
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">{t('wallet.noTransactions')}</h3>
              <p className="text-xs sm:text-sm text-gray-600 px-2">{t('wallet.noTransactionsDesc')}</p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl text-center">{t('wallet.addNewCard')}</DialogTitle>
            <DialogDescription className="text-center text-xs sm:text-sm">
              {t('wallet.securePayment')}
            </DialogDescription>
          </DialogHeader>
          <StripeCardForm 
            onSuccess={(paymentMethodId) => handleSaveNewCard(paymentMethodId)}
            onCancel={() => setIsAddModalOpen(false)}
            onPrimaryChange={(isPrimary) => {
              // Handle primary selection in the form
            }}
          />
        </DialogContent>
      </Dialog>
      
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="w-full mx-4 max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
            </div>
            <DialogTitle className="mt-3 sm:mt-4 text-center text-base sm:text-lg">{t('wallet.deletePaymentMethod')}</DialogTitle>
            <DialogDescription className="text-center text-xs sm:text-sm">{t('wallet.confirmRemove')}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-4 flex-col sm:flex-row">
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)} className="w-full sm:w-auto text-sm sm:text-base touch-manipulation min-h-[44px]">{t('common.cancel')}</Button>
            <Button variant="destructive" onClick={handleDeleteCard} className="w-full sm:w-auto text-sm sm:text-base touch-manipulation min-h-[44px]">{t('common.delete')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invoice Modal */}
      <Dialog open={isInvoiceModalOpen} onOpenChange={setIsInvoiceModalOpen}>
        <DialogContent className="max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-2xl font-bold text-pink-600">{t('wallet.invoice')}</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">{t('wallet.invoiceDescription')}</DialogDescription>
          </DialogHeader>
          
          {selectedTransaction && (() => {
            // Check if Stripe invoice URL is available
            const stripeInvoiceUrl = (selectedTransaction as any).invoiceUrl || 
                                     (selectedTransaction as any).stripe?.invoiceUrl ||
                                     (selectedTransaction as any).metadata?.invoiceUrl;
            
            // If Stripe invoice URL exists, show Stripe invoice
            if (stripeInvoiceUrl) {
              return (
                <div className="mt-4">
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Stripe Invoice:</strong> This is the official invoice from Stripe.
                    </p>
                  </div>
                  <iframe
                    src={stripeInvoiceUrl}
                    className="w-full h-[600px] border border-gray-300 rounded-lg"
                    title="Stripe Invoice"
                  />
                  <div className="mt-4 flex justify-end">
                    <a
                      href={stripeInvoiceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-pink-600 hover:text-pink-700 underline"
                    >
                      Open invoice in new tab
                    </a>
                  </div>
                </div>
              );
            }
            
            // Otherwise, show custom invoice
            return (
            <div className="space-y-4 sm:space-y-6 mt-4">
              {/* Invoice Header */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pb-3 sm:pb-4 border-b">
                <div>
                  <p className="text-xs sm:text-sm text-gray-500">{t('wallet.transactionId')}</p>
                  <p className="font-mono font-semibold text-xs sm:text-sm break-all">{selectedTransaction.transactionId || selectedTransaction.id}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs sm:text-sm text-gray-500">{t('wallet.dateTime')}</p>
                  <p className="font-semibold text-xs sm:text-sm">{formatDateTime(selectedTransaction.date)}</p>
                </div>
              </div>

              {/* Professional Information */}
              <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">{t('wallet.professionalInformation')}</h3>
                <div className="flex items-center gap-2 sm:gap-3">
                  <img 
                    src={selectedTransaction.professional?.avatar || '/default-avatar.png'} 
                    alt={selectedTransaction.professional?.name || 'Professional'} 
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover flex-shrink-0" 
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 text-xs sm:text-sm break-words">{selectedTransaction.professional?.name || 'Unknown Professional'}</p>
                    {selectedTransaction.professional?.businessName && (
                      <p className="text-xs sm:text-sm text-gray-600 break-words">{selectedTransaction.professional.businessName}</p>
                    )}
                    {selectedTransaction.professional?.email && (
                      <p className="text-xs sm:text-sm text-gray-500 break-all">{selectedTransaction.professional.email}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Services */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">Services</h3>
                <div className="border rounded-lg overflow-hidden overflow-x-auto">
                  <table className="w-full min-w-[300px]">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-semibold text-gray-700">Service</th>
                        <th className="px-2 sm:px-4 py-2 sm:py-3 text-right text-xs sm:text-sm font-semibold text-gray-700">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {(selectedTransaction.services || []).map((serviceItem: any, index: number) => {
                        const service = serviceItem?.service || serviceItem || {};
                        const serviceName = service?.variationName || service?.serviceDefinition?.name || service?.name || `Service ${index + 1}`;
                        
                        // Get price from various sources
                        let rawPrice = serviceItem?.priceAtBooking || serviceItem?.price || service?.price || 0;
                        
                        // Determine if price is in cents or dollars
                        // Heuristic: If price is less than 1, it's likely already in dollars
                        // If price is >= 1 and < 100, it's likely in dollars (reasonable service price)
                        // If price is >= 100, it might be in cents, but check if dividing by 100 gives a reasonable result
                        let price = rawPrice;
                        if (rawPrice >= 100) {
                          // Large number - might be in cents
                          const priceInDollars = rawPrice / 100;
                          // If dividing by 100 gives a reasonable price (between $0.01 and $10,000), use that
                          if (priceInDollars >= 0.01 && priceInDollars <= 10000) {
                            price = priceInDollars;
                          }
                        } else if (rawPrice > 0 && rawPrice < 1) {
                          // Very small number - already in dollars (like 0.75 for $0.75)
                          price = rawPrice;
                        }
                        // Otherwise, assume it's already in dollars
                        return (
                          <tr key={index}>
                            <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 break-words">{serviceName}</td>
                            <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 text-right font-medium whitespace-nowrap">${price.toFixed(2)}</td>
                          </tr>
                        );
                      })}
                      {(!selectedTransaction.services || selectedTransaction.services.length === 0) && (
                        <tr>
                          <td colSpan={2} className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-500 text-center">No services listed</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment Breakdown */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">Payment Breakdown</h3>
                <div className="space-y-2">
                  {(() => {
                    const amounts = selectedTransaction.amounts || {};
                    const serviceTotal = (amounts.serviceAmount || 0) / 100;
                    const productTotal = (amounts.productAmount || 0) / 100;
                    const travelFee = (amounts.travelFee || 0) / 100;
                    const tax = (amounts.tax || 0) / 100;
                    const stripeFee = (amounts.stripeFee || 0) / 100;
                    const loyaltyDiscount = (amounts.loyaltyDiscount || 0) / 100;
                    const referralDiscount = (amounts.referralDiscount || 0) / 100;
                    const walletCredit = (amounts.walletCredit || 0) / 100;
                    
                    // Calculate total from breakdown items: Services + Products + Travel Fee - Discounts - Wallet Credit + Tax + Stripe Fee
                    const calculatedTotal = serviceTotal + productTotal + travelFee - loyaltyDiscount - referralDiscount - walletCredit + tax + stripeFee;
                    
                    // Use calculated total, but fallback to amounts.total if calculation seems off
                    const amountsTotalInDollars = typeof amounts.total === 'number' 
                      ? (amounts.total / 100) 
                      : (parseFloat(amounts.total || '0') || 0);
                    const transactionAmount = typeof selectedTransaction.amount === 'number'
                      ? selectedTransaction.amount
                      : (parseFloat(selectedTransaction.amount || '0') || 0);
                    
                    // Prefer calculated total, but use fallback if calculated is 0 or negative
                    const totalAmountFormatted = calculatedTotal > 0 ? calculatedTotal : (amountsTotalInDollars || transactionAmount);
                    
                    return (
                      <>
                        {serviceTotal > 0 && (
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="text-gray-900 font-medium">Service Amount</p>
                              <p className="text-sm text-gray-500">Professional service</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">${serviceTotal.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        {productTotal > 0 && (
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="text-gray-900 font-medium">Product Amount</p>
                              <p className="text-sm text-gray-500">Additional products</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">${productTotal.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        {travelFee > 0 && (
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="text-gray-900 font-medium">Travel Fee</p>
                              <p className="text-sm text-gray-500">Travel to location</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">${travelFee.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        {loyaltyDiscount > 0 && (
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="text-gray-900 font-medium">Rewards Discount</p>
                              <p className="text-sm text-gray-500">Loyalty reward applied</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-green-600">-${loyaltyDiscount.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        {referralDiscount > 0 && (
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="text-gray-900 font-medium">Referral Discount</p>
                              <p className="text-sm text-gray-500">Referral reward applied</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-green-600">-${referralDiscount.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        {walletCredit > 0 && (
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="text-gray-900 font-medium">Wallet Credit</p>
                              <p className="text-sm text-gray-500">Wallet credit applied</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-green-600">-${walletCredit.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        {tax > 0 && (
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="text-gray-900 font-medium">Tax</p>
                              <p className="text-sm text-gray-500">Applicable taxes</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">${tax.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        {stripeFee > 0 && (
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="text-gray-900 font-medium">Processing Fee</p>
                              <p className="text-sm text-gray-500">Payment processing</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">${stripeFee.toFixed(2)}</p>
                            </div>
                          </div>
                        )}
                        <div className="flex justify-between items-center pt-2">
                          <div>
                            <p className="text-gray-900 font-semibold">Total</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900 text-lg">${totalAmountFormatted.toFixed(2)}</p>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Transaction Details */}
              <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">Transaction Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                  <div>
                    <p className="text-gray-500">Status</p>
                    <p className="font-medium capitalize">{selectedTransaction.status || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Payment Method</p>
                    <p className="font-medium capitalize">{selectedTransaction.paymentMethod || 'Card'}</p>
                  </div>
                </div>
              </div>
            </div>
            );
          })()}

          <DialogFooter className="gap-2 mt-4 sm:mt-6 flex-col sm:flex-row">
            <Button variant="outline" onClick={() => setIsInvoiceModalOpen(false)} className="w-full sm:w-auto text-sm sm:text-base touch-manipulation min-h-[44px]">Close</Button>
            {selectedTransaction && (
              <Button 
                onClick={() => {
                  handleDownloadPDF(selectedTransaction);
                  setIsInvoiceModalOpen(false);
                }}
                disabled={downloadingTranscript === selectedTransaction.id}
                className="bg-pink-600 hover:bg-pink-700 text-white w-full sm:w-auto text-sm sm:text-base touch-manipulation min-h-[44px]"
              >
                {downloadingTranscript === selectedTransaction.id ? (
                  <>
                    <Loader size="sm" showText={false} />
                    <span className="ml-2">Downloading...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Download PDF
                  </>
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
