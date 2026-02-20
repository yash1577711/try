/**
 * Centralized Payment Calculation Service (Frontend)
 * 
 * This service ensures consistent payment calculations across:
 * - Booking page
 * - Checkout page
 * - Payment success page
 * 
 * All calculations should match the booking page format exactly.
 */

export interface Service {
  _id: string;
  name?: string;
  variationName?: string;
  price: number;
  priceAtBooking?: number;
  duration?: number;
  isOnPromotion?: boolean;
  promoDiscountType?: 'percentage' | 'fixed';
  promoDiscountValue?: number;
  promoDescription?: string;
  promoEndDate?: string;
}

export interface Product {
  _id: string;
  name: string;
  price: number;
  priceAtBooking?: number;
  quantity?: number;
}

export interface PaymentBreakdown {
  // Core amounts
  serviceTotal: number;
  productTotal: number;
  travelFee: number;
  baseTotal: number;
  
  // Discounts (applied in order)
  loyaltyDiscount?: number;
  referralDiscount?: number;
  walletCredit?: number;
  totalAfterDiscounts?: number;
  
  // Payment details
  baseDeposit: number; // For cash/interac: commission or tier amount (WITHOUT processing fee)
  stripeFee: number; // Processing fee (2.9% + $0.30)
  taxes: number;
  totalPrice: number; // Total amount client pays (includes all fees and taxes)
  depositAmount: number; // DEPRECATED: Use baseDeposit + stripeFee instead
  professionalAmount: number;
  commissionAmount: number;
  
  // Payment method info
  paymentMethod: string;
  isCardPayment: boolean;
  isDepositOnly: boolean;
  message: string;
}

export interface PaymentDisplay {
  serviceFee: number;
  products: number;
  travelFee: number;
  subtotal: number;
  deposit: number;
  processingFees: number;
  taxes: number;
  totalToPay: number;
  paymentMethod: string;
  isCardPayment: boolean;
  isDepositOnly: boolean;
  remainingBalance: number;
}

/**
 * Calculate discounted price for a service
 */
export const calculateDiscountedPrice = (service: Service): number => {
  if (!service) return 0;
  
  // Check if promotion is active (not expired)
  const isPromotionActive = service.isOnPromotion && 
    service.promoDiscountType && 
    service.promoDiscountValue && 
    (!service.promoEndDate || new Date(service.promoEndDate) >= new Date());
  
  if (!isPromotionActive) {
    return service.price || 0;
  }

  const originalPrice = service.price || 0;
  const discountType = service.promoDiscountType;
  const discountValue = service.promoDiscountValue;

  let discountedPrice: number;

  if (discountType === 'percentage' && discountValue !== undefined) {
    discountedPrice = originalPrice * (1 - discountValue / 100);
  } else if (discountType === 'fixed' && discountValue !== undefined) {
    discountedPrice = originalPrice - discountValue;
  } else {
    return originalPrice;
  }

  return Math.max(0, Math.round(discountedPrice * 100) / 100);
};

/**
 * Calculate Stripe processing fee
 */
export const calculateStripeFee = (amount: number): number => {
  return Math.round((amount * 0.029 + 0.30) * 100) / 100;
};

/**
 * Calculate commission based on professional plan
 * Commission is calculated on the TOTAL service fee, not just the deposit
 */
export const calculateCommission = (params: {
  serviceTotal: number;
  productTotal: number;
  travelFee: number;
  isProPlan: boolean;
}): number => {
  const { serviceTotal, productTotal, travelFee, isProPlan } = params;
  
  if (isProPlan) {
    // Pro plan: 10% commission on travel only
    return travelFee * 0.10;
  } else {
    // Free plan: 10% commission on services only (no commission on products) + 10% on travel
    return (serviceTotal * 0.10) + (travelFee * 0.10);
  }
};

/**
 * Calculate deposit amount for cash/interac payments
 * 
 * IMPORTANT: Commission is calculated on the TOTAL service fee, not just the deposit.
 * The deposit amount should be sufficient to cover the commission.
 */
export const calculateDepositAmount = (params: {
  serviceTotal: number;
  productTotal: number;
  travelFee: number;
  isProPlan: boolean;
}) => {
  const { serviceTotal, productTotal, travelFee, isProPlan } = params;
  const serviceAndProductTotal = serviceTotal + productTotal;
  const totalServiceFee = serviceAndProductTotal + travelFee;
  
  if (isProPlan) {
    // pro plan: Fixed deposit amounts based on service + product + travel fee
    // Travel fee commission is NOT included in deposit, but will be deducted at transfer
    let tierDeposit = 0;
    if (totalServiceFee < 150) {
      tierDeposit = 10.00;
    } else if (totalServiceFee < 500) {
      tierDeposit = 20.00;
    } else {
      tierDeposit = 50.00;
    }
    
    // Calculate travel commission for reference (not added to deposit)
    const travelCommission = travelFee * 0.10;
    const baseDeposit = tierDeposit;
    
    // Add Stripe fee to deposit
    const stripeFee = calculateStripeFee(baseDeposit);
    const depositAmount = baseDeposit + stripeFee;
    
    return {
      baseDeposit,
      stripeFee,
      depositAmount,
      professionalAmount: totalServiceFee - baseDeposit,
      commissionAmount: travelCommission // Travel fee commission only (deducted at transfer)
    };
  } else {
    // Free plan: Commission-based deposit
    // Deposit covers commission: 10% of service + 10% of travel fee
    // This represents TressMee's commission for Free Plan professionals
    const serviceCommission = serviceTotal * 0.10; // 10% of service
    const travelCommission = travelFee * 0.10; // 10% of travel fee
    const baseDeposit = serviceCommission + travelCommission; // Total commission amount
    
    // Add Stripe fee to deposit
    const stripeFee = calculateStripeFee(baseDeposit);
    const depositAmount = baseDeposit + stripeFee;
    
    // Commission calculation for reference
    const commissionAmount = calculateCommission({ serviceTotal, productTotal, travelFee, isProPlan });
    
    
    return {
      baseDeposit,
      stripeFee,
      depositAmount,
      professionalAmount: totalServiceFee - baseDeposit,
      commissionAmount
    };
  }
};

/**
 * Main payment calculation function
 * This is the single source of truth for all payment calculations
 */
export const calculatePaymentBreakdown = (params: {
  services?: Service[];
  products?: Product[];
  travelFee?: number;
  paymentMethod?: string;
  isProPlan?: boolean;
  taxRate?: number;
  loyaltyDiscount?: number;
  referralDiscount?: number;
  walletCredit?: number;
}): PaymentBreakdown => {
  const {
    services = [],
    products = [],
    travelFee = 0,
    paymentMethod = 'card',
    isProPlan = false,
    taxRate = 0,
    loyaltyDiscount = 0,
    referralDiscount = 0,
    walletCredit = 0
  } = params;
  
  // Step 1: Calculate service total with promotion discounts
  const serviceTotal = services.reduce((sum, service) => {
    return sum + calculateDiscountedPrice(service);
  }, 0);
  
  // Step 2: Calculate product total (no discounts on products)
  const productTotal = products.reduce((sum, product) => {
    const quantity = product.quantity || 1;
    return sum + ((product.price || 0) * quantity);
  }, 0);
  
  // Step 3: Calculate base total (services + products + travel)
  const baseTotal = serviceTotal + productTotal + travelFee;
  
  // Step 4: Apply loyalty discount
  const totalAfterLoyalty = Math.max(0, baseTotal - loyaltyDiscount);
  
  // Step 5: Apply referral discount (card payments only)
  const totalAfterReferral = paymentMethod === 'card' 
    ? Math.max(0, totalAfterLoyalty - referralDiscount)
    : totalAfterLoyalty;
  
  // Step 6: Apply wallet credit (card payments only)
  // IMPORTANT: Minimum subtotal must be $1 after wallet credit is applied
  const minSubtotal = 1.00;
  let adjustedWalletCredit = walletCredit;
  if (paymentMethod === 'card' && walletCredit > 0) {
    // Ensure wallet credit doesn't reduce subtotal below $1
    const maxAllowedWalletCredit = totalAfterReferral > minSubtotal
      ? Math.max(0, totalAfterReferral - minSubtotal)
      : 0;
    adjustedWalletCredit = Math.min(walletCredit, maxAllowedWalletCredit);
  }
  
  const totalAfterDiscounts = paymentMethod === 'card'
    ? Math.max(minSubtotal, totalAfterReferral - adjustedWalletCredit)
    : totalAfterReferral;
  
  let paymentBreakdown: PaymentBreakdown = {
    // Core amounts
    serviceTotal,
    productTotal,
    travelFee,
    baseTotal,
    
    // Discounts
    loyaltyDiscount,
    referralDiscount: paymentMethod === 'card' ? referralDiscount : 0,
    walletCredit: paymentMethod === 'card' ? adjustedWalletCredit : 0,
    totalAfterDiscounts,
    
    // Payment method specific calculations
    paymentMethod,
    isCardPayment: paymentMethod === 'card',
    
    // Initialize other fields
    baseDeposit: 0,
    stripeFee: 0,
    taxes: 0,
    totalPrice: 0,
    depositAmount: 0, // Deprecated
    professionalAmount: 0,
    commissionAmount: 0,
    isDepositOnly: false,
    message: ''
  };
  
  if (paymentMethod === 'card') {
    // Card payments: Client pays full amount (after all discounts)
    const stripeFee = calculateStripeFee(totalAfterDiscounts);
    const subtotal = totalAfterDiscounts + stripeFee;
    const taxes = subtotal * taxRate;
    const totalPrice = subtotal + taxes;
    
    // Calculate commission for display
    const commissionAmount = calculateCommission({ 
      serviceTotal, 
      productTotal, 
      travelFee, 
      isProPlan 
    });
    
    paymentBreakdown = {
      ...paymentBreakdown,
      baseDeposit: 0, // Not applicable for card payments
      stripeFee,
      taxes,
      totalPrice,
      depositAmount: 0, // Deprecated
      professionalAmount: totalAfterDiscounts - commissionAmount,
      commissionAmount,
      isDepositOnly: false,
      message: ''
    };
  } else {
    // Cash/Interac payments: Deposit only
    // IMPORTANT: Calculate deposit based on discounted service total, not by subtracting discount from deposit
    // Apply loyalty discount to service total first, then calculate deposit
    const discountedServiceTotal = Math.max(0, serviceTotal - loyaltyDiscount);
    
    // Calculate deposit based on discounted amounts
    const depositCalculation = calculateDepositAmount({
      serviceTotal: discountedServiceTotal, // Use discounted service total
      productTotal,
      travelFee,
      isProPlan
    });
    
    // Ensure minimum deposit to cover processing fees (minimum $0.50)
    const MIN_DEPOSIT = 0.50;
    const baseDepositAfterDiscount = Math.max(MIN_DEPOSIT, depositCalculation.baseDeposit);
    
    // Calculate processing fee on the adjusted deposit
    const stripeFee = calculateStripeFee(baseDepositAfterDiscount);
    const totalDue = baseDepositAfterDiscount + stripeFee;
    const taxes = totalDue * taxRate;
    const totalPrice = totalDue + taxes;
    
    // Calculate remaining balance (what client owes professional directly)
    // Remaining balance = discounted total - deposit
    const remainingBalance = Math.max(0, totalAfterLoyalty - baseDepositAfterDiscount);
    
    paymentBreakdown = {
      ...paymentBreakdown,
      baseDeposit: baseDepositAfterDiscount,
      stripeFee,
      taxes,
      totalPrice,
      depositAmount: baseDepositAfterDiscount, // Deprecated: Use baseDeposit instead
      professionalAmount: remainingBalance,
      commissionAmount: depositCalculation.commissionAmount,
      isDepositOnly: true,
      message: isProPlan 
        ? `Pro Member Deposit. Pay remaining $${remainingBalance.toFixed(2)} directly to professional.`
        : `Deposit covers commission. Pay remaining $${remainingBalance.toFixed(2)} directly to professional.`
    };
  }
  
  return paymentBreakdown;
};

/**
 * Format payment breakdown for display (matches booking page format)
 */
export const formatPaymentDisplay = (breakdown: PaymentBreakdown): PaymentDisplay => {
  const {
    serviceTotal,
    productTotal,
    travelFee,
    baseTotal,
    baseDeposit,
    stripeFee,
    taxes,
    totalPrice,
    paymentMethod,
    isCardPayment,
    isDepositOnly,
    professionalAmount
  } = breakdown;
  
  return {
    // Service details
    serviceFee: serviceTotal,
    products: productTotal,
    travelFee,
    subtotal: baseTotal,
    
    // Payment details
    deposit: isCardPayment ? baseTotal : baseDeposit,
    processingFees: stripeFee,
    taxes,
    totalToPay: totalPrice,
    
    // Additional info
    paymentMethod,
    isCardPayment,
    isDepositOnly,
    remainingBalance: isDepositOnly ? professionalAmount : 0
  };
};

/**
 * Validate payment consistency between components
 */
export const validatePaymentConsistency = (
  bookingPageData: PaymentBreakdown,
  checkoutData: PaymentBreakdown,
  paymentSuccessData: PaymentBreakdown
) => {
  const inconsistencies: string[] = [];
  
  // Check service total consistency
  if (Math.abs(bookingPageData.serviceTotal - checkoutData.serviceTotal) > 0.01) {
    inconsistencies.push('Service total mismatch between booking page and checkout');
  }
  
  if (Math.abs(bookingPageData.serviceTotal - paymentSuccessData.serviceTotal) > 0.01) {
    inconsistencies.push('Service total mismatch between booking page and payment success');
  }
  
  // Check total price consistency
  if (Math.abs(bookingPageData.totalPrice - checkoutData.totalPrice) > 0.01) {
    inconsistencies.push('Total price mismatch between booking page and checkout');
  }
  
  if (Math.abs(bookingPageData.totalPrice - paymentSuccessData.totalPrice) > 0.01) {
    inconsistencies.push('Total price mismatch between booking page and payment success');
  }
  
  return {
    isConsistent: inconsistencies.length === 0,
    inconsistencies
  };
};

/**
 * Helper function to check if promotion is active
 */
export const isPromotionActive = (service: Service): boolean => {
  return Boolean(service.isOnPromotion && 
    service.promoDiscountType && 
    service.promoDiscountValue && 
    (!service.promoEndDate || new Date(service.promoEndDate) >= new Date()));
};
