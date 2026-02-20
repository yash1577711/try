// @ts-ignore
import apiClient from './apiClient';
// @ts-ignore - environment.js is a JS file
import config from '../config/environment';

export interface Transaction {
  _id: string;
  transactionId: string;
  booking: {
    _id: string;
    bookingStartTime: string;
    bookingEndTime: string;
    status: string;
  };
  client: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    fullName?: string;
    id?: string;
  };
  professional: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    fullName?: string;
    id?: string;
  };
  type: 'deposit' | 'full_payment' | 'refund' | 'transfer' | 'commission';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  paymentMethod: 'cash' | 'interac' | 'card' | 'stripe_transfer';
  amounts: {
    total: number; // Amount in cents
    serviceAmount: number; // Amount in cents
    productAmount: number; // Amount in cents
    travelFee: number; // Amount in cents
    commission: number; // Amount in cents
    stripeFee: number; // Amount in cents
    tax: number; // Amount in cents
    professionalAmount: number; // Amount in cents
    depositBase?: number; // Amount in cents
    remainingAmount?: number; // Amount in cents
    refundAmount: number; // Amount in cents
  };
  formattedAmounts: {
    total: string; // Formatted amount (e.g., "12.18")
    serviceAmount: string;
    productAmount: string;
    travelFee: string;
    commission: string;
    stripeFee: string;
    tax: string;
    professionalAmount: string;
    depositBase?: string;
    remainingAmount?: string;
    refundAmount: string;
  };
  stripe: {
    paymentIntentId?: string;
    checkoutSessionId?: string;
    customerId?: string;
    transferId?: string;
    refundId?: string;
    chargeId?: string;
    accountId?: string;
  };
  metadata: {
    professionalPlan: 'free' | 'pro' | 'promo';
    commissionRate: number;
    isDepositOnly: boolean;
    context: string;
    currency: string;
    loyaltyDiscount?: string;
    referralDiscount?: string;
    walletCredit?: string;
    [key: string]: any; // Allow additional metadata fields
  };
  timestamps: {
    initiated: string;
    processed?: string;
    completed?: string;
    failed?: string;
    refunded?: string;
  };
  notes?: string;
  createdAt: string;
  updatedAt: string;
  id?: string; // Alternative ID field
}

export interface TransactionStats {
  timeRange: string;
  stats: {
    totalTransactions: number;
    totalAmount: string;
    totalCommission: string;
    totalProfessionalAmount: string;
    averageTransaction: string;
  };
}

// Backend transaction data structure (amounts in cents)
interface BackendTransaction {
  _id: string;
  transactionId: string;
  booking: {
    _id: string;
    bookingStartTime: string;
    bookingEndTime: string;
    status: string;
  };
  client: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  professional: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  type: 'deposit' | 'full_payment' | 'refund' | 'transfer' | 'commission';
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  paymentMethod: 'cash' | 'interac' | 'card' | 'stripe_transfer';
  amounts: {
    total: number; // in cents
    serviceAmount: number; // in cents
    productAmount: number; // in cents
    travelFee: number; // in cents
    commission: number; // in cents
    stripeFee: number; // in cents
    tax: number; // in cents
    professionalAmount: number; // in cents
    depositBase?: number; // in cents
    remainingAmount?: number; // in cents
    refundAmount: number; // in cents
  };
  formattedAmounts: {
    total: string; // Formatted amount (e.g., "12.18")
    serviceAmount: string;
    productAmount: string;
    travelFee: string;
    commission: string;
    stripeFee: string;
    tax: string;
    professionalAmount: string;
    depositBase?: string;
    remainingAmount?: string;
    refundAmount: string;
  };
  stripe: {
    paymentIntentId?: string;
    checkoutSessionId?: string;
    transferId?: string;
    refundId?: string;
    chargeId?: string;
    customerId?: string;
    accountId?: string;
  };
  metadata: {
    professionalPlan: 'free' | 'pro' | 'promo';
    commissionRate: number;
    isDepositOnly: boolean;
    context: string;
    currency: string;
    loyaltyDiscount?: string;
    referralDiscount?: string;
    walletCredit?: string;
    [key: string]: any; // Allow additional metadata fields
  };
  timestamps: {
    initiated: string;
    processed?: string;
    completed?: string;
    failed?: string;
    refunded?: string;
  };
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Transform backend transaction data to frontend format
const transformTransaction = (backendTransaction: any): Transaction => {

  // Handle case where amounts might be undefined
  const amounts = backendTransaction.amounts || {};
  const metadata = backendTransaction.metadata || {};
  const formattedAmounts = backendTransaction.formattedAmounts || {};

  return {
    _id: backendTransaction._id,
    transactionId: backendTransaction.transactionId,
    booking: backendTransaction.booking,
    client: backendTransaction.client,
    professional: backendTransaction.professional,
    type: backendTransaction.type,
    status: backendTransaction.status,
    paymentMethod: backendTransaction.paymentMethod,
    amounts: {
      // Keep amounts in cents as per new interface
      total: amounts.total || 0,
      serviceAmount: amounts.serviceAmount || 0,
      productAmount: amounts.productAmount || 0,
      travelFee: amounts.travelFee || 0,
      commission: amounts.commission || 0,
      stripeFee: amounts.stripeFee || 0,
      tax: amounts.tax || 0,
      professionalAmount: amounts.professionalAmount || 0,
      depositBase: amounts.depositBase || 0,
      remainingAmount: amounts.remainingAmount || 0,
      refundAmount: amounts.refundAmount || 0
    },
    formattedAmounts: {
      // Use formatted amounts from backend
      total: formattedAmounts.total || '0.00',
      serviceAmount: formattedAmounts.serviceAmount || '0.00',
      productAmount: formattedAmounts.productAmount || '0.00',
      travelFee: formattedAmounts.travelFee || '0.00',
      commission: formattedAmounts.commission || '0.00',
      stripeFee: formattedAmounts.stripeFee || '0.00',
      tax: formattedAmounts.tax || '0.00',
      professionalAmount: formattedAmounts.professionalAmount || '0.00',
      depositBase: formattedAmounts.depositBase || '0.00',
      remainingAmount: formattedAmounts.remainingAmount || '0.00',
      refundAmount: formattedAmounts.refundAmount || '0.00'
    },
    stripe: backendTransaction.stripe,
    metadata: metadata,
    timestamps: backendTransaction.timestamps,
    notes: backendTransaction.notes,
    createdAt: backendTransaction.createdAt,
    updatedAt: backendTransaction.updatedAt
  };
};

export const transactionApi = {
  // Get user's transactions
  getUserTransactions: async (filters?: {
    status?: string;
    type?: string;
    limit?: number;
    page?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.page) params.append('page', filters.page.toString());

    const response = await apiClient.get(`/transactions?${params.toString()}`);
    const transactions = response.data.transactions || response.data;
    return Array.isArray(transactions) ? transactions.map(transformTransaction) : [];
  },

  // Get transaction by ID
  getTransactionById: async (transactionId: string) => {
    const response = await apiClient.get(`/transactions/${transactionId}`);
    return transformTransaction(response.data);
  },

  // Get transactions for a booking
  getBookingTransactions: async (bookingId: string) => {
    const response = await apiClient.get(`/transactions/booking/${bookingId}`);
    const transactions = response.data;
    return Array.isArray(transactions) ? transactions.map(transformTransaction) : [];
  },

  // Get transaction statistics
  getTransactionStats: async (timeRange: string = '30d') => {
    const response = await apiClient.get(`/transactions/stats?timeRange=${timeRange}`);
    return response.data;
  },

  // Get transaction by session ID
  getTransactionBySessionId: async (sessionId: string) => {
    try {
      console.log('🔍 [TRANSACTION API] Fetching transaction by session ID:', sessionId);
      const response = await apiClient.get(`/transactions/session/${sessionId}`);
      console.log('✅ [TRANSACTION API] Transaction response received:', response.status);
      
      // Extract the actual transaction data from the response wrapper
      const transactionData = response.data.data || response.data;
      
      const transformed = transformTransaction(transactionData);
      return transformed;
    } catch (error: any) {
      console.error('❌ [TRANSACTION API] Error fetching transaction:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        message: error.message,
        url: error.config?.url
      });
      throw error;
    }
  },

  // Get payment details by session ID (public endpoint - no auth required)
  getPaymentDetailsBySessionId: async (sessionId: string) => {
    // Use the same base URL as apiClient
    // @ts-ignore - environment.js is a JS file
    const backendUrl = config.default?.backendUrl || config.backendUrl || 'http://localhost:5002';
    const response = await fetch(`${backendUrl}/api/v1/checkout/payment-details-public/${sessionId}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(errorData.message || `Failed to fetch payment details: ${response.statusText}`);
    }
    const data = await response.json();
    return data.data; // Return the payment details directly
  },

  // Get all transactions (for finding by session ID) - DEPRECATED, use getTransactionBySessionId instead
  getTransactions: async () => {
    const response = await apiClient.get('/transactions');
    // Handle ApiResponse structure: { data: { data: { transactions: [...] } } }
    const transactions = response.data?.data?.transactions || 
                        response.data?.transactions || 
                        (Array.isArray(response.data?.data) ? response.data.data : response.data);
    return Array.isArray(transactions) ? transactions.map(transformTransaction) : [];
  }
};

export default transactionApi;